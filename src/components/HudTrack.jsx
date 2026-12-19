export default function HudTrack({
    progress,
    cpm,
    wpm,
    accuracy,
    combo,
    bestCpm,
    lang,
    mode,
    timeLeft,
}) {
    const multiplier = (1 + Math.min(2.5, combo / 15)).toFixed(1);
    const comboPct = Math.min(100, (combo % 20) * 5);

    return (
        <section
            className="glass-panel"
            style={{
                padding: "10px 14px",
                borderColor: "rgba(251, 191, 36, 0.28)",
                flexShrink: 0,
            }}
        >
            <div
                className="mono"
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                    fontSize: 12.5,
                    marginBottom: 8,
                }}
            >
                <span>
                    <span style={{ color: "#94a3b8" }}>CPM</span>{" "}
                    <strong style={{ color: "#fde047", fontSize: 14 }}>{cpm}</strong>{" "}
                    <span style={{ color: "#64748b" }}>({wpm} WPM)</span>
                </span>
                <span>
                    <span style={{ color: "#94a3b8" }}>ACC</span>{" "}
                    <strong style={{ color: "#34d399" }}>{accuracy}%</strong>
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span style={{ color: "#94a3b8" }}>COMBO</span>{" "}
                    <strong style={{ color: "#fbbf24" }}>{combo}x</strong>
                    <span
                        style={{
                            width: 44,
                            height: 5,
                            borderRadius: 999,
                            background: "rgba(255,255,255,0.1)",
                            overflow: "hidden",
                            display: "inline-block",
                        }}
                    >
                        <span
                            style={{
                                display: "block",
                                width: `${comboPct}%`,
                                height: "100%",
                                background: "linear-gradient(90deg, #34d399, #fde047)",
                            }}
                        />
                    </span>
                    <span style={{ color: "#f59e0b", fontSize: 11 }}>{multiplier}x</span>
                </span>
                <span>
                    <span style={{ color: "#94a3b8" }}>BEST {lang.toUpperCase()}</span>{" "}
                    <strong>{bestCpm}</strong>
                </span>
                {mode !== "text" && (
                    <span>
                        <span style={{ color: "#94a3b8" }}>TIME</span>{" "}
                        <strong style={{ color: timeLeft <= 5 ? "#fb7185" : "#fde047" }}>{timeLeft}s</strong>
                    </span>
                )}
            </div>

            <div
                style={{
                    position: "relative",
                    height: 26,
                    borderRadius: 999,
                    background: "rgba(5, 7, 14, 0.9)",
                    border: "1px solid rgba(251, 191, 36, 0.22)",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        width: `${progress}%`,
                        height: "100%",
                        background: "linear-gradient(90deg, #ea580c, #f59e0b, #fde047, #34d399)",
                        boxShadow: "0 0 20px rgba(251, 191, 36, 0.45)",
                        transition: "width 110ms linear",
                    }}
                />
                <span
                    style={{
                        position: "absolute",
                        left: `calc(${Math.min(progress, 92)}% - 11px)`,
                        top: 2,
                        fontSize: 17,
                        transition: "left 110ms linear",
                        filter: "drop-shadow(0 0 8px rgba(255,255,255,0.5))",
                    }}
                >
                    🚀
                </span>
                <span
                    style={{
                        position: "absolute",
                        right: 9,
                        top: 3,
                        fontSize: 16,
                        filter: "drop-shadow(0 0 10px rgba(251, 191, 36, 0.95))",
                    }}
                >
                    ☀️
                </span>
            </div>
        </section>
    );
}