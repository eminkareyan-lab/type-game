import { useEffect, useMemo, useRef, useState } from "react";

const TEXTS = {
  hy: [
    "արագ տպագրությունը սովորում ենք ամեն օր փոքր քայլերով",
    "հայերեն և անգլերեն ստեղնաշարով գրելը դառնում է սովորություն",
    "ճշգրտությունն ավելի կարևոր է քան պարզապես շատ արագ սեղմելը",
    "շարժիր հրթիռը առաջ և պահիր ռիթմը առանց սխալների",
  ],
  en: [
    "typing fast comes from steady rhythm and clean accuracy",
    "switch between armenian and english anytime during practice",
    "speed grows when your hands stop looking at the keyboard",
    "short bursts every day beat long sessions once a week",
  ],
};

const DIGRAPH_MAP = {
  sh: "շ",
  ch: "ճ",
  gh: "ղ",
  dz: "ձ",
  ev: "և",
  vo: "ո",
};

const PHONETIC_MAP = {
  a: "ա",
  b: "բ",
  g: "գ",
  d: "դ",
  e: "ե",
  z: "զ",
  y: "ը",
  t: "թ",
  j: "ժ",
  i: "ի",
  l: "լ",
  x: "խ",
  c: "ծ",
  k: "կ",
  h: "հ",
  m: "մ",
  n: "ն",
  p: "պ",
  r: "ր",
  s: "ս",
  v: "վ",
  w: "ւ",
  q: "ք",
  o: "օ",
  f: "ֆ",
};

const CHAR_TO_KEY = {
  ...Object.fromEntries(Object.entries(PHONETIC_MAP).map(([k, v]) => [v, k])),
  ...Object.fromEntries(Object.entries(DIGRAPH_MAP).map(([k, v]) => [v, k])),
  ռ: "r",
  է: "e",
  չ: "ch",
  ջ: "j",
  փ: "p",
  ց: "c",
  յ: "y",
};

const KEYBOARD_ROWS = {
  en: [
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["z", "x", "c", "v", "b", "n", "m"],
  ],
  hy: [
    ["է", "թ", "փ", "ձ", "ջ", "և", "ր", "չ", "ճ", "ժ", "ի"],
    ["ա", "ս", "դ", "ֆ", "գ", "հ", "յ", "կ", "լ", "խ", "ծ"],
    ["զ", "ղ", "ց", "վ", "բ", "ն", "մ", "շ", "ո", "ռ", "ը"],
  ],
};

function pickText(lang, prevText) {
  const list = TEXTS[lang];
  const candidates = list.filter((t) => t !== prevText);
  return candidates[Math.floor(Math.random() * candidates.length)] || list[0];
}

export default function App() {
  const [lang, setLang] = useState("hy");
  const [phoneticInput, setPhoneticInput] = useState(true);
  const [target, setTarget] = useState(() => TEXTS.hy[0]);
  const [typed, setTyped] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [activeKey, setActiveKey] = useState("");
  const [bestCpm, setBestCpm] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("type_game_best") || '{"hy":0,"en":0}');
    } catch {
      return { hy: 0, en: 0 };
    }
  });

  const inputRef = useRef(null);
  const pendingRef = useRef({ char: "", at: 0 });

  useEffect(() => {
    if (!startedAt || typed.length >= target.length) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [startedAt, typed.length, target.length]);

  const finished = typed.length >= target.length;
  const elapsedSec = startedAt ? Math.max((now - startedAt) / 1000, 0.5) : 0;
  const cpm = startedAt ? Math.round((typed.length / elapsedSec) * 60) : 0;
  const accuracy =
    typed.length + mistakes === 0
      ? 100
      : Math.max(0, Math.round((typed.length / (typed.length + mistakes)) * 100));

  const progress = Math.min(100, Math.round((typed.length / target.length) * 100));
  const speedMultiplier = Math.min(3, 1 + cpm / 180).toFixed(1);

  const nextChar = target[typed.length] || "";
  const hintKey = useMemo(() => {
    if (lang === "en") return nextChar.toLowerCase();
    return CHAR_TO_KEY[nextChar] || nextChar;
  }, [lang, nextChar]);

  useEffect(() => {
    if (finished && startedAt) {
      setBestCpm((prev) => {
        if (cpm <= (prev[lang] || 0)) return prev;
        const updated = { ...prev, [lang]: cpm };
        localStorage.setItem("type_game_best", JSON.stringify(updated));
        return updated;
      });
    }
  }, [finished, startedAt, cpm, lang]);

  function resetRound(nextLang = lang, sameText = false) {
    setLang(nextLang);
    setTarget((prev) => (sameText && nextLang === lang ? prev : pickText(nextLang, prev)));
    setTyped("");
    setMistakes(0);
    setStartedAt(null);
    setNow(Date.now());
    pendingRef.current = { char: "", at: 0 };
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function flashKey(key) {
    setActiveKey(key);
    setTimeout(() => setActiveKey((curr) => (curr === key ? "" : curr)), 150);
  }

  function resolvePhonetic(rawChar) {
    const lower = rawChar.toLowerCase();
    const expected = target[typed.length];
    const nowMs = Date.now();

    if (pendingRef.current.char && nowMs - pendingRef.current.at <= 320) {
      const pair = pendingRef.current.char + lower;
      pendingRef.current = { char: "", at: 0 };
      if (DIGRAPH_MAP[pair]) {
        return DIGRAPH_MAP[pair];
      }
    }

    if (
      (lower === "s" || lower === "c" || lower === "g" || lower === "d" || lower === "e" || lower === "v") &&
      DIGRAPH_MAP[lower + (expected === "շ" ? "h" : "")] !== expected
    ) {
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
      setTyped((prev) => prev + normalized);
      setNow(Date.now());
    } else if (!fromVirtualKey || normalized !== expected) {
      setMistakes((m) => m + 1);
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
    <div style={{ maxWidth: 880, margin: "40px auto", padding: 20, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h1 style={{ margin: 0, fontSize: 26 }}>TypeSprint HY/EN</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => resetRound("hy")} style={{ padding: "8px 14px", fontWeight: lang === "hy" ? 700 : 400 }}>
            Հայերեն
          </button>
          <button onClick={() => resetRound("en")} style={{ padding: "8px 14px", fontWeight: lang === "en" ? 700 : 400 }}>
            English
          </button>
          <button onClick={() => resetRound(lang, false)} style={{ padding: "8px 14px" }}>
            Նոր տեքստ
          </button>
        </div>
      </div>

      {lang === "hy" && (
        <label style={{ display: "inline-flex", gap: 8, alignItems: "center", marginTop: 12, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={phoneticInput}
            onChange={(e) => setPhoneticInput(e.target.checked)}
          />
          Ֆոնետիկ օգնություն (աջակցում է նաև sh, ch, gh, dz, ev կրկնագրերը)
        </label>
      )}

      <div style={{ marginTop: 18, padding: 14, border: "1px solid #444", borderRadius: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
          <span>Առաջընթաց․ {progress}%</span>
          <span>Արագություն․ {speedMultiplier}x ({cpm} CPM)</span>
          <span>Ճշգրտություն․ {accuracy}%</span>
          <span>Ռեկորդ ({lang.toUpperCase()})․ {bestCpm[lang] || 0} CPM</span>
        </div>
        <div style={{ position: "relative", height: 28, background: "#222", borderRadius: 999, overflow: "hidden" }}>
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              background: "#22c55e",
              transition: "width 120ms linear",
            }}
          />
          <span style={{ position: "absolute", left: `calc(${Math.min(progress, 94)}% - 12px)`, top: 3, fontSize: 18 }}>
            🚀
          </span>
        </div>
      </div>

      <div
        onClick={() => inputRef.current?.focus()}
        style={{
          marginTop: 18,
          padding: 20,
          borderRadius: 12,
          border: "1px solid #555",
          fontSize: 24,
          lineHeight: 1.7,
          cursor: "text",
          userSelect: "none",
        }}
      >
        {target.split("").map((ch, idx) => {
          let color = "#888";
          if (idx < typed.length) color = "#22c55e";
          else if (idx === typed.length) color = "#eab308";
          return (
            <span
              key={idx}
              style={{
                color,
                textDecoration: idx === typed.length ? "underline" : "none",
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>

      <input
        ref={inputRef}
        autoFocus
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        placeholder="Սկսիր տպել այստեղ..."
        style={{ width: "100%", marginTop: 14, padding: 12, fontSize: 18, borderRadius: 8 }}
      />

      <div style={{ marginTop: 12, fontSize: 14, opacity: 0.85 }}>
        Հաջորդ նշանը՝ <strong>{nextChar === " " ? "Բացատ (Space)" : nextChar || "Ավարտված է"}</strong>{" "}
        {hintKey && !finished && nextChar !== " " ? `(հուշում՝ ${hintKey})` : ""}
      </div>

      <div style={{ marginTop: 18, padding: 14, border: "1px solid #333", borderRadius: 12, background: "#111" }}>
        {rows.map((row, rIdx) => (
          <div key={rIdx} style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
            {row.map((key) => {
              const isNext = targetKey === key;
              const isPressed = activeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => submitChar(key, true)}
                  style={{
                    minWidth: 42,
                    height: 42,
                    borderRadius: 8,
                    border: isNext ? "2px solid #eab308" : "1px solid #444",
                    background: isPressed ? "#22c55e" : isNext ? "#3f3f16" : "#1e1e1e",
                    color: "#fff",
                    fontSize: 16,
                    cursor: "pointer",
                  }}
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => submitChar(" ", true)}
            style={{
              width: 260,
              height: 38,
              borderRadius: 8,
              border: targetKey === " " ? "2px solid #eab308" : "1px solid #444",
              background: activeKey === " " ? "#22c55e" : targetKey === " " ? "#3f3f16" : "#1e1e1e",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Space
          </button>
          <button
            type="button"
            onClick={() => flashKey("backspace")}
            style={{
              minWidth: 86,
              height: 38,
              borderRadius: 8,
              border: "1px solid #444",
              background: activeKey === "backspace" ? "#ef4444" : "#1e1e1e",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            ⌫
          </button>
        </div>
      </div>

      {finished && (
        <div
          style={{
            marginTop: 18,
            padding: 16,
            borderRadius: 10,
            background: "#14532d",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            Պատրաստ է։ Արդյունք՝ <strong>{cpm} CPM</strong>, ճշգրտություն՝ <strong>{accuracy}%</strong>։
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => resetRound(lang, true)} style={{ padding: "8px 14px", cursor: "pointer" }}>
              Կրկնել նույնը
            </button>
            <button onClick={() => resetRound(lang, false)} style={{ padding: "8px 14px", cursor: "pointer" }}>
              Հաջորդ տեքստ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}