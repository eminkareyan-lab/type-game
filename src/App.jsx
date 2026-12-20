import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import "./index.css";
import {
  CHAR_TO_KEY,
  DIGRAPH_MAP,
  FALLING_WORDS,
  PHONETIC_MAP,
  TEXTS,
} from "./data/texts";
import { THEMES } from "./data/themes";
import { playKeySound } from "./utils/sound";
import SettingsMenu from "./components/SettingsMenu";
import HudTrack from "./components/HudTrack";
import TypingStage from "./components/TypingStage";
import ShooterArena from "./components/ShooterArena";
import ResultModal from "./components/ResultModal";

const BOSS_WORDS = {
  hy: [
    "տիեզերանավ",
    "աստղաբույլ",
    "արեգակնային",
    "ճառագայթում",
    "լուսարձակում",
    "հրավառություն",
    "գալակտիկա",
    "մոլորակային",
    "կայծակնային",
    "երկնաքարեր",
    "հրթիռակայան",
    "աստղադիտակ",
  ],
  en: [
    "constellation",
    "supernova",
    "interstellar",
    "hyperdrive",
    "thunderbolt",
    "singularity",
    "luminosity",
    "astrophysics",
    "chronosphere",
    "starbreaker",
  ],
};

function pickText(lang, prevItem) {
  const list = TEXTS[lang];
  const candidates = list.filter((t) => t.text !== prevItem?.text);
  return candidates[Math.floor(Math.random() * candidates.length)] || list[0];
}

function makeEnemyWord(lang, wave, existing = [], forcedKind = null, posMap = null) {
  const kind = forcedKind || "normal";
  const basePool = FALLING_WORDS[lang] || FALLING_WORDS.en;
  const used = new Set(existing.map((w) => w.text));

  let pool = basePool;
  if (kind === "boss") {
    pool = BOSS_WORDS[lang] || BOSS_WORDS.en;
  } else if (kind !== "normal") {
    const shortWords = basePool.filter((w) => w.length >= 2 && w.length <= 5);
    if (shortWords.length) pool = shortWords;
  } else if (wave <= 2) {
    const shortWords = basePool.filter((w) => w.length <= 5);
    if (shortWords.length) pool = shortWords;
  } else if (wave <= 4) {
    const midWords = basePool.filter((w) => w.length <= 7);
    if (midWords.length) pool = midWords;
  }

  const candidates = pool.filter((w) => !used.has(w));
  const list = candidates.length ? candidates : pool;
  const text = list[Math.floor(Math.random() * list.length)];

  let x = kind === "boss" ? 50 : 16 + Math.random() * 68;
  if (kind !== "boss") {
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidateX = 16 + Math.random() * 68;
      const crowded = existing.some((w) => {
        const live = posMap?.get(w.id);
        const ly = live ? live.y : w.y;
        const lx = live ? live.x : w.x;
        return ly < 28 && Math.abs(lx - candidateX) < 20;
      });
      if (!crowded) {
        x = candidateX;
        break;
      }
    }
  }

  const speed =
    kind === "boss"
      ? 0.042 + Math.min(0.03, wave * 0.002)
      : kind !== "normal"
        ? 0.068 + Math.min(0.07, wave * 0.007) + Math.random() * 0.015
        : 0.072 + Math.min(0.11, wave * 0.011) + Math.random() * 0.02;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    typedCount: 0,
    x,
    y: kind === "boss" ? 5 : -5,
    speed,
    kind,
  };
}

function chooseSpawnKind(existing, wave, lives, empCharges) {
  if (existing.some((w) => w.kind && w.kind !== "normal" && w.kind !== "boss")) {
    return "normal";
  }
  if (Math.random() > 0.22) return "normal";
  if (lives < 3 && Math.random() < 0.5) return "heal";
  if (empCharges < 3 && Math.random() < 0.52) return "emp";
  return "bomb";
}

function loadShooterBest() {
  try {
    return JSON.parse(
      localStorage.getItem("helios_shooter_best") ||
      '{"hy":{"score":0,"wave":1},"en":{"score":0,"wave":1}}'
    );
  } catch {
    return { hy: { score: 0, wave: 1 }, en: { score: 0, wave: 1 } };
  }
}

export default function App() {
  const [themeId, setThemeId] = useState(
    () => localStorage.getItem("helios_theme") || "obsidian"
  );
  const activeTheme = THEMES[themeId] || THEMES.obsidian;

  const [gameplayMode, setGameplayMode] = useState("classic");
  const [lang, setLang] = useState("hy");
  const [mode, setMode] = useState("text");
  const [phoneticInput, setPhoneticInput] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [targetItem, setTargetItem] = useState(() => TEXTS.hy[0]);
  const target = targetItem.text;
  const [typed, setTyped] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [errorPulse, setErrorPulse] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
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
  const [shooterStarted, setShooterStarted] = useState(false);
  const [shooterPaused, setShooterPaused] = useState(false);
  const [shooterOver, setShooterOver] = useState(false);
  const [shooterRoundId, setShooterRoundId] = useState(0);
  const [shooterMaxCombo, setShooterMaxCombo] = useState(0);
  const [shooterDestroyed, setShooterDestroyed] = useState(0);
  const [shooterNewRecord, setShooterNewRecord] = useState(false);
  const [bestShooter, setBestShooter] = useState(loadShooterBest);
  const [kbWarning, setKbWarning] = useState("");

  const [hitSignal, setHitSignal] = useState(null);
  const [bombSignal, setBombSignal] = useState(null);
  const [pickupSignal, setPickupSignal] = useState(null);
  const [shakeSignal, setShakeSignal] = useState(0);
  const [empCharges, setEmpCharges] = useState(1);
  const [freezeUntil, setFreezeUntil] = useState(0);
  const [isFrozen, setIsFrozen] = useState(false);
  const [empSignal, setEmpSignal] = useState(0);

  const enemyPosRef = useRef(new Map());
  const freezeRemainRef = useRef(0);
  const kbTimerRef = useRef(null);
  const destroyedCountRef = useRef(0);
  const lastEmpMilestoneRef = useRef(0);
  const lastBossWaveRef = useRef(0);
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

  // Keep isFrozen state synced with freezeUntil without continuous polling
  useEffect(() => {
    if (shooterPaused) return;
    const rem = freezeUntil - Date.now();
    if (rem <= 0) {
      setIsFrozen(false);
      return;
    }
    setIsFrozen(true);
    const t = setTimeout(() => setIsFrozen(false), rem);
    return () => clearTimeout(t);
  }, [freezeUntil, shooterPaused]);

  const showKbWarning = useCallback((msg) => {
    setKbWarning(msg);
    if (kbTimerRef.current) clearTimeout(kbTimerRef.current);
    kbTimerRef.current = setTimeout(() => setKbWarning(""), 2400);
  }, []);

  useEffect(() => () => {
    if (kbTimerRef.current) clearTimeout(kbTimerRef.current);
  }, []);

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
    return CHAR_TO_KEY[nextChar.toLowerCase()] || nextChar;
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

  // Spawn a Boss word at the start of every 3rd wave
  useEffect(() => {
    if (gameplayMode !== "shooter" || !shooterStarted || shooterOver || wave % 3 !== 0) return;
    if (lastBossWaveRef.current >= wave) return;
    lastBossWaveRef.current = wave;
    setEnemies((prev) => {
      if (prev.some((w) => w.kind === "boss")) return prev;
      const boss = makeEnemyWord(lang, wave, prev, "boss", enemyPosRef.current);
      enemyPosRef.current.set(boss.id, {
        x: boss.x,
        y: boss.y,
        speed: boss.speed,
        kind: boss.kind,
      });
      return [...prev, boss];
    });
  }, [gameplayMode, shooterStarted, shooterOver, wave, lang]);

  const setupShooterRound = useCallback(
    (nextLang, autoStart) => {
      enemyPosRef.current.clear();
      freezeRemainRef.current = 0;
      setGameplayMode("shooter");
      setLang(nextLang);
      setLives(3);
      setScore(0);
      setWave(1);
      setCombo(0);
      setShooterMaxCombo(0);
      setShooterDestroyed(0);
      setShooterNewRecord(false);
      setShooterPaused(false);
      setShooterOver(false);
      setShooterStarted(autoStart);
      setShooterRoundId((n) => n + 1);
      setLockedWordId(null);
      setEmpCharges(1);
      setFreezeUntil(0);
      setIsFrozen(false);
      setKbWarning("");
      setHitSignal(null);
      setBombSignal(null);
      setPickupSignal(null);
      destroyedCountRef.current = 0;
      lastEmpMilestoneRef.current = 0;
      lastBossWaveRef.current = 0;
      pendingRef.current = { char: "", at: 0 };

      const first = { ...makeEnemyWord(nextLang, 1, [], "normal"), y: 10 };
      enemyPosRef.current.set(first.id, {
        x: first.x,
        y: first.y,
        speed: first.speed,
        kind: first.kind,
      });
      setEnemies([first]);
      if (autoStart) {
        setTimeout(() => inputRef.current?.focus(), 0);
      }
    },
    []
  );

  const openShooter = useCallback(
    (nextLang = lang) => setupShooterRound(nextLang, false),
    [lang, setupShooterRound]
  );

  const restartShooterNow = useCallback(
    () => setupShooterRound(lang, true),
    [lang, setupShooterRound]
  );

  const beginShooterPlay = useCallback(() => {
    setShooterStarted(true);
    setShooterPaused(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const toggleShooterPause = useCallback(() => {
    if (shooterOver || !shooterStarted) return;
    setShooterPaused((prev) => {
      if (!prev) {
        freezeRemainRef.current = Math.max(0, freezeUntil - Date.now());
      } else if (freezeRemainRef.current > 0) {
        setFreezeUntil(Date.now() + freezeRemainRef.current);
        freezeRemainRef.current = 0;
      }
      return !prev;
    });
  }, [shooterOver, shooterStarted, freezeUntil]);

  const triggerEmp = useCallback(() => {
    if (empCharges <= 0 || !shooterStarted || shooterOver || shooterPaused) return;
    setEmpCharges((c) => c - 1);
    setFreezeUntil(Date.now() + 4000);
    setEmpSignal((n) => n + 1);
    playKeySound("emp", combo, soundEnabled);
  }, [empCharges, shooterStarted, shooterOver, shooterPaused, combo, soundEnabled]);

  function resetRound({ nextLang = lang, nextMode = mode, sameText = false } = {}) {
    setLang(nextLang);
    setMode(nextMode);
    setTargetItem((prev) => (sameText && nextLang === lang ? prev : pickText(nextLang, prev)));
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
      openShooter(nextLang);
    } else {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }

  function resolvePhonetic(rawChar, expectedChar = "") {
    const isUpper = rawChar === rawChar.toUpperCase() && rawChar !== rawChar.toLowerCase();
    const lower = rawChar.toLowerCase();
    const nowMs = Date.now();
    const applyCase = (ch) => (isUpper ? ch.toUpperCase() : ch);

    if (pendingRef.current.char && nowMs - pendingRef.current.at <= 340) {
      const pair = pendingRef.current.char + lower;
      pendingRef.current = { char: "", at: 0 };
      if (DIGRAPH_MAP[pair]) return applyCase(DIGRAPH_MAP[pair]);
    }

    if (["s", "c", "g", "d", "e", "v"].includes(lower)) {
      pendingRef.current = { char: lower, at: nowMs };
    }

    if (lower === "r" && expectedChar.toLowerCase() === "ռ") return applyCase("ռ");
    if (lower === "e" && expectedChar.toLowerCase() === "է") return applyCase("է");
    return PHONETIC_MAP[lower] ? applyCase(PHONETIC_MAP[lower]) : rawChar;
  }

  function submitClassicChar(rawChar) {
    if (finished || !rawChar) return;
    if (!startedAt) setStartedAt(Date.now());

    const expected = target[typed.length];
    let normalized = rawChar;

    if (expected === "\n" && (rawChar === "\n" || rawChar === " ")) {
      normalized = "\n";
    } else if (expected === "։" && (rawChar === ":" || rawChar === ".")) {
      normalized = "։";
    } else if (expected === "՝" && (rawChar === "," || rawChar === "`")) {
      normalized = "՝";
    } else if (expected === "—" && rawChar === "-") {
      normalized = "—";
    } else if (expected === "՞" && rawChar === "?") {
      normalized = "՞";
    } else if (expected === "՜" && rawChar === "!") {
      normalized = "՜";
    } else if (lang === "hy" && phoneticInput && /[a-z]/i.test(rawChar)) {
      normalized = resolvePhonetic(rawChar, expected);
    }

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

  function saveShooterProgress(nextScore, nextWave) {
    const currentBest = bestShooter[lang] || { score: 0, wave: 1 };
    const beatScore = nextScore > currentBest.score;
    const beatWave = nextWave > currentBest.wave;
    if (!beatScore && !beatWave) return;

    const updated = {
      ...bestShooter,
      [lang]: {
        score: Math.max(currentBest.score, nextScore),
        wave: Math.max(currentBest.wave, nextWave),
      },
    };
    setBestShooter(updated);
    if (beatScore) setShooterNewRecord(true);
    localStorage.setItem("helios_shooter_best", JSON.stringify(updated));
  }

  function handleDestroyEnemy(targetWord, nextCombo, empBonusFromMilestone) {
    const nowMs = Date.now();
    const mult = 1 + Math.floor(nextCombo / 10);
    const kind = targetWord.kind || "normal";
    const targetPos = enemyPosRef.current.get(targetWord.id) || targetWord;

    let gained = targetWord.text.length * (kind === "boss" ? 25 : kind === "normal" ? 10 : 15) * mult;
    let cleared = [];
    let empDelta = empBonusFromMilestone;

    if (kind === "heal") {
      if (lives < 3) {
        setLives((l) => Math.min(3, l + 1));
        setPickupSignal({
          type: "heal",
          x: targetPos.x,
          y: targetPos.y,
          text: "+1 ԿՅԱՆՔ",
          t: nowMs,
        });
      } else {
        gained += 150;
        setPickupSignal({
          type: "heal",
          x: targetPos.x,
          y: targetPos.y,
          text: "+150 ԲՈՆՈՒՍ",
          t: nowMs,
        });
      }
    } else if (kind === "emp") {
      if (empCharges + empDelta < 3) {
        empDelta += 1;
        setPickupSignal({
          type: "emp",
          x: targetPos.x,
          y: targetPos.y,
          text: "+1 EMP",
          t: nowMs,
        });
      } else {
        gained += 100;
        setFreezeUntil(nowMs + 3500);
        setPickupSignal({
          type: "emp",
          x: targetPos.x,
          y: targetPos.y,
          text: "❄️ ՍԱՌԵՑՈՒՄ!",
          t: nowMs,
        });
      }
    } else if (kind === "bomb") {
      cleared = enemies.filter((w) => {
        if (w.id === targetWord.id) return false;
        const posY = enemyPosRef.current.get(w.id)?.y ?? w.y;
        return posY >= 0;
      });
      const collateralPts = cleared.reduce(
        (sum, w) => sum + w.text.length * (w.kind === "boss" ? 18 : 8) * mult,
        0
      );
      gained += collateralPts;
      setBombSignal({
        x: targetPos.x,
        y: targetPos.y,
        cleared: cleared.map((w) => {
          const p = enemyPosRef.current.get(w.id) || w;
          return { id: w.id, x: p.x, y: p.y, kind: w.kind };
        }),
        totalPoints: gained,
        t: nowMs,
      });
      setShakeSignal((n) => n + 1);
    }

    if (empDelta > 0) {
      setEmpCharges((c) => Math.min(3, c + empDelta));
    }

    const clearedIds = new Set(cleared.map((w) => w.id));
    clearedIds.add(targetWord.id);

    const remaining = enemies.filter((w) => !clearedIds.has(w.id));
    const nextDestroyed = destroyedCountRef.current + clearedIds.size;
    destroyedCountRef.current = nextDestroyed;
    const nextWave = 1 + Math.floor(nextDestroyed / 8);
    const nextScore = score + gained;

    setShooterDestroyed(nextDestroyed);
    setWave(nextWave);
    setScore(nextScore);
    saveShooterProgress(nextScore, nextWave);

    if (remaining.length) {
      setEnemies(remaining);
    } else {
      const replacement = makeEnemyWord(lang, nextWave, [], "normal", enemyPosRef.current);
      enemyPosRef.current.set(replacement.id, {
        x: replacement.x,
        y: replacement.y,
        speed: replacement.speed,
        kind: replacement.kind,
      });
      setEnemies([replacement]);
    }
    setLockedWordId(null);

    setHitSignal({
      wordId: targetWord.id,
      destroyed: true,
      kind,
      points: gained,
      mult,
      x: targetPos.x,
      y: targetPos.y,
      t: nowMs,
    });
    playKeySound("boom", nextCombo, soundEnabled);
  }

  function submitShooterChar(rawChar) {
    if (!shooterStarted || shooterOver || shooterPaused || !rawChar) return;

    // Warn immediately if OS keyboard layout doesn't match the selected language
    if (lang === "hy" && !phoneticInput && /^[a-z]$/i.test(rawChar)) {
      showKbWarning("Ստեղնաշարը անգլերեն է — փոխիր ՀԱՅ");
    } else if (lang === "en" && /^[\u0531-\u058F]$/.test(rawChar)) {
      showKbWarning("Ստեղնաշարը հայերեն է — փոխիր ENG");
    }

    const lockedEnemy = enemies.find((w) => w.id === lockedWordId);
    const expectedChar = lockedEnemy ? lockedEnemy.text[lockedEnemy.typedCount] || "" : "";

    let normalized = rawChar;
    if (lang === "hy" && phoneticInput && /[a-z]/i.test(rawChar)) {
      normalized = resolvePhonetic(rawChar, expectedChar);
    }

    const calcMilestoneEmp = (nextCombo) => {
      const milestone = Math.floor(nextCombo / 15);
      if (milestone > lastEmpMilestoneRef.current) {
        lastEmpMilestoneRef.current = milestone;
        return 1;
      }
      return 0;
    };

    if (lockedEnemy) {
      const nextCh = lockedEnemy.text[lockedEnemy.typedCount];
      if (normalized === nextCh) {
        pendingRef.current = { char: "", at: 0 };
        setKbWarning("");
        const nextCombo = combo + 1;
        const empBonus = calcMilestoneEmp(nextCombo);
        setCombo(nextCombo);
        setShooterMaxCombo((m) => Math.max(m, nextCombo));
        playKeySound("shoot", nextCombo, soundEnabled);

        if (lockedEnemy.typedCount + 1 >= lockedEnemy.text.length) {
          handleDestroyEnemy(lockedEnemy, nextCombo, empBonus);
        } else {
          if (empBonus > 0) setEmpCharges((c) => Math.min(3, c + empBonus));
          const pos = enemyPosRef.current.get(lockedEnemy.id) || lockedEnemy;
          setHitSignal({
            wordId: lockedEnemy.id,
            destroyed: false,
            kind: lockedEnemy.kind || "normal",
            x: pos.x,
            y: pos.y,
            t: Date.now(),
          });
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

    // Prioritize closest-to-bottom word using live enemyPosRef coordinates
    const candidates = enemies
      .filter((w) => w.text[0] === normalized)
      .sort((a, b) => {
        const ay = enemyPosRef.current.get(a.id)?.y ?? a.y;
        const by = enemyPosRef.current.get(b.id)?.y ?? b.y;
        return by - ay;
      });

    if (candidates.length > 0) {
      pendingRef.current = { char: "", at: 0 };
      setKbWarning("");
      const targetWord = candidates[0];
      const nextCombo = combo + 1;
      const empBonus = calcMilestoneEmp(nextCombo);
      setCombo(nextCombo);
      setShooterMaxCombo((m) => Math.max(m, nextCombo));
      playKeySound("shoot", nextCombo, soundEnabled);

      if (targetWord.text.length === 1) {
        handleDestroyEnemy(targetWord, nextCombo, empBonus);
      } else {
        if (empBonus > 0) setEmpCharges((c) => Math.min(3, c + empBonus));
        setLockedWordId(targetWord.id);
        const pos = enemyPosRef.current.get(targetWord.id) || targetWord;
        setHitSignal({
          wordId: targetWord.id,
          destroyed: false,
          kind: targetWord.kind || "normal",
          x: pos.x,
          y: pos.y,
          t: Date.now(),
        });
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

  // Called by ShooterArena only when a new word is actually needed (not every frame!)
  const handleRequestSpawn = useCallback(() => {
    if (!shooterStarted || shooterPaused || shooterOver) return;
    setEnemies((prev) => {
      const hasBoss = prev.some((w) => w.kind === "boss");
      const maxCount = hasBoss ? 2 : Math.min(5, 2 + Math.floor(wave / 2));
      if (prev.length >= maxCount) return prev;
      const nextKind = chooseSpawnKind(prev, wave, lives, empCharges);
      const nextWord = makeEnemyWord(lang, wave, prev, nextKind, enemyPosRef.current);
      enemyPosRef.current.set(nextWord.id, {
        x: nextWord.x,
        y: nextWord.y,
        speed: nextWord.speed,
        kind: nextWord.kind,
      });
      return [...prev, nextWord];
    });
  }, [lang, wave, lives, empCharges, shooterStarted, shooterPaused, shooterOver]);

  const handleMissWord = useCallback(
    (wordId) => {
      setEnemies((prev) => prev.filter((w) => w.id !== wordId));
      setLockedWordId((curr) => (curr === wordId ? null : curr));
      setCombo(0);
      lastEmpMilestoneRef.current = 0;
      pendingRef.current = { char: "", at: 0 };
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
    if (gameplayMode === "classic" && e.key === "Enter") {
      e.preventDefault();
      submitClassicChar("\n");
      return;
    }
    if (gameplayMode === "shooter") {
      if (!shooterStarted) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setLockedWordId(null);
        pendingRef.current = { char: "", at: 0 };
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        toggleShooterPause();
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!shooterPaused) triggerEmp();
      }
    }
  }

  function handleChange(e) {
    const raw = e.target.value;
    if (!raw) return;
    const ch = raw[raw.length - 1];
    e.target.value = "";
    if (gameplayMode === "classic") submitClassicChar(ch);
    else submitShooterChar(ch);
  }

  const currentShooterBest = bestShooter[lang] || { score: 0, wave: 1 };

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
          <h1 style={{ margin: 0, fontSize: 21, letterSpacing: "0.02em" }}>☀️ HELIOS SPRINT</h1>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <button
              className={`helios-btn ${gameplayMode === "classic" ? "active" : ""}`}
              onClick={() => {
                setGameplayMode("classic");
                setShooterPaused(false);
              }}
            >
              Դասական
            </button>
            <button
              className={`helios-btn ${gameplayMode === "shooter" ? "active" : ""}`}
              onClick={() => openShooter(lang)}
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

            <SettingsMenu
              currentTheme={themeId}
              onSelectTheme={handleSelectTheme}
              soundEnabled={soundEnabled}
              onToggleSound={setSoundEnabled}
              phoneticInput={phoneticInput}
              onTogglePhonetic={setPhoneticInput}
              lang={lang}
            />
          </div>
        </header>

        {gameplayMode === "classic" ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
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
              author={targetItem.author}
              title={targetItem.title}
              typed={typed}
              errorPulse={errorPulse}
              nextChar={nextChar}
              hintKey={hintKey}
              finished={finished}
              inputRef={inputRef}
              onKeyDown={handleKeyDown}
              onChange={handleChange}
            />
          </div>
        ) : (
          <ShooterArena
            words={enemies}
            enemyPosRef={enemyPosRef}
            roundId={shooterRoundId}
            lang={lang}
            phoneticInput={phoneticInput}
            themeId={themeId}
            activeWordId={lockedWordId}
            lives={lives}
            score={score}
            wave={wave}
            combo={combo}
            maxCombo={shooterMaxCombo}
            destroyedCount={shooterDestroyed}
            bestScore={currentShooterBest.score}
            bestWave={currentShooterBest.wave}
            isNewRecord={shooterNewRecord}
            empCharges={empCharges}
            empProgress={combo % 15}
            isFrozen={isFrozen}
            freezeUntil={freezeUntil}
            started={shooterStarted}
            paused={shooterPaused}
            gameOver={shooterOver}
            soundEnabled={soundEnabled}
            kbWarning={kbWarning}
            hitSignal={hitSignal}
            bombSignal={bombSignal}
            pickupSignal={pickupSignal}
            shakeSignal={shakeSignal}
            empSignal={empSignal}
            onStart={beginShooterPlay}
            onTriggerEmp={triggerEmp}
            onTogglePause={toggleShooterPause}
            onLockWord={(id) => {
              setLockedWordId(id);
              pendingRef.current = { char: "", at: 0 };
            }}
            inputRef={inputRef}
            onKeyDown={handleKeyDown}
            onChange={handleChange}
            onRestart={restartShooterNow}
            onMissWord={handleMissWord}
            onRequestSpawn={handleRequestSpawn}
          />
        )}

        {finished && (
          <ResultModal
            cpm={cpm}
            elapsedSec={elapsedSec}
            accuracy={accuracy}
            maxCombo={maxCombo}
            isNewRecord={newRecordFlag}
            onRetry={() => resetRound({ sameText: true })}
            onNext={() => resetRound({ sameText: false })}
          />
        )}
      </div>
      <Analytics />
    </main>
  );
}