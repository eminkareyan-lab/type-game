export default function ResultModal({
    cpm,
    wpm,
    accuracy,
    maxCombo,
    isNewRecord,
    onRetry,
    onNext,
}) {
    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0, 0, 0, 0.72)",
                backdropFilter: "blur(6px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 30,
                padding: 16,
            }}
        >
            <div
                className="glass-panel"
                style={{
                    width: "100%",
                    maxWidth: 420,
                    padding: 24,
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    textAlign: "center",
                }}
            >
                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>
                    {isNewRecord ? "🏆 Նոր ռեկորդ" : "✨ Փուլն ավարտվեց"}
                </div>

                <div
                    className="mono"
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, 1fr)",
                        gap: 10,
                        fontSize: 14,
                    }}
                >
                    <div className="glass-panel" style={{ padding: 10 }}>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>CPM</div>
                        <strong style={{ fontSize: 20, color: "var(--accent)" }}>{cpm}</strong>
                    </div>
                    <div className="glass-panel" style={{ padding: 10 }}>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>WPM</div>
                        <strong style={{ fontSize: 20, color: "var(--success)" }}>{wpm}</strong>
                    </div>
                    <div className="glass-panel" style={{ padding: 10 }}>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>ՃՇԳՐՏՈՒԹՅՈՒՆ</div>
                        <strong style={{ fontSize: 20 }}>{accuracy}%</strong>
                    </div>
                    <div className="glass-panel" style={{ padding: 10 }}>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>MAX COMBO</div>
                        <strong style={{ fontSize: 20, color: "var(--accent)" }}>{maxCombo}x</strong>
                    </div>
                </div>

                <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                    <button className="helios-btn" onClick={onRetry}>
                        Կրկնել
                    </button>
                    <button className="helios-btn active" onClick={onNext}>
                        Հաջորդը →
                    </button>
                </div>
            </div>
        </div>
    );
}