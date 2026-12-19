export default function TypingStage({
    target,
    typed,
    errorPulse,
    nextChar,
    hintKey,
    finished,
    inputRef,
    onKeyDown,
    onChange,
}) {
    return (
        <div style={{ marginTop: 16 }}>
            <div
                onClick={() => inputRef.current?.focus()}
                style={{
                    padding: 22,
                    borderRadius: 16,
                    background: "#0b1020",
                    border: errorPulse ? "1.5px solid #ef4444" : "1px solid rgba(148,163,184,0.28)",
                    fontSize: 25,
                    lineHeight: 1.75,
                    cursor: "text",
                    userSelect: "none",
                    boxShadow: errorPulse ? "0 0 24px rgba(239,68,68,0.22)" : "none",
                    transition: "border-color 120ms ease, box-shadow 120ms ease",
                }}
            >
                {target.split("").map((ch, idx) => {
                    let color = "#64748b";
                    let bg = "transparent";
                    if (idx < typed.length) color = "#4ade80";
                    else if (idx === typed.length) {
                        color = "#fef08a";
                        bg = "rgba(250,204,21,0.18)";
                    }
                    return (
                        <span
                            key={idx}
                            style={{
                                color,
                                background: bg,
                                borderRadius: 4,
                                padding: ch === " " ? "0 3px" : "0 1px",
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
                onKeyDown={onKeyDown}
                onChange={onChange}
                placeholder="Սկսիր տպել այստեղ (կամ սեղմիր ներքևի ստեղնաշարը)..."
                style={{
                    width: "100%",
                    marginTop: 12,
                    padding: "13px 16px",
                    fontSize: 17,
                    borderRadius: 12,
                    border: "1px solid rgba(148,163,184,0.35)",
                    background: "#0f172a",
                    color: "#f8fafc",
                    outline: "none",
                    boxSizing: "border-box",
                }}
            />

            <div style={{ marginTop: 10, fontSize: 14, color: "#cbd5e1" }}>
                Հաջորդ նշանը՝{" "}
                <strong style={{ color: "#fde047" }}>
                    {finished ? "Ավարտված է" : nextChar === " " ? "Բացատ (Space)" : nextChar}
                </strong>{" "}
                {!finished && hintKey && nextChar !== " " ? `· հուշում՝ ${hintKey}` : ""}
            </div>
        </div>
    );
}