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
    return (
        <div className="glass-panel" style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            <div
                className="mono"
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                    fontSize: 13,
                }}
            >
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                    <span>CPM <strong style={{ color: "var(--accent)" }}>{cpm}</strong></span>
                    <span>WPM <strong style={{ color: "var(--success)" }}>{wpm}</strong></span>
                    <span>ACC <strong style={{ color: "var(--text-main)" }}>{accuracy}%</strong></span>
                    <span>COMBO <strong style={{ color: "var(--accent)" }}>{combo}x</strong></span>
                    {mode !== "text" && (
                        <span>TIME <strong style={{ color: "var(--danger)" }}>{timeLeft}s</strong></span>
                    )}
                </div>
                <span style={{ color: "var(--text-muted)" }}>
                    BEST ({lang.toUpperCase()}) <strong style={{ color: "var(--text-main)" }}>{bestCpm}</strong>
                </span>
            </div>

            <div
                style={{
                    height: 7,
                    borderRadius: 999,
                    background: "var(--bg-input)",
                    overflow: "hidden",
                    border: "1px solid var(--border-subtle)",
                }}
            >
                <div
                    style={{
                        width: `${progress}%`,
                        height: "100%",
                        background: "var(--accent)",
                        transition: "width 140ms ease",
                    }}
                />
            </div>
        </div>
    );
}