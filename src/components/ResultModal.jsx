export default function ResultModal({ cpm, wpm, accuracy, maxCombo, isNewRecord, onRetry, onNext }) {
    return (
        <div
            style={{
                marginTop: 16,
                padding: 18,
                borderRadius: 16,
                background: "linear-gradient(135deg, rgba(20,83,45,0.92), rgba(15,23,42,0.96))",
                border: "1px solid rgba(74,222,128,0.45)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 14,
                flexWrap: "wrap",
            }}
        >
            <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#fef08a" }}>
                    {isNewRecord ? "🏆 Նոր արևային ռեկորդ։" : "✨ Փուլն ավարտված է։"}
                </div>
                <div style={{ marginTop: 4, fontSize: 15, color: "#dcfce7" }}>
                    <strong>{cpm} CPM</strong> ({wpm} WPM) · Ճշգրտություն՝ <strong>{accuracy}%</strong> · Առավելագույն կոմբո՝ <strong>{maxCombo}x</strong>
                </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
                <button onClick={onRetry} style={{ padding: "9px 14px", borderRadius: 10, cursor: "pointer" }}>
                    Կրկնել նույնը
                </button>
                <button onClick={onNext} style={{ padding: "9px 14px", borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>
                    Հաջորդ տեքստ
                </button>
            </div>
        </div>
    );
}