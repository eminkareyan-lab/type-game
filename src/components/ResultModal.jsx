export default function ResultModal({
    cpm,
    elapsedSec,
    accuracy,
    maxCombo,
    isNewRecord,
    onRetry,
    onNext,
}) {
    const formattedTime = `${elapsedSec.toFixed(1)} վ`;

    const stats = [
        {
            label: "Տառ / րոպե",
            sub: "CPM",
            value: cpm,
            color: "var(--accent)",
        },
        {
            label: "Ժամանակ",
            sub: "Ավարտելու տևողությունը",
            value: formattedTime,
            color: "var(--success)",
        },
        {
            label: "Ճշգրտություն",
            sub: "Ճիշտ տառեր",
            value: `${accuracy}%`,
            color: "var(--text-main)",
        },
        {
            label: "Անսխալ շարք",
            sub: "Ամենաերկար կոմբոն",
            value: `${maxCombo}x`,
            color: "var(--accent)",
        },
    ];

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
                    maxWidth: 440,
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
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, 1fr)",
                        gap: 10,
                    }}
                >
                    {stats.map((s) => (
                        <div
                            key={s.label}
                            className="glass-panel"
                            style={{
                                padding: "12px 10px",
                                display: "flex",
                                flexDirection: "column",
                                gap: 4,
                            }}
                        >
                            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-main)" }}>
                                {s.label}
                            </div>
                            <strong className="mono" style={{ fontSize: 22, color: s.color }}>
                                {s.value}
                            </strong>
                            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.sub}</div>
                        </div>
                    ))}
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