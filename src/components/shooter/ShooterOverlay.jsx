import {
    DIFFICULTY_ORDER,
    WORDS_PER_WAVE,
    getDifficultyConfig,
} from "../../data/shooterConfig";
import {
    BombIcon,
    CrosshairIcon,
    CrownIcon,
    DiffCoreIcon,
    FreezeIcon,
    HeartIcon,
    KeyboardIcon,
    PauseIcon,
    PlayIcon,
    RestartIcon,
    SparkIcon,
    TrophyIcon,
    WaveIcon,
} from "./ShooterIcons";

function formatNumber(n) {
    return (Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export default function ShooterOverlay({
    started = false,
    paused = false,
    gameOver = false,
    lang = "hy",
    phoneticInput = true,
    difficulty = "medium",
    difficultyCfg,
    bestByDifficulty = null,
    wave = 1,
    score = 0,
    bestScore = 0,
    bestWave = 1,
    destroyedCount = 0,
    maxCombo = 0,
    isNewRecord = false,
    startBtnRef,
    onSelectDifficulty,
    onQuickSwitchDifficulty,
    onResume,
    onRestart,
}) {
    if (started && !paused && !gameOver) return null;

    const activeCfg = difficultyCfg || getDifficultyConfig(difficulty);

    if (!started && !gameOver) {
        return (
            <div className="shooter-overlay" role="dialog" aria-modal="true" aria-label="Արկադ ռեժիմ">
                <div className="shooter-modal is-wide">
                    <div className="shooter-modal-head">
                        <span className="shooter-eyebrow">HELIOS ARCADE</span>
                        <h2 className="shooter-title-row">
                            <span className="shooter-title-icon">
                                <CrosshairIcon size={20} />
                            </span>
                            <span>Արկադ ռեժիմ</span>
                        </h2>
                        <p className="shooter-modal-subtitle">
                            Ընտրիր մակարդակը, և խաղը միանգամից կսկսվի
                        </p>
                    </div>

                    <div className="shooter-diff-grid">
                        {DIFFICULTY_ORDER.map((id) => {
                            const cfg = getDifficultyConfig(id);
                            const isSelected = id === difficulty;
                            const best = bestByDifficulty?.[id]?.[lang]?.score || 0;

                            return (
                                <button
                                    key={id}
                                    ref={isSelected ? startBtnRef : null}
                                    type="button"
                                    className={`shooter-diff-card ${isSelected ? "is-last" : ""}`}
                                    style={{
                                        "--diff-color": cfg.color,
                                        "--diff-soft": cfg.softBg,
                                    }}
                                    onClick={() => onSelectDifficulty?.(id)}
                                >
                                    <span className="shooter-diff-card-title">
                                        <DiffCoreIcon size={13} color={cfg.color} />
                                        <span>{cfg.labelHy}</span>
                                    </span>

                                    <span className="shooter-diff-card-en">{cfg.label}</span>

                                    <span className="shooter-diff-card-desc">
                                        {cfg.lives} կյանք · {cfg.startEmp} EMP · ×{cfg.scoreMult}
                                    </span>

                                    <span className="shooter-diff-card-boss">
                                        <CrownIcon size={12} style={{ color: "#fbbf24" }} />
                                        <span>Բոսս՝ {cfg.bossEveryWaves}-րդ ալիք</span>
                                    </span>

                                    {!cfg.allowHeal && (
                                        <span className="shooter-diff-card-noheal">
                                            <HeartIcon size={11} crossed />
                                            <span>Առանց բուժման</span>
                                        </span>
                                    )}

                                    <div className="shooter-diff-card-footer">
                                        <span className="shooter-diff-card-best">
                                            <TrophyIcon size={12} style={{ color: "#fde68a" }} />
                                            <span>{formatNumber(best)}</span>
                                        </span>

                                        <span className="shooter-diff-card-play">
                                            <PlayIcon size={10} />
                                            <span>Խաղալ</span>
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    <div className="shooter-kb-box">
                        <span className="shooter-kb-icon">
                            <KeyboardIcon size={20} />
                        </span>
                        <div className="shooter-kb-text">
                            <strong>
                                {lang === "hy" ? "Ընտրված է ՀԱՅԵՐԵՆ" : "Ընտրված է ԱՆԳԼԵՐԵՆ"}
                            </strong>
                            <span>
                                {lang === "hy"
                                    ? "Համոզվիր, որ ստեղնաշարը հայերեն լեզվով է։"
                                    : "Համոզվիր, որ ստեղնաշարը անգլերեն լեզվով է։"}
                            </span>
                            {lang === "hy" && phoneticInput && (
                                <small>Կամ կարող ես տպել լատինատառ՝ ֆոնետիկ բուֆերով։</small>
                            )}
                        </div>
                    </div>

                    <div className="shooter-legend-row">
                        <span className="shooter-legend-pill tone-wave">
                            <WaveIcon size={13} />
                            <span>{WORDS_PER_WAVE} բառ/ալիք</span>
                        </span>
                        <span className="shooter-legend-pill tone-heal">
                            <HeartIcon size={13} />
                            <span>+1 կյանք</span>
                        </span>
                        <span className="shooter-legend-pill tone-emp">
                            <FreezeIcon size={13} />
                            <span>+1 EMP</span>
                        </span>
                        <span className="shooter-legend-pill tone-bomb">
                            <BombIcon size={13} />
                            <span>պայթյուն</span>
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    if (paused && !gameOver) {
        return (
            <div className="shooter-overlay" role="dialog" aria-modal="true" aria-label="Դադար">
                <div className="shooter-modal">
                    <div className="shooter-modal-head">
                        <span className="shooter-eyebrow">
                            {activeCfg.labelHy} · ԱԼԻՔ {wave}
                        </span>
                        <h2 className="shooter-title-row">
                            <span className="shooter-title-icon">
                                <PauseIcon size={18} />
                            </span>
                            <span>Դադար</span>
                        </h2>
                        <p className="shooter-modal-subtitle">
                            Սեղմիր Tab կամ կոճակը՝ շարունակելու համար
                        </p>
                    </div>

                    <div className="shooter-modal-actions">
                        <button type="button" className="shooter-primary-btn" onClick={onResume}>
                            <PlayIcon size={11} />
                            <span>Շարունակել</span>
                        </button>
                        <button type="button" className="shooter-secondary-btn" onClick={onRestart}>
                            <RestartIcon size={13} />
                            <span>Նորից սկսել</span>
                        </button>
                    </div>

                    <div className="shooter-diff-pills">
                        {DIFFICULTY_ORDER.map((id) => {
                            const cfg = getDifficultyConfig(id);
                            const active = id === difficulty;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    className={`shooter-diff-pill ${active ? "is-active" : ""}`}
                                    style={{ "--diff-color": cfg.color, "--diff-soft": cfg.softBg }}
                                    onClick={() => onQuickSwitchDifficulty?.(id)}
                                >
                                    <DiffCoreIcon size={10} color={cfg.color} />
                                    <span>{cfg.labelHy}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="shooter-overlay" role="dialog" aria-modal="true" aria-label="Խաղն ավարտվեց">
            <div className="shooter-modal">
                <div className="shooter-modal-head">
                    <span
                        className="shooter-eyebrow"
                        style={{ color: activeCfg.color }}
                    >
                        {activeCfg.labelHy} · {activeCfg.label}
                    </span>
                    <h2 className="shooter-title-row">
                        <span>Խաղն ավարտվեց</span>
                    </h2>
                    {isNewRecord && (
                        <span className="shooter-record-badge">
                            <SparkIcon size={13} />
                            <span>Նոր ռեկորդ</span>
                        </span>
                    )}
                </div>

                <div className="shooter-stats-grid">
                    <div className="shooter-stat-tile is-accent">
                        <span className="shooter-stat-label">Միավոր</span>
                        <strong className="shooter-stat-value">{formatNumber(score)}</strong>
                    </div>
                    <div className="shooter-stat-tile">
                        <span className="shooter-stat-label">Ռեկորդ</span>
                        <strong className="shooter-stat-value">{formatNumber(bestScore)}</strong>
                    </div>
                    <div className="shooter-stat-tile">
                        <span className="shooter-stat-label">Ալիք</span>
                        <strong className="shooter-stat-value">
                            {wave} <small>/ լավ. {bestWave}</small>
                        </strong>
                    </div>
                    <div className="shooter-stat-tile">
                        <span className="shooter-stat-label">Բառեր / Կոմբո</span>
                        <strong className="shooter-stat-value">
                            {destroyedCount} <small>· {maxCombo}×</small>
                        </strong>
                    </div>
                </div>

                <div className="shooter-modal-actions">
                    <button
                        ref={startBtnRef}
                        type="button"
                        className="shooter-primary-btn"
                        onClick={onRestart}
                    >
                        <RestartIcon size={14} />
                        <span>Կրկին խաղալ</span>
                    </button>
                </div>

                <div className="shooter-diff-pills">
                    {DIFFICULTY_ORDER.map((id) => {
                        const cfg = getDifficultyConfig(id);
                        const active = id === difficulty;
                        return (
                            <button
                                key={id}
                                type="button"
                                className={`shooter-diff-pill ${active ? "is-active" : ""}`}
                                style={{ "--diff-color": cfg.color, "--diff-soft": cfg.softBg }}
                                onClick={() => onQuickSwitchDifficulty?.(id)}
                            >
                                <DiffCoreIcon size={10} color={cfg.color} />
                                <span>{cfg.labelHy}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}