import { useEffect, useMemo, useRef, useState } from "react";

const TEXTS = {
  hy: [
    "արագ տպագրությունը սովորում ենք ամեն օր փոքր քայլերով",
    "հայերեն և անգլերեն ստեղնաշարով գրելը դառնում է սովորություն",
    "ճշգրտությունն ավելի կարևոր է քան պարզապես շատ արագ սեղմելը",
  ],
  en: [
    "typing fast comes from steady rhythm and clean accuracy",
    "switch between armenian and english anytime during practice",
    "speed grows when your hands stop looking at the keyboard",
  ],
};

const PHONETIC_MAP = {
  a: "ա", b: "բ", g: "գ", d: "դ", e: "ե", z: "զ", y: "ը",
  t: "թ", j: "ժ", i: "ի", l: "լ", x: "խ", c: "ծ", k: "կ",
  h: "հ", dz: "ձ", gh: "ղ", ch: "ճ", m: "մ", "y`": "յ",
  n: "ն", sh: "շ", vo: "ո", ch_: "չ", p: "պ", "j`": "ջ",
  r: "ռ", s: "ս", v: "վ", "t`": "տ", "r`": "ր", c_: "ց",
  w: "ւ", p_: "փ", q: "ք", ev: "և", o: "օ", f: "ֆ",
};

const CHAR_TO_KEY = Object.fromEntries(
  Object.entries(PHONETIC_MAP).map(([k, v]) => [v, k])
);

const KEYBOARD_ROWS = {
  en: [
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["z", "x", "c", "v", "b", "n", "m"],
  ],
  hy: [
    ["խ", "ւ", "է", "ր", "տ", "ե", "ը", "ի", "ո", "պ", "ճ"],
    ["ա", "ս", "դ", "ֆ", "գ", "հ", "յ", "կ", "լ", "թ"],
    ["զ", "ղ", "ց", "վ", "բ", "ն", "մ", "շ", "չ", "ջ"],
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

  function resetRound(nextLang = lang) {
    setLang(nextLang);
    setTarget((prev) => pickText(nextLang, prev));
    setTyped("");
    setMistakes(0);
    setStartedAt(null);
    setNow(Date.now());
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function submitChar(rawChar) {
    if (finished || !rawChar) return;
    if (!startedAt) setStartedAt(Date.now());

    let normalized = rawChar;
    if (lang === "hy" && phoneticInput && /[a-z]/i.test(rawChar)) {
      const lower = rawChar.toLowerCase();
      if (lower === "r") normalized = "ր";
      else if (lower === "e") normalized = "ե";
      else if (lower === "o") normalized = "ո";
      else normalized = PHONETIC_MAP[lower] || rawChar;
    }

    setActiveKey(normalized.toLowerCase());
    setTimeout(() => setActiveKey(""), 140);

    const expected = target[typed.length];
    if (normalized === expected) {
      setTyped((prev) => prev + normalized);
      setNow(Date.now());
    } else {
      setMistakes((m) => m + 1);
    }
  }

  function handleChange(e) {
    const raw = e.target.value;
    if (!raw) return;
    submitChar(raw[raw.length - 1]);
    e.target.value = "";
  }

  const rows = KEYBOARD_ROWS[lang] || KEYBOARD_ROWS.en;
  const targetKey = nextChar === " " ? " " : nextChar.toLowerCase();

  return (
    <div style={{ maxWidth: 860, margin: "40px auto", padding: 20, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h1 style={{ margin: 0, fontSize: 26 }}>TypeSprint HY/EN</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => resetRound("hy")} style={{ padding: "8px 14px", fontWeight: lang === "hy" ? 700 : 400 }}>
            Հայերեն
          </button>
          <button onClick={() => resetRound("en")} style={{ padding: "8px 14px", fontWeight: lang === "en" ? 700 : 400 }}>
            English
          </button>
          <button onClick={() => resetRound(lang)} style={{ padding: "8px 14px" }}>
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
          Ֆոնետիկ օգնություն (լատինատառ սեղմելիս փորձում է վերածել հայերենի)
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
        onChange={handleChange}
        placeholder="Սկսիր տպել այստեղ..."
        style={{ width: "100%", marginTop: 14, padding: 12, fontSize: 18, borderRadius: 8 }}
      />

      <div style={{ marginTop: 12, fontSize: 14, opacity: 0.85 }}>
        Հաջորդ նշանը՝ <strong>{nextChar === " " ? "Բացատ (Space)" : nextChar || "Ավարտված է"}</strong>{" "}
        {hintKey && !finished && nextChar !== " " ? `(հուշում՝ ${hintKey})` : ""}
      </div>

      {/* Վիրտուալ ստեղնաշար */}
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
                  onClick={() => submitChar(key)}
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
        <div style={{ display: "flex", justifyContent: "center" }}>
          <button
            type="button"
            onClick={() => submitChar(" ")}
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
        </div>
      </div>

      {finished && (
        <div style={{ marginTop: 18, padding: 16, borderRadius: 10, background: "#14532d", color: "#fff" }}>
          Պատրաստ է։ Արդյունք՝ <strong>{cpm} CPM</strong>, ճշգրտություն՝ <strong>{accuracy}%</strong>։
        </div>
      )}
    </div>
  );
}