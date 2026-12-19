import { useEffect, useMemo, useRef } from "react";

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
    const activeLineRef = useRef(null);

    const lines = useMemo(() => {
        const rawLines = target.split("\n");
        let offset = 0;
        return rawLines.map((line, index) => {
            const item = {
                text: line,
                start: offset,
                end: offset + line.length,
                hasNewline: index < rawLines.length - 1,
            };
            offset += line.length + 1;
            return item;
        });
    }, [target]);

    const activeLineIndex = useMemo(() => {
        const idx = lines.findIndex((l) => typed.length >= l.start && typed.length <= l.end);
        return idx === -1 ? lines.length - 1 : idx;
    }, [lines, typed.length]);

    useEffect(() => {
        activeLineRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
        });
    }, [activeLineIndex, target]);

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, flexShrink: 0 }}>
            {(author || title) && (
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0 4px",
                        fontSize: 13.5,
                        color: "var(--text-muted)",
                    }}
                >
                    <span>
                        <strong style={{ color: "var(--accent)" }}>{author}</strong>
                        {title ? ` — «${title}»` : ""}
                    </span>
                    <span className="mono" style={{ fontSize: 12 }}>
                        Տող {Math.min(activeLineIndex + 1, lines.length)} / {lines.length}
                    </span>
                </div>
            )}

            <div
                className={`glass-panel mono poetry-scroll ${errorPulse ? "err-shake" : ""}`}
                onClick={() => inputRef.current?.focus()}
                style={{
                    height: "clamp(190px, 34dvh, 270px)",
                    padding: "28px 24px",
                    fontSize: "clamp(16px, 2vw, 21px)",
                    lineHeight: 1.85,
                    cursor: "text",
                    userSelect: "none",
                    letterSpacing: "0.02em",
                }}
            >
                {lines.map((line, lineIdx) => {
                    const isActiveLine = lineIdx === activeLineIndex;
                    const isPastLine = lineIdx < activeLineIndex;

                    return (
                        <div
                            key={lineIdx}
                            ref={isActiveLine ? activeLineRef : null}
                            style={{
                                minHeight: "1.85em",
                                opacity: isActiveLine ? 1 : isPastLine ? 0.55 : 0.72,
                                transition: "opacity 220ms ease",
                            }}
                        >
                            {line.text.split("").map((ch, charIdx) => {
                                const globalIdx = line.start + charIdx;
                                const isDone = globalIdx < typed.length;
                                const isCurr = globalIdx === typed.length;

                                return (
                                    <span
                                        key={charIdx}
                                        style={{
                                            color: isDone
                                                ? "var(--success)"
                                                : isCurr
                                                    ? "var(--accent)"
                                                    : "var(--text-dim)",
                                            background: isCurr ? "var(--accent-soft)" : "transparent",
                                            borderBottom: isCurr ? "2px solid var(--accent)" : "2px solid transparent",
                                            borderRadius: 4,
                                            padding: ch === " " ? "0 3px" : "0 0.5px",
                                        }}
                                    >
                                        {ch}
                                    </span>
                                );
                            })}

                            {line.hasNewline && (
                                <span
                                    style={{
                                        marginLeft: 4,
                                        fontSize: "0.8em",
                                        color:
                                            line.end < typed.length
                                                ? "var(--success)"
                                                : line.end === typed.length
                                                    ? "var(--accent)"
                                                    : "var(--text-dim)",
                                        background: line.end === typed.length ? "var(--accent-soft)" : "transparent",
                                        borderRadius: 4,
                                        padding: "0 4px",
                                    }}
                                >
                                    ↵
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <input
                    ref={inputRef}
                    autoFocus
                    onKeyDown={onKeyDown}
                    onChange={onChange}
                    placeholder="Սկսիր տպել այստեղ... (տողադարձ՝ Enter կամ Space)"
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
                        {finished
                            ? "DONE"
                            : nextChar === "\n"
                                ? "ENTER ↵"
                                : nextChar === " "
                                    ? "SPACE"
                                    : nextChar}
                    </strong>{" "}
                    {!finished && hintKey && nextChar !== " " && nextChar !== "\n" ? `· ${hintKey}` : ""}
                </div>
            </div>
        </div>
    );
}