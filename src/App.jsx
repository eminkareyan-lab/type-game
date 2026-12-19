import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./index.css";
import {
  CHAR_TO_KEY,
  DIGRAPH_MAP,
  FALLING_WORDS,
  KEYBOARD_ROWS,
  PHONETIC_MAP,
  TEXTS,
} from "./data/texts";
import { THEMES } from "./data/themes";
import { playKeySound } from "./utils/sound";
import ThemePicker from "./components/ThemePicker";
import HudTrack from "./components/HudTrack";
import TypingStage from "./components/TypingStage";
import VirtualKeyboard from "./components/VirtualKeyboard";
import ShooterArena from "./components/ShooterArena";
import ResultModal from "./components/ResultModal";

function pickText(lang, prevText) {
  const list = TEXTS[lang];
  const candidates = list.filter((t) => t !== prevText);
  return candidates[Math.floor(Math.random() * candidates.length)] || list[0];
}

function makeEnemyWord(lang, wave, existing = []) {
  const pool = FALLING_WORDS[lang] || FALLING_WORDS.en;
  const used = new Set(existing.map((w) => w.text));
  const candidates = pool.filter((w) => !used.has(w));
  const text = (candidates.length ? candidates : pool)[
    Math.floor(Math.random() * (candidates.length ? candidates.length : pool.length))
  ];
  const x = 14 + Math.random() * 72;
  const speed = 0.22 + Math.min(0.65, wave * 0.045) + Math.random() * 0.12;
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    typedCount: 0,
    x,
    y: 8,
    speed,
  };
}

export default function App() {
  const [themeId, setThemeId] = useState(
    () => localStorage.getItem("helios_theme") || "obsidian"
  );
  const activeTheme = THEMES[themeId] || THEMES.obsidian;

  const [gameplayMode, setGameplayMode] = useState("classic"); // "classic" | "shooter"
  const [lang, setLang] = useState("hy");
  const [mode, setMode] = useState("text"); // "text" | "30" | "60"
  const [phoneticInput, setPhoneticInput] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Classic state
  const [target, setTarget] = useState(() => TEXTS.hy[0]);
  const [typed, setTyped] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [errorPulse, setErrorPulse] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [activeKey, setActiveKey] = useState("");
  const [newRecordFlag, setNewRecordFlag] = useState(false);
  const [bestCpm, setBestCpm] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("type_game_best") || '{"hy":0,"en":0}');
    } catch {
      return { hy: 0, en: 0 };
    }
  });

  // Shooter state
  const [enemies, setEnemies] = useState([]);
  const [lockedWordId, setLockedWordId] = useState(null);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [shooterOver, setShooterOver] = useState(false);
  const [hitSignal, setHitSignal] = useState(null);
  const [shakeSignal, setShakeSignal] = useState(0);
  const [empCharges, setEmpCharges] = useState(0);
  const [freezeUntil, setFreezeUntil] = useState(0);
  const [empSignal, setEmpSignal] = useState(0);
  const destroyedCountRef = useRef(0);
  const lastEmpMilestoneRef = useRef(0);

  const inputRef = useRef(null);
  const pendingRef = useRef({ char: "", at: 0 });
  const wonSoundPlayedRef = useRef(false);

  function handleSelectTheme(id) {
    setThemeId(id);
    localStorage.setItem("helios_theme", id);
  }

  const timeLimit = mode === "text" ? null : Number(mode);
  const elapsedSec = startedAt ? Math.max((now - startedAt) / 1000, 0.5) : 0;
  const timeLeft =
    timeLimit !== null
      ? Math.max(0, Math.ceil(timeLimit - (startedAt ? (now - startedAt) / 1000 : 0)))
      : null;

  const finished =
    gameplayMode === "classic" &&
    (typed.length >= target.length || (timeLimit !== null && startedAt !== null && timeLeft <= 0));

  useEffect(() => {
    if (gameplayMode !== "classic" || !startedAt || finished) return;
    const id = setInterval(() => setNow(Date.now()), 180);
    return () => clearInterval(id);
  }, [gameplayMode, startedAt, finished]);

  const cpm = startedAt ? Math.round((typed.length / elapsedSec) * 60) : 0;
  const wpm = Math.round(cpm / 5);
  const accuracy =
    typed.length + mistakes === 0
      ? 100
      : Math.max(0, Math.round((typed.length / (typed.length + mistakes)) * 100));
  const progress = Math.min(100, Math.round((typed.length / target.length) * 100));

  const nextChar = target[typed.length] || "";
  const hintKey = useMemo(() => {
    if (lang === "en") return nextChar.toLowerCase();
    return CHAR_TO_KEY[nextChar] || nextChar;
  }, [lang, nextChar]);

  useEffect(() => {
    if (!finished || !startedAt) return;
    if (!wonSoundPlayedRef.current) {
      wonSoundPlayedRef.current = true;
      playKeySound("win", combo, soundEnabled);
    }
    setBestCpm((prev) => {
      if (cpm <= (prev[lang] || 0)) return prev;
      const updated = { ...prev, [lang]: cpm };
      localStorage.setItem("type_game_best", JSON.stringify(updated));
      setNewRecordFlag(true);
      return updated;
    });
  }, [finished, startedAt, cpm, lang, combo, soundEnabled]);

  const startShooter = useCallback(
    (nextLang = lang) => {
      setGameplayMode("shooter");
      setLang(nextLang);
      setLives(3);
      setScore(0);
      setWave(1);
      setCombo(0);
      setLockedWordId(null);
      setShooterOver(false);
      setEmpCharges(0);
      setFreezeUntil(0);
      destroyedCountRef.current = 0;
      lastEmpMilestoneRef.current = 0;
      pendingRef.current = { char: "", at: 0 };
      const initial = [
        makeEnemyWord(nextLang, 1, []),
        { ...makeEnemyWord(nextLang, 1, []), y: -12 },
      ];
      setEnemies(initial);
      setTimeout(() => inputRef.current?.focus(), 0);
    },
    [lang]
  );

  const triggerEmp = useCallback(() => {
    if (empCharges <= 0 || shooterOver) return;
    setEmpCharges((c) => c - 1);
    setFreezeUntil(Date.now() + 2500);
    setEmpSignal((n) => n + 1);
    playKeySound("emp", combo, soundEnabled);
  }, [empCharges, shooterOver, combo, soundEnabled]);

  function resetRound({ nextLang = lang, nextMode = mode, sameText = false } = {}) {
    setLang(nextLang);
    setMode(nextMode);
    setTarget((prev) => (sameText && nextLang === lang ? prev : pickText(nextLang, prev)));
    setTyped("");
    setMistakes(0);
    setCombo(0);
    setMaxCombo(0);
    setStartedAt(null);
    setNow(Date.now());
    setNewRecordFlag(false);
    wonSoundPlayedRef.current = false;
    pendingRef.current = { char: "", at: 0 };
    if (gameplayMode === "shooter") {
      startShooter(nextLang);
    } else {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }

  function flashKey(key) {
    setActiveKey(key);
    setTimeout(() => setActiveKey((curr) => (curr === key ? "" : curr)), 140);
  }

  function resolvePhonetic(rawChar, expectedChar = "") {
    const lower = rawChar.toLowerCase();
    const nowMs = Date.now();

    if (pendingRef.current.char && nowMs - pendingRef.current.at <= 340) {
      const pair = pendingRef.current.char + lower;
      pendingRef.current = { char: "", at: 0 };
      if (DIGRAPH_MAP[pair]) return DIGRAPH_MAP[pair];
    }

    if (["s", "c", "g", "d", "e", "v"].includes(lower)) {
      pendingRef.current = { char: lower, at: nowMs };
    }

    if (lower === "r" && expectedChar === "ռ") return "ռ";
    if (lower === "e" && expectedChar === "է") return "է";
    return PHONETIC_MAP[lower] || rawChar;
  }

  function submitClassicChar(rawChar, fromVirtualKey = false) {
    if (finished || !rawChar) return;
    if (!startedAt) setStartedAt(Date.now());

    const expected = target[typed.length];
    let normalized = rawChar;
    if (lang === "hy" && phoneticInput && !fromVirtualKey && /[a-z]/i.test(rawChar)) {
      normalized = resolvePhonetic(rawChar, expected);
    }

    flashKey(normalized.toLowerCase());

    if (normalized === expected) {
      pendingRef.current = { char: "", at: 0 };
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setTyped((prev) => prev + normalized);
      setNow(Date.now());
      playKeySound("ok", nextCombo, soundEnabled);
    } else {
      setCombo(0);
      setMistakes((m) => m + 1);
      setErrorPulse(true);
      setTimeout(() => setErrorPulse(false), 160);
      playKeySound("err", 0, soundEnabled);
    }
  }

  function submitShooterChar(rawChar, fromVirtualKey = false) {
    if (shooterOver || !rawChar) return;

    const lockedEnemy = enemies.find((w) => w.id === lockedWordId);
    const expectedChar = lockedEnemy ? lockedEnemy.text[lockedEnemy.typedCount] || "" : "";

    let normalized = rawChar;
    if (lang === "hy" && phoneticInput && !fromVirtualKey && /[a-z]/i.test(rawChar)) {
      normalized = resolvePhonetic(rawChar, expectedChar);
    }

    flashKey(normalized.toLowerCase());

    const rewardEmpIfMilestone = (nextCombo) => {
      const milestone = Math.floor(nextCombo / 15);
      if (milestone > lastEmpMilestoneRef.current) {
        lastEmpMilestoneRef.current = milestone;
        setEmpCharges((c) => Math.min(3, c + 1));
      }
    };

    if (lockedEnemy) {
      const nextCh = lockedEnemy.text[lockedEnemy.typedCount];
      if (normalized === nextCh) {
        const nextCombo = combo + 1;
        const isDestroyed = lockedEnemy.typedCount + 1 >= lockedEnemy.text.length;
        setCombo(nextCombo);
        rewardEmpIfMilestone(nextCombo);
        playKeySound("shoot", nextCombo, soundEnabled);
        setHitSignal({ wordId: lockedEnemy.id, destroyed: isDestroyed, t: Date.now() });

        if (isDestroyed) {
          destroyedCountRef.current += 1;
          const nextWave = 1 + Math.floor(destroyedCountRef.current / 6);
          setWave(nextWave);
          const mult = 1 + Math.floor(nextCombo / 10);
          setScore((s) => s + lockedEnemy.text.length * 10 * mult);
          setEnemies((prev) => prev.filter((w) => w.id !== lockedEnemy.id));
          setLockedWordId(null);
          playKeySound("boom", nextCombo, soundEnabled);
        } else {
          setEnemies((prev) =>
            prev.map((w) =>
              w.id === lockedEnemy.id ? { ...w, typedCount: w.typedCount + 1 } : w
            )
          );
        }
      } else {
        setCombo(0);
        lastEmpMilestoneRef.current = 0;
        playKeySound("err", 0, soundEnabled);
      }
      return;
    }

    const candidates = enemies
      .filter((w) => w.text[0] === normalized)
      .sort((a, b) => b.y - a.y);

    if (candidates.length > 0) {
      const targetWord = candidates[0];
      const nextCombo = combo + 1;
      const isDestroyed = targetWord.text.length === 1;
      setCombo(nextCombo);
      rewardEmpIfMilestone(nextCombo);
      playKeySound("shoot", nextCombo, soundEnabled);
      setHitSignal({ wordId: targetWord.id, destroyed: isDestroyed, t: Date.now() });

      if (isDestroyed) {
        destroyedCountRef.current += 1;
        setScore((s) => s + 10);
        setEnemies((prev) => prev.filter((w) => w.id !== targetWord.id));
        playKeySound("boom", nextCombo, soundEnabled);
      } else {
        setLockedWordId(targetWord.id);
        setEnemies((prev) =>
          prev.map((w) => (w.id === targetWord.id ? { ...w, typedCount: 1 } : w))
        );
      }
    } else {
      setCombo(0);
      lastEmpMilestoneRef.current = 0;
      playKeySound("err", 0, soundEnabled);
    }
  }

  const tickEnemies = useCallback(() => {
    setEnemies((prev) => {
      const frozen = Date.now() < freezeUntil;
      const factor = frozen ? 0.25 : 1;
      const moved = prev.map((w) => ({ ...w, y: w.y + w.speed * factor }));
      const maxCount = Math.min(6, 3 + Math.floor(wave / 2));
      const lowestY = moved.reduce((min, w) => Math.min(min, w.y), 100);
      if (moved.length < maxCount && lowestY > 18) {
        moved.push(makeEnemyWord(lang, wave, moved));
      }
      return moved;
    });
  }, [lang, wave, freezeUntil]);

  const handleMissWord = useCallback(
    (wordId) => {
      setEnemies((prev) => prev.filter((w) => w.id !== wordId));
      setLockedWordId((curr) => (curr === wordId ? null : curr));
      setCombo(0);
      lastEmpMilestoneRef.current = 0;
      setShakeSignal((n) => n + 1);
      playKeySound("boom", 0, soundEnabled);
      setLives((l) => {
        const next = l - 1;
        if (next <= 0) setShooterOver(true);
        return Math.max(0, next);
      });
    },
    [soundEnabled]
  );

  function handleKeyDown(e) {
    if (gameplayMode === "shooter" && (e.key === "Shift" || e.key === "Enter")) {
      e.preventDefault();
      triggerEmp();
      return;
    }
    if (e.key === "Backspace") {
      flashKey("backspace");
    }
  }

  function handleChange(e) {
    const raw = e.target.value;
    if (!raw) return;
    const ch = raw[raw.length - 1];
    e.target.value = "";
    if (gameplayMode === "classic") submitClassicChar(ch, false);
    else submitShooterChar(ch, false);
  }

  function handleVirtualKey(key) {
    if (gameplayMode === "classic") submitClassicChar(key, true);
    else submitShooterChar(key, true);
  }

  const rows = KEYBOARD_ROWS[lang] || KEYBOARD_ROWS.en;
  const shooterTargetKey = useMemo(() => {
    const locked = enemies.find((w) => w.id === lockedWordId);
    if (!locked) return "";
    return (locked.text[locked.typedCount] || "").toLowerCase();
  }, [enemies, lockedWordId]);

  const targetKey =
    gameplayMode === "classic"
      ? nextChar === " "
        ? " "
        : nextChar.toLowerCase()
      : shooterTargetKey;

  const isFrozen = Date.now() < freezeUntil;

  return (
    <main className="helios-shell" style={activeTheme.vars}>
      <div className="helios-container">
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h1 style={{ margin: 0, fontSize: 21, letterSpacing: "0.02em" }}>☀️ HELIOS SPRINT</h1>
            <ThemePicker currentTheme={themeId} onSelect={handleSelectTheme} />
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button
              className={`helios-btn ${gameplayMode === "classic" ? "active" : ""}`}
              onClick={() => setGameplayMode("classic")}
            >
              Դասական
            </button>
            <button
              className={`helios-btn ${gameplayMode === "shooter" ? "active" : ""}`}
              onClick={() => startShooter(lang)}
            >
              Կրակոց 🔫
            </button>
            <button
              className={`helios-btn ${lang === "hy" ? "active" : ""}`}
              onClick={() => resetRound({ nextLang: "hy" })}
            >
              Հայերեն
            </button>
            <button
              className={`helios-btn ${lang === "en" ? "active" : ""}`}
              onClick={() => resetRound({ nextLang: "en" })}
            >
              English
            </button>
            {gameplayMode === "classic" &&
              ["text", "30", "60"].map((m) => (
                <button
                  key={m}
                  className={`helios-btn ${mode === m ? "active" : ""}`}
                  onClick={() => resetRound({ nextMode: m })}
                >
                  {m === "text" ? "Տեքստ" : `${m}վ`}
                </button>
              ))}
            <button className="helios-btn" onClick={() => resetRound({ sameText: false })}>
              Նոր փուլ
            </button>
          </div>
        </header>

        <div
          style={{
            display: "flex",
            gap: 16,
            flexWrap: "wrap",
            fontSize: 12.5,
            color: "var(--text-muted)",
            flexShrink: 0,
          }}
        >
          {lang === "hy" && (
            <label style={{ display: "inline-flex", gap: 6, alignItems: "center", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={phoneticInput}
                onChange={(e) => setPhoneticInput(e.target.checked)}
              />
              Ֆոնետիկ բուֆեր (sh, ch, gh, dz, ev)
            </label>
          )}
          <label style={{ display: "inline-flex", gap: 6, alignItems: "center", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
            />
            Ձայներ
          </label>
        </div>

        {gameplayMode === "classic" ? (
          <>
            <HudTrack
              progress={progress}
              cpm={cpm}
              wpm={wpm}
              accuracy={accuracy}
              combo={combo}
              bestCpm={bestCpm[lang] || 0}
              lang={lang}
              mode={mode}
              timeLeft={timeLeft}
            />

            <TypingStage
              target={target}
              typed={typed}
              errorPulse={errorPulse}
              nextChar={nextChar}
              hintKey={hintKey}
              finished={finished}
              inputRef={inputRef}
              onKeyDown={handleKeyDown}
              onChange={handleChange}
            />
          </>
        ) : (
          <ShooterArena
            words={enemies}
            lang={lang}
            activeWordId={lockedWordId}
            lives={lives}
            score={score}
            wave={wave}
            combo={combo}
            empCharges={empCharges}
            isFrozen={isFrozen}
            gameOver={shooterOver}
            hitSignal={hitSignal}
            shakeSignal={shakeSignal}
            empSignal={empSignal}
            onTriggerEmp={triggerEmp}
            inputRef={inputRef}
            onKeyDown={handleKeyDown}
            onChange={handleChange}
            onRestart={() => startShooter(lang)}
            onMissWord={handleMissWord}
            onTickEnemies={tickEnemies}
          />
        )}

        <VirtualKeyboard
          rows={rows}
          targetKey={targetKey}
          activeKey={activeKey}
          onKeyPress={handleVirtualKey}
          onBackspace={() => flashKey("backspace")}
        />

        {finished && (
          <ResultModal
            cpm={cpm}
            wpm={wpm}
            accuracy={accuracy}
            maxCombo={maxCombo}
            isNewRecord={newRecordFlag}
            onRetry={() => resetRound({ sameText: true })}
            onNext={() => resetRound({ sameText: false })}
          />
        )}
      </div>
    </main>
  );
}