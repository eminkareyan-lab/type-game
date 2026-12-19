export default function VirtualKeyboard({ rows, targetKey, activeKey, onKeyPress, onBackspace }) {
    return (
        <div
            style={{
                marginTop: 16,
                padding: 16,
                borderRadius: 16,
                background: "#090d16",
                border: "1px solid rgba(255,255,255,0.1)",
            }}
        >
            {rows.map((row, rIdx) => (
                <div
                    key={rIdx}
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: 6,
                        marginBottom: 6,
                        flexWrap: "wrap",
                    }}
                >
                    {row.map((key) => {
                        const isNext = targetKey === key;
                        const isPressed = activeKey === key;
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onKeyPress(key)}
                                style={{
                                    minWidth: 44,
                                    height: 44,
                                    borderRadius: 10,
                                    border: isNext ? "2px solid #facc15" : "1px solid rgba(255,255,255,0.14)",
                                    background: isPressed ? "#22c55e" : isNext ? "rgba(250,204,21,0.22)" : "#151c2c",
                                    color: "#f8fafc",
                                    fontSize: 16,
                                    fontWeight: isNext ? 700 : 500,
                                    cursor: "pointer",
                                    transform: isPressed ? "translateY(2px)" : "none",
                                    transition: "all 90ms ease",
                                }}
                            >
                                {key}
                            </button>
                        );
                    })}
                </div>
            ))}

            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                <button
                    type="button"
                    onClick={() => onKeyPress(" ")}
                    style={{
                        width: 280,
                        height: 40,
                        borderRadius: 10,
                        border: targetKey === " " ? "2px solid #facc15" : "1px solid rgba(255,255,255,0.14)",
                        background: activeKey === " " ? "#22c55e" : targetKey === " " ? "rgba(250,204,21,0.22)" : "#151c2c",
                        color: "#f8fafc",
                        cursor: "pointer",
                    }}
                >
                    Space
                </button>
                <button
                    type="button"
                    onClick={onBackspace}
                    style={{
                        minWidth: 92,
                        height: 40,
                        borderRadius: 10,
                        border: "1px solid rgba(255,255,255,0.14)",
                        background: activeKey === "backspace" ? "#ef4444" : "#151c2c",
                        color: "#f8fafc",
                        cursor: "pointer",
                    }}
                >
                    ⌫
                </button>
            </div>
        </div>
    );
}