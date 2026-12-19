import { useEffect, useMemo, useRef, useState } from "react";
import { CHAR_TO_KEY, DIGRAPH_MAP, KEYBOARD_ROWS, PHONETIC_MAP, TEXTS } from "./data/texts";
import { playKeySound } from "./utils/sound";
import HudTrack from "./components/HudTrack";
import TypingStage from "./components/TypingStage";
import VirtualKeyboard from "./components/VirtualKeyboard";
import ResultModal from "./components/ResultModal";

function pickText(lang, prevText) {
  const list = TEXTS[lang];
  const candidates = list.filter((t) => t !== prevText);
  return candidates[Math.floor(Math.random() * candidates.length)] || list[0];
}

export default function App() {
  const [lang, setLang] = useState("hy");
  const [mode, setMode] = useState("text"); // "text" | "30" | "60"
  const [phoneticInput, setPhoneticInput] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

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

  const inputRef = useRef(null);
  const pendingRef = useRef({ char: "", at: 0 });
  const wonSoundPlayedRef = useRef(false);

  const timeLimit = mode === "text" ? null : Number(mode);
  const elapsedSec = startedAt ? Math.max((now - startedAt) / 1000, 0.5) : 0;
  const timeLeft = timeLimit ? Math.max(0, Math.ceil(timeLimit - (startedAt ? (now - startedAt) / 1000 : 0))) : null;

  const finished = typed.length >= target.length || (timeLimit !== null && startedAt !== null && timeLeft <= 0);

  useEffect(() => {
    if (!startedAt || finished) return;
    const id = setInterval(() => setNow(Date.now()), 180);
    return () => clearInterval(id);
  }, [startedAt, finished]);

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
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function flashKey(key) {
    setActiveKey(key);
    setTimeout(() => setActiveKey((curr) => (curr === key ? "" : curr)), 140);
  }

  function resolvePhonetic(rawChar) {
    const lower = rawChar.toLowerCase();
    const expected = target[typed.length];
    const nowMs = Date.now();

    if (pendingRef.current.char && nowMs - pendingRef.current.at <= 340) {
      const pair = pendingRef.current.char + lower;
      pendingRef.current = { char: "", at: 0 };
      if (DIGRAPH_MAP[pair]) return DIGRAPH_MAP[pair];
    }

    if (["s", "c", "g", "d", "e", "v"].includes(lower)) {
      pendingRef.current = { char: lower, at: nowMs };
    }

    if (lower === "r" && expected === "ռ") return "ռ";
    if (lower === "e" && expected === "է") return "է";
    return PHONETIC_MAP[lower] || rawChar;
  }

  function submitChar(rawChar, fromVirtualKey = false) {
    if (finished || !rawChar) return;
    if (!startedAt) setStartedAt(Date.now());

    let normalized = rawChar;
    if (lang === "hy" && phoneticInput && !fromVirtualKey && /[a-z]/i.test(rawChar)) {
      normalized = resolvePhonetic(rawChar);
    }

    flashKey(normalized.toLowerCase());
    const expected = target[typed.length];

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

  function handleKeyDown(e) {
    if (e.key === "Backspace") {
      flashKey("backspace");
    }
  }

  function handleChange(e) {
    const raw = e.target.value;
    if (!raw) return;
    submitChar(raw[raw.length - 1], false);
    e.target.value = "";
  }

  const rows = KEYBOARD_ROWS[lang] || KEYBOARD_ROWS.en;
  const targetKey = nextChar === " " ? " " : nextChar.toLowerCase();

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #1e1b4b 0%, #070b14 60%)",
        color: "#f8fafc",
        padding: "28px 16px 48px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: 920, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 28, letterSpacing: 0.4 }}>☀️ Helios Sprint HY/EN</h1>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>Կոմպոնենտային արագ տպագրության խաղ</div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={() => resetRound({ nextLang: "hy" })} style={{ padding: "8px 13px", borderRadius: 10, fontWeight: lang === "hy" ? 700 : 400 }}>
              Հայերեն
            </button>
            <button onClick={() => resetRound({ nextLang: "en" })} style={{ padding: "8px 13px", borderRadius: 10, fontWeight: lang === "en" ? 700 : 400 }}>
              English
            </button>
            {["text", "30", "60"].map((m) => (
              <button
                key={m}
                onClick={() => resetRound({ nextMode: m })}
                style={{ padding: "8px 12px", borderRadius: 10, fontWeight: mode === m ? 700 : 400 }}
              >
                {m === "text" ? "Տեքստ" : `${m}վ`}
              </button>
            ))}
            <button onClick={() => resetRound({ sameText: false })} style={{ padding: "8px 13px", borderRadius: 10 }}>
              Նոր տեքստ
            </button>
          </div>
        </header>

        <div style={{ display: "flex", gap: 18, marginTop: 12, flexWrap: "wrap", fontSize: 14, color: "#cbd5e1" }}>
          {lang === "hy" && (
            <label style={{ display: "inline-flex", gap: 7, alignItems: "center", cursor: "pointer" }}>
              <input type="checkbox" checked={phoneticInput} onChange={(e) => setPhoneticInput(e.target.checked)} />
              Ֆոնետիկ բուֆեր (sh, ch, gh, dz, ev)
            </label>
          )}
          <label style={{ display: "inline-flex", gap: 7, alignItems: "center", cursor: "pointer" }}>
            <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} />
            Ձայնային էֆեկտներ
          </label>
        </div>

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

        <VirtualKeyboard
          rows={rows}
          targetKey={targetKey}
          activeKey={activeKey}
          onKeyPress={(key) => submitChar(key, true)}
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