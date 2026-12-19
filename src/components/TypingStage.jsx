export default function TypingStage({
    target,
    author,
    title,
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
            {(author || title) && (
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0 4px",
                        fontSize: 13,
                        color: "var(--text-muted)",
                    }}
                >
                    <span>
                        <strong style={{ color: "var(--accent)" }}>{author}</strong>
                        {title ? ` — «${title}»` : ""}
                    </span>
                </div>
            )}

            <div
                className={`glass-panel mono ${errorPulse ? "err-shake" : ""}`}
                onClick={() => inputRef.current?.focus()}
                style={{
                    padding: "16px 20px",
                    fontSize: "clamp(17px, 2.1vw, 22px)",
                    lineHeight: 1.65,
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
                                color: isDone ? "var(--success)" : isCurr ? "var(--accent)" : "var(--text-dim)",
                                background: isCurr ? "var(--accent-soft)" : "transparent",
                                borderBottom: isCurr ? "2px solid var(--accent)" : "2px solid transparent",
                                borderRadius: 4,
                                padding: ch === " " ? "0 4px" : "0 1px",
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
                        padding: "10px 14px",
                        fontSize: 14,
                        borderRadius: 11,
                        border: "1px solid var(--border-subtle)",
                        background: "var(--bg-input)",
                        color: "var(--text-main)",
                        outline: "none",
                    }}
                />
                <div className="mono" style={{ fontSize: 12.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                    NEXT{" "}
                    <strong style={{ color: "var(--accent)" }}>
                        {finished ? "DONE" : nextChar === " " ? "SPACE" : nextChar}
                    </strong>{" "}
                    {!finished && hintKey && nextChar !== " " ? `· ${hintKey}` : ""}
                </div>
            </div>
        </div>
    );
}