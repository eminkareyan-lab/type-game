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

    return (
        <section
            style={{
                marginTop: 16,
                padding: 16,
                borderRadius: 16,
                background: "linear-gradient(135deg, rgba(251,191,36,0.12), rgba(15,23,42,0.92))",
                border: "1px solid rgba(251,191,36,0.35)",
            }}
        >
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                    gap: 10,
                    marginBottom: 12,
                    fontSize: 14,
                }}
            >
                <div><strong>CPM:</strong> {cpm} <span style={{ opacity: 0.7 }}>({wpm} WPM)</span></div>
                <div><strong>Ճշգրտություն:</strong> {accuracy}%</div>
                <div><strong>Կոմբո:</strong> {combo}x <span style={{ color: "#fbbf24" }}>({multiplier}x)</span></div>
                <div><strong>Ռեկորդ ({lang.toUpperCase()}):</strong> {bestCpm}</div>
                {mode !== "text" && (
                    <div><strong>Ժամանակ:</strong> <span style={{ color: timeLeft <= 5 ? "#f87171" : "#fde047" }}>{timeLeft}վ</span></div>
                )}
            </div>

            <div
                style={{
                    position: "relative",
                    height: 34,
                    borderRadius: 999,
                    background: "#090d16",
                    border: "1px solid rgba(255,255,255,0.12)",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        width: `${progress}%`,
                        height: "100%",
                        background: "linear-gradient(90deg, #f59e0b, #facc15, #22c55e)",
                        transition: "width 110ms linear",
                    }}
                />
                <span
                    style={{
                        position: "absolute",
                        left: `calc(${Math.min(progress, 92)}% - 12px)`,
                        top: 4,
                        fontSize: 20,
                        transition: "left 110ms linear",
                    }}
                >
                    🚀
                </span>
                <span
                    style={{
                        position: "absolute",
                        right: 10,
                        top: 5,
                        fontSize: 18,
                        filter: "drop-shadow(0 0 8px rgba(250,204,21,0.8))",
                    }}
                >
                    ☀️
                </span>
            </div>
        </section>
    );
}