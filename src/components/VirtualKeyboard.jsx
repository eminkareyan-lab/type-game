function zoneClass(colIndex) {
    if (colIndex <= 2) return "key-zone-0";
    if (colIndex <= 5) return "key-zone-1";
    if (colIndex <= 8) return "key-zone-2";
    return "key-zone-3";
}

export default function VirtualKeyboard({ rows, targetKey, activeKey, onKeyPress, onBackspace }) {
    return (
        <div
            className="glass-panel"
            style={{
                padding: "10px 12px",
                flexShrink: 0,
            }}
        >
            {rows.map((row, rIdx) => (
                <div
                    key={rIdx}
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: 4,
                        marginBottom: 4,
                    }}
                >
                    {row.map((key, cIdx) => {
                        const isNext = targetKey === key;
                        const isPressed = activeKey === key;
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onKeyPress(key)}
                                className={`mono ${zoneClass(cIdx)}`}
                                style={{
                                    flex: "1 1 0",
                                    maxWidth: 48,
                                    height: 34,
                                    borderRadius: 9,
                                    border: isNext ? "1.5px solid #fde047" : "1px solid rgba(255,255,255,0.12)",
                                    background: isPressed
                                        ? "linear-gradient(135deg, #10b981, #34d399)"
                                        : isNext
                                            ? "rgba(251, 191, 36, 0.24)"
                                            : "rgba(17, 24, 39, 0.85)",
                                    color: isPressed ? "#052e16" : "#f8fafc",
                                    fontSize: 13.5,
                                    fontWeight: isNext || isPressed ? 700 : 500,
                                    cursor: "pointer",
                                    transform: isPressed ? "translateY(2px) scale(0.97)" : "none",
                                    boxShadow: isNext ? "0 0 14px rgba(251, 191, 36, 0.35)" : "none",
                                    transition: "all 85ms ease",
                                    padding: 0,
                                }}
                            >
                                {key}
                            </button>
                        );
                    })}
                </div>
            ))}

            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 2 }}>
                <button
                    type="button"
                    onClick={() => onKeyPress(" ")}
                    className="mono"
                    style={{
                        width: 250,
                        height: 32,
                        borderRadius: 9,
                        border: targetKey === " " ? "1.5px solid #fde047" : "1px solid rgba(255,255,255,0.12)",
                        background:
                            activeKey === " "
                                ? "#34d399"
                                : targetKey === " "
                                    ? "rgba(251, 191, 36, 0.24)"
                                    : "rgba(17, 24, 39, 0.85)",
                        color: activeKey === " " ? "#052e16" : "#f8fafc",
                        fontSize: 12.5,
                        cursor: "pointer",
                    }}
                >
                    SPACE
                </button>
                <button
                    type="button"
                    onClick={onBackspace}
                    className="mono"
                    style={{
                        width: 84,
                        height: 32,
                        borderRadius: 9,
                        border: "1px solid rgba(255,255,255,0.12)",
                        background: activeKey === "backspace" ? "#fb7185" : "rgba(17, 24, 39, 0.85)",
                        color: "#f8fafc",
                        fontSize: 13,
                        cursor: "pointer",
                    }}
                >
                    ⌫
                </button>
            </div>
        </div>
    );
}