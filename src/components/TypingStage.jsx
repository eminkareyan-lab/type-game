import { useEffect, useMemo, useRef } from "react";

export default function TypingStage({
    target = "",
    author = "",
    title = "",
    typed = "",
    errorPulse = false,
    nextChar = "",
    hintKey = "",
    finished = false,
    inputRef,
    onKeyDown,
    onChange,
}) {
    const scrollRef = useRef(null);
    const activeCharRef = useRef(null);

    const { lines, activeLineIndex } = useMemo(() => {
        const rawLines = target.split("\n");
        let cursor = 0;
        let currentLine = 0;

        const built = rawLines.map((lineText, lineIdx) => {
            const start = cursor;
            const hasNewline = lineIdx < rawLines.length - 1;
            const chars = [];

            for (let i = 0; i < lineText.length; i++) {
                chars.push({
                    ch: lineText[i],
                    index: start + i,
                    isNewline: false,
                });
            }

            if (hasNewline) {
                chars.push({
                    ch: "\n",
                    index: start + lineText.length,
                    isNewline: true,
                });
            }

            const end = start + lineText.length + (hasNewline ? 1 : 0);
            if (typed.length >= start && typed.length < end) {
                currentLine = lineIdx;
            } else if (lineIdx === rawLines.length - 1 && typed.length >= end) {
                currentLine = lineIdx;
            }

            cursor = end;
            return { lineIdx, chars };
        });

        return { lines: built, activeLineIndex: currentLine };
    }, [target, typed.length]);

    useEffect(() => {
        const box = scrollRef.current;
        if (!box) return;

        if (typed.length === 0) {
            box.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        const activeEl = activeCharRef.current;
        if (!activeEl) return;

        const boxRect = box.getBoundingClientRect();
        const elRect = activeEl.getBoundingClientRect();
        const elCenterInBox =
            elRect.top - boxRect.top + box.scrollTop + elRect.height / 2;
        const maxScroll = Math.max(0, box.scrollHeight - box.clientHeight);
        const desiredTop = Math.min(
            maxScroll,
            Math.max(0, elCenterInBox - box.clientHeight / 2)
        );

        if (Math.abs(desiredTop - box.scrollTop) > 10) {
            box.scrollTo({ top: desiredTop, behavior: "smooth" });
        }
    }, [typed.length, target]);

    useEffect(() => {
        if (!finished) {
            inputRef?.current?.focus();
        }
    }, [finished, target, inputRef]);

    const displayNextChar =
        nextChar === "\n" ? "↵" : nextChar === " " ? "␣" : nextChar;
    const displayHintKey =
        nextChar === "\n" ? "Enter" : nextChar === " " ? "Space" : hintKey;

    return (
        <section
            style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                width: "100%",
                boxSizing: "border-box",
            }}
        >
            <style>{`
        .helios-meta-bar {
          display: grid;
          grid-template-columns: minmax(84px, 1fr) auto minmax(84px, 1fr);
          align-items: center;
          gap: 12px;
          padding: 0 4px;
          width: 100%;
          box-sizing: border-box;
        }
        .helios-meta-title {
          grid-column: 2;
          text-align: center;
          font-size: 18px;
          line-height: 1.35;
          letter-spacing: 0.01em;
        }
        .helios-meta-line {
          grid-column: 3;
          justify-self: end;
          color: var(--text-muted, #94a3b8);
          font-size: 12.5px;
          white-space: nowrap;
        }
        @media (max-width: 640px) {
          .helios-meta-bar {
            grid-template-columns: 1fr;
            justify-items: center;
            gap: 4px;
          }
          .helios-meta-title {
            grid-column: 1;
            font-size: 16.5px;
          }
          .helios-meta-line {
            grid-column: 1;
            justify-self: center;
          }
        }
        .helios-stage-scroll {
          scrollbar-width: thin;
          scrollbar-color: var(--accent-soft, rgba(244, 114, 182, 0.35)) transparent;
        }
        .helios-stage-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .helios-stage-scroll::-webkit-scrollbar-track {
          background: transparent;
          margin: 12px 0;
        }
        .helios-stage-scroll::-webkit-scrollbar-thumb {
          background: var(--accent-soft, rgba(244, 114, 182, 0.35));
          border-radius: 999px;
        }
        .helios-stage-scroll::-webkit-scrollbar-thumb:hover {
          background: var(--accent, #f472b6);
        }
      `}</style>

            <div className="helios-meta-bar">
                <div className="helios-meta-title">
                    {author && (
                        <span style={{ color: "var(--accent, #f472b6)", fontWeight: 700 }}>
                            {author}
                        </span>
                    )}
                    {author && title && (
                        <span style={{ color: "var(--text-dim, #64748b)" }}> — </span>
                    )}
                    {title && (
                        <span style={{ color: "var(--text-muted, #94a3b8)" }}>
                            «{title}»
                        </span>
                    )}
                </div>

                <div className="mono helios-meta-line">
                    Տող {activeLineIndex + 1} / {lines.length}
                </div>
            </div>

            <div
                ref={scrollRef}
                className="glass-panel helios-stage-scroll"
                onClick={() => {
                    if (!finished) inputRef?.current?.focus();
                }}
                style={{
                    position: "relative",
                    width: "100%",
                    height: "clamp(270px, 46vh, 356px)",
                    overflowY: "auto",
                    overflowX: "hidden",
                    scrollBehavior: "smooth",
                    padding: "22px 32px",
                    boxSizing: "border-box",
                    borderColor: errorPulse
                        ? "var(--danger, #fb7185)"
                        : "var(--border-subtle, rgba(255, 255, 255, 0.12))",
                    boxShadow: errorPulse
                        ? "0 0 0 1px var(--danger, #fb7185), 0 0 22px rgba(251, 113, 133, 0.25)"
                        : "none",
                    cursor: "text",
                    fontFamily:
                        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Noto Sans Armenian", monospace',
                    fontSize: "clamp(17px, 1.8vw, 21px)",
                    lineHeight: 1.68,
                    letterSpacing: "0.03em",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    transition: "border-color 140ms ease, box-shadow 140ms ease",
                    flexShrink: 0,
                }}
            >
                <div
                    style={{
                        minHeight: "100%",
                        display: "flex",
                        flexDirection: "column",
                        width: "100%",
                    }}
                >
                    <div
                        style={{
                            width: "fit-content",
                            maxWidth: "100%",
                            margin: "auto",
                            textAlign: "left",
                        }}
                    >
                        {lines.map(({ lineIdx, chars }) => {
                            const isActiveLine = lineIdx === activeLineIndex;
                            return (
                                <div
                                    key={lineIdx}
                                    style={{
                                        minHeight: "1.68em",
                                        opacity: isActiveLine
                                            ? 1
                                            : lineIdx < activeLineIndex
                                                ? 0.72
                                                : 0.85,
                                        transition: "opacity 160ms ease",
                                    }}
                                >
                                    {chars.map((item) => {
                                        const isTyped = item.index < typed.length;
                                        const isCurrent = item.index === typed.length;

                                        let color = "var(--text-dim, #64748b)";
                                        if (isTyped) color = "var(--text-main, #f8fafc)";
                                        else if (isCurrent) color = "var(--accent, #f472b6)";
                                        else if (isActiveLine) color = "var(--text-muted, #94a3b8)";

                                        return (
                                            <span
                                                key={item.index}
                                                ref={isCurrent ? activeCharRef : null}
                                                style={{
                                                    color,
                                                    background: isCurrent
                                                        ? "var(--accent-soft, rgba(244, 114, 182, 0.22))"
                                                        : "transparent",
                                                    boxShadow: isCurrent
                                                        ? "inset 0 -2px 0 var(--accent, #f472b6)"
                                                        : "none",
                                                    borderRadius: isCurrent ? 4 : 0,
                                                    opacity: item.isNewline && !isCurrent ? 0.45 : 1,
                                                    display:
                                                        isCurrent && item.ch === " "
                                                            ? "inline-block"
                                                            : "inline",
                                                    minWidth:
                                                        isCurrent && item.ch === " " ? "0.48em" : undefined,
                                                    transition: "color 100ms ease, background 100ms ease",
                                                }}
                                            >
                                                {item.isNewline ? "↵" : item.ch}
                                            </span>
                                        );
                                    })}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    alignItems: "stretch",
                    gap: 12,
                    width: "100%",
                    boxSizing: "border-box",
                    flexShrink: 0,
                }}
            >
                <input
                    ref={inputRef}
                    type="text"
                    disabled={finished}
                    autoFocus
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    onKeyDown={onKeyDown}
                    onChange={onChange}
                    placeholder="Սկսիր տպել այստեղ... (տողադարձ՝ Enter կամ Space)"
                    aria-label="Տպելու դաշտ"
                    style={{
                        flex: 1,
                        minWidth: 0,
                        boxSizing: "border-box",
                        padding: "12px 16px",
                        borderRadius: 14,
                        background: "var(--bg-input, rgba(10, 14, 28, 0.75))",
                        color: "var(--text-main, #f8fafc)",
                        border: `1px solid ${errorPulse
                            ? "var(--danger, #fb7185)"
                            : "var(--border-subtle, rgba(255, 255, 255, 0.12))"
                            }`,
                        outline: "none",
                        fontFamily: "inherit",
                        fontSize: 14,
                        transition: "border-color 140ms ease",
                    }}
                />

                <div
                    className="mono"
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        boxSizing: "border-box",
                        padding: "10px 16px",
                        borderRadius: 14,
                        background: "var(--bg-input, rgba(10, 14, 28, 0.75))",
                        border: "1px solid var(--border-subtle, rgba(255, 255, 255, 0.12))",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                    }}
                >
                    {finished ? (
                        <span
                            style={{
                                color: "var(--success, #34d399)",
                                fontSize: 12,
                                fontWeight: 700,
                            }}
                        >
                            ✓ ԱՎԱՐՏ
                        </span>
                    ) : (
                        <>
                            <span
                                style={{
                                    fontSize: 11,
                                    letterSpacing: "0.08em",
                                    color: "var(--text-dim, #64748b)",
                                }}
                            >
                                NEXT
                            </span>
                            <span
                                style={{
                                    color: "var(--accent, #f472b6)",
                                    fontWeight: 800,
                                    fontSize: 15,
                                    minWidth: 16,
                                    textAlign: "center",
                                }}
                            >
                                {displayNextChar}
                            </span>
                            {displayHintKey && (
                                <span
                                    style={{
                                        fontSize: 12,
                                        color: "var(--text-muted, #94a3b8)",
                                    }}
                                >
                                    · {displayHintKey}
                                </span>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}