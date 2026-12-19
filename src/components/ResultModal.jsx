export default function ResultModal({ cpm, wpm, accuracy, maxCombo, isNewRecord, onRetry, onNext }) {
    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(2, 6, 23, 0.72)",
                backdropFilter: "blur(6px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
                zIndex: 50,
            }}
        >
            <div
                className="glass-panel"
                style={{
                    width: "100%",
                    maxWidth: 460,
                    padding: 22,
                    borderColor: "rgba(52, 211, 153, 0.5)",
                }}
            >
                <div style={{ fontSize: 20, fontWeight: 700, color: "#fde047" }}>
                    {isNewRecord ? "🏆 Նոր արևային ռեկորդ։" : "✨ Փուլն ավարտված է։"}
                </div>
                <div className="mono" style={{ marginTop: 10, fontSize: 14, color: "#dcfce7", lineHeight: 1.7 }}>
                    <div>CPM: <strong>{cpm}</strong> ({wpm} WPM)</div>
                    <div>Ճշգրտություն: <strong>{accuracy}%</strong></div>
                    <div>Առավելագույն կոմբո: <strong>{maxCombo}x</strong></div>
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 18, justifyContent: "flex-end" }}>
                    <button className="helios-btn" onClick={onRetry}>
                        Կրկնել նույնը
                    </button>
                    <button className="helios-btn active" onClick={onNext}>
                        Հաջորդ տեքստ
                    </button>
                </div>
            </div>
        </div>
    );
}