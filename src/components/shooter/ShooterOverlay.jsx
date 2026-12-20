import { memo } from "react";
import {
    DIFFICULTIES,
    DIFFICULTY_ORDER,
    WORDS_PER_WAVE,
} from "../../data/shooterConfig";

const ShooterOverlay = memo(function ShooterOverlay({
    started,
    paused,
    gameOver,
    lang,
    phoneticInput,
    difficulty,
    difficultyCfg,
    bestByDifficulty,
    wave,
    score,
    bestScore,
    bestWave,
    destroyedCount,
    maxCombo,
    isNewRecord,
    startBtnRef,
    onSelectDifficulty,
    onQuickSwitchDifficulty,
    onResume,
    onRestart,
}) {
    if (!started && !gameOver) {
        return (
            <div className="shooter-overlay" onClick={(e) => e.stopPropagation()}>
                <div className="shooter-modal is-wide">
                    <div>
                        <div
                            style={{
                                fontSize: 11,
                                fontWeight: 800,
                                letterSpacing: "0.2em",
                                color: "var(--accent)",
                                marginBottom: 4,
                            }}
                        >
                            HELIOS ARCADE
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 900, color: "#ffffff" }}>
                            🔫 Կրակոց ռեժիմ
                        </div>
                        <div className="shooter-modal-subtitle">
                            Ընտրիր մակարդակը և խաղը միանգամից կսկսվի
                        </div>
                    </div>

                    <div
                        className="shooter-diff-grid"
                        role="group"
                        aria-label="Ընտրիր մակարդակը և սկսիր"
                    >
                        {DIFFICULTY_ORDER.map((id) => {
                            const cfg = DIFFICULTIES[id];
                            const isLast = id === difficulty;
                            const bestEntry = bestByDifficulty?.[id]?.[lang] || { score: 0, wave: 1 };
                            return (
                                <button
                                    key={id}
                                    ref={isLast ? startBtnRef : undefined}
                                    type="button"
                                    className={`shooter-diff-card ${isLast ? "is-last" : ""}`}
                                    style={{
                                        "--diff-color": cfg.color,
                                        "--diff-soft": cfg.softBg,
                                    }}
                                    onClick={() => onSelectDifficulty?.(id)}
                                >
                                    <span className="shooter-diff-card-title">
                                        <span>{cfg.emoji}</span>
                                        <span>{cfg.labelHy}</span>
                                    </span>
                                    <span className="shooter-diff-card-en">{cfg.label}</span>
                                    <span className="shooter-diff-card-desc">{cfg.summary}</span>
                                    <span className="shooter-diff-card-desc">
                                        👑 Բոսս՝ {cfg.bossEveryWaves}-րդ ալիք
                                    </span>
                                    <span className="shooter-diff-card-best">
                                        {bestEntry.score > 0 ? `🏆 ${bestEntry.score.toLocaleString()}` : "🏆 —"}
                                    </span>
                                    <span className="shooter-diff-card-play">▶ Խաղալ</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className={`shooter-kb-notice ${lang === "en" ? "is-en" : "is-hy"}`}>
                        <span className="shooter-kb-notice-icon">⌨️</span>
                        <div>
                            <div className="shooter-kb-notice-title">
                                {lang === "hy" ? "Ընտրված է ՀԱՅԵՐԵՆ" : "Ընտրված է ENGLISH"}
                            </div>
                            <div className="shooter-kb-notice-text">
                                {lang === "hy"
                                    ? "Համոզվիր, որ ստեղնաշարը հայերեն լեզվով է։"
                                    : "Համոզվիր, որ ստեղնաշարը անգլերեն (English) լեզվով է։"}
                            </div>
                            <div className="shooter-kb-notice-sub">
                                {lang === "hy" && phoneticInput
                                    ? "Կամ կարող ես տպել լատինատառ՝ ֆոնետիկ բուֆերով։"
                                    : "Լեզուն փոխելու համար՝ Alt + Shift կամ Win + Space"}
                            </div>
                        </div>
                    </div>

                    <div className="shooter-legend">
                        <span className="shooter-legend-chip">🌊 {WORDS_PER_WAVE} բառ/ալիք</span>
                        <span className="shooter-legend-chip">💚 +1 կյանք</span>
                        <span className="shooter-legend-chip">❄️ +1 EMP</span>
                        <span className="shooter-legend-chip">💣 պայթյուն</span>
                    </div>
                </div>
            </div>
        );
    }

    if (paused && started && !gameOver) {
        return (
            <div className="shooter-overlay" onClick={(e) => e.stopPropagation()}>
                <div className="shooter-modal">
                    <div style={{ fontSize: 24, fontWeight: 900, color: "var(--accent)" }}>
                        ⏸ ԴԱԴԱՐ
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                        {difficultyCfg.emoji} {difficultyCfg.labelHy} • Ալիք {wave} • Միավոր՝{" "}
                        {score.toLocaleString()} • Ստեղնաշար՝ {lang === "hy" ? "ՀԱՅ" : "ENG"}
                    </div>
                    <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                        <button type="button" className="helios-btn active" onClick={onResume}>
                            Շարունակել
                        </button>
                        <button type="button" className="helios-btn" onClick={onRestart}>
                            Սկսել նորից
                        </button>
                    </div>
                    <div className="shooter-diff-pills">
                        {DIFFICULTY_ORDER.map((id) => {
                            const cfg = DIFFICULTIES[id];
                            const isCurrent = id === difficulty;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    className="shooter-diff-pill"
                                    style={
                                        isCurrent
                                            ? {
                                                borderColor: cfg.color,
                                                background: cfg.softBg,
                                                color: cfg.color,
                                            }
                                            : undefined
                                    }
                                    onClick={() => onQuickSwitchDifficulty?.(id)}
                                >
                                    {cfg.emoji} {cfg.labelHy}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    if (gameOver) {
        return (
            <div className="shooter-overlay" onClick={(e) => e.stopPropagation()}>
                <div className="shooter-modal">
                    <div
                        style={{
                            fontSize: 24,
                            fontWeight: 900,
                            color: isNewRecord ? "#fde68a" : "#fda4af",
                        }}
                    >
                        {isNewRecord ? "🏆 ՆՈՐ ՌԵԿՈՐԴ!" : "💥 ՎԱՀԱՆԸ ՔԱՆԴՎԵՑ"}
                    </div>

                    <div>
                        <span
                            className="shooter-diff-badge"
                            style={{
                                color: difficultyCfg.color,
                                background: difficultyCfg.softBg,
                                borderColor: difficultyCfg.color,
                            }}
                        >
                            {difficultyCfg.emoji} {difficultyCfg.labelHy} · {difficultyCfg.label}
                        </span>
                    </div>

                    <div className="shooter-stat-grid">
                        <div className="shooter-stat-card">
                            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Միավոր</span>
                            <strong className="mono" style={{ fontSize: 22, color: "var(--accent)" }}>
                                {score.toLocaleString()}
                            </strong>
                            <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                                Լավագույն՝ {bestScore.toLocaleString()}
                            </span>
                        </div>

                        <div className="shooter-stat-card">
                            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Ալիք</span>
                            <strong className="mono" style={{ fontSize: 22, color: "#38bdf8" }}>
                                {wave}
                            </strong>
                            <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                                Լավագույն՝ {bestWave}
                            </span>
                        </div>

                        <div className="shooter-stat-card">
                            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Ոչնչացված</span>
                            <strong className="mono" style={{ fontSize: 22, color: "#34d399" }}>
                                {destroyedCount}
                            </strong>
                            <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>բառեր</span>
                        </div>

                        <div className="shooter-stat-card">
                            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Անսխալ շարք</span>
                            <strong className="mono" style={{ fontSize: 22, color: "#fde68a" }}>
                                {maxCombo}x
                            </strong>
                            <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                                առավելագույն կոմբո
                            </span>
                        </div>
                    </div>

                    <div className="shooter-diff-pills">
                        {DIFFICULTY_ORDER.map((id) => {
                            const cfg = DIFFICULTIES[id];
                            const isCurrent = id === difficulty;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    className="shooter-diff-pill"
                                    style={
                                        isCurrent
                                            ? {
                                                borderColor: cfg.color,
                                                background: cfg.softBg,
                                                color: cfg.color,
                                            }
                                            : undefined
                                    }
                                    onClick={() => onQuickSwitchDifficulty?.(id)}
                                >
                                    {cfg.emoji} {cfg.labelHy}
                                </button>
                            );
                        })}
                    </div>

                    <button type="button" className="shooter-start-btn" onClick={onRestart}>
                        ↻ Խաղալ նորից
                    </button>
                </div>
            </div>
        );
    }

    return null;
});

export default ShooterOverlay;