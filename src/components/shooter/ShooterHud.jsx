import { memo } from "react";

function HeartIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
    );
}

const ShooterHud = memo(function ShooterHud({
    lives,
    maxLives,
    wave,
    destroyedInWave,
    wordsPerWave,
    difficultyCfg,
    bestScore,
    empCharges,
    maxEmp,
    empProgress,
    empPerCombo,
    combo,
    multiplier,
    score,
    started,
    paused,
    gameOver,
    onEmpClick,
    onPauseClick,
}) {
    const chargePct = Math.min(100, Math.round((empProgress / empPerCombo) * 100));

    return (
        <div className="shooter-hud" onClick={(e) => e.stopPropagation()}>
            <div className="shooter-hud-group">
                <div
                    className={`shooter-lives-wrap ${maxLives > 3 ? "is-compact" : ""}`}
                >
                    {Array.from({ length: maxLives }, (_, idx) => (
                        <span
                            key={idx}
                            className={`shooter-life ${idx < lives ? `active ${lives === 1 ? "critical" : ""}` : "empty"
                                }`}
                        >
                            <HeartIcon />
                        </span>
                    ))}
                </div>

                <span
                    className="shooter-diff-badge"
                    style={{
                        color: difficultyCfg.color,
                        background: difficultyCfg.softBg,
                        borderColor: difficultyCfg.color,
                    }}
                >
                    {difficultyCfg.emoji} {difficultyCfg.label}
                </span>

                <span className="shooter-wave-badge">ԱԼԻՔ {wave}</span>
                {started && (
                    <span className="shooter-wave-progress mono">
                        {destroyedInWave}/{wordsPerWave}
                    </span>
                )}
                {bestScore > 0 && (
                    <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>
                        🏆 {bestScore.toLocaleString()}
                    </span>
                )}
            </div>

            <div className="shooter-hud-group">
                <button
                    type="button"
                    className={`shooter-emp-btn ${empCharges > 0 ? "ready" : ""}`}
                    disabled={empCharges <= 0 || !started || gameOver || paused}
                    onClick={onEmpClick}
                    title="EMP սառեցում (Enter կամ Space)"
                >
                    <span>❄️ EMP</span>
                    <span className="shooter-emp-cells">
                        {Array.from({ length: maxEmp }, (_, idx) => (
                            <span
                                key={idx}
                                className={`shooter-emp-cell ${idx < empCharges ? "filled" : ""}`}
                            />
                        ))}
                    </span>
                </button>
                <div
                    className="shooter-charge-track"
                    title={`Հաջորդ EMP՝ ${empProgress}/${empPerCombo}`}
                >
                    <div className="shooter-charge-fill" style={{ width: `${chargePct}%` }} />
                </div>
            </div>

            <div className="shooter-hud-group">
                {combo >= 2 && (
                    <span key={multiplier} className="shooter-combo-chip">
                        🔥 {combo}x{multiplier > 1 ? ` · ×${multiplier}` : ""}
                    </span>
                )}
                <span className="shooter-score">{score.toLocaleString()}</span>
                {started && !gameOver && (
                    <button
                        type="button"
                        className="shooter-icon-btn"
                        onClick={onPauseClick}
                        title="Դադար (Tab)"
                        aria-label="Դադար"
                    >
                        {paused ? "▶" : "⏸"}
                    </button>
                )}
            </div>
        </div>
    );
});

export default ShooterHud;