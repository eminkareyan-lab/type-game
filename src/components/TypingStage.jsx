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
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>
            <div
                className={`glass-panel mono ${errorPulse ? "err-shake" : ""}`}
                onClick={() => inputRef.current?.focus()}
                style={{
                    padding: "15px 18px",
                    fontSize: "clamp(17px, 2.1vw, 22px)",
                    lineHeight: 1.6,
                    cursor: "text",
                    userSelect: "none",
                    letterSpacing: "0.02em",
                }}
            >
                {target.split("").map((ch, idx) => {
                    const isDone = idx < typed.length;
                    const isCurr = idx === typed.length;
                    return (
                        <span
                            key={idx}
                            style={{
                                color: isDone ? "#34d399" : isCurr ? "#fef08a" : "#64748b",
                                background: isCurr ? "rgba(251, 191, 36, 0.22)" : "transparent",
                                borderBottom: isCurr ? "2px solid #fbbf24" : "2px solid transparent",
                                borderRadius: 4,
                                padding: ch === " " ? "0 4px" : "0 1px",
                                textShadow: isDone ? "0 0 12px rgba(52, 211, 153, 0.35)" : "none",
                            }}
                        >
                            {ch}
                        </span>
                    );
                })}
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <input
                    ref={inputRef}
                    autoFocus
                    onKeyDown={onKeyDown}
                    onChange={onChange}
                    placeholder="Սկսիր տպել այստեղ..."
                    className="mono"
                    style={{
                        flex: "1 1 280px",
                        padding: "9px 14px",
                        fontSize: 14,
                        borderRadius: 11,
                        border: "1px solid rgba(255, 255, 255, 0.16)",
                        background: "rgba(9, 13, 24, 0.85)",
                        color: "#f8fafc",
                        outline: "none",
                    }}
                />
                <div className="mono" style={{ fontSize: 12.5, color: "#cbd5e1", whiteSpace: "nowrap" }}>
                    NEXT{" "}
                    <strong style={{ color: "#fde047" }}>
                        {finished ? "DONE" : nextChar === " " ? "SPACE" : nextChar}
                    </strong>{" "}
                    {!finished && hintKey && nextChar !== " " ? `· ${hintKey}` : ""}
                </div>
            </div>
        </div>
    );
}