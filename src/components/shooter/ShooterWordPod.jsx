import { memo, useCallback } from "react";
import { KIND_META } from "../../data/shooterConfig";
import { BombIcon, CrownIcon, FreezeIcon, HeartIcon } from "./ShooterIcons";

const POD_BADGES = {
    heal: { label: "+1 ԿՅԱՆՔ", Icon: HeartIcon },
    emp: { label: "+1 EMP", Icon: FreezeIcon },
    bomb: { label: "ՊԱՅԹՅՈՒՆ", Icon: BombIcon },
    boss: { label: "ԲՈՍՍ", Icon: CrownIcon },
};

function IceCrystalWing({ side }) {
    return (
        <svg
            className={`shooter-ice-wing is-${side}`}
            width="20"
            height="36"
            viewBox="0 0 20 36"
            fill="none"
            aria-hidden="true"
        >
            <g transform={side === "right" ? "translate(20 0) scale(-1 1)" : undefined}>
                <polygon points="20,5 6,7 20,12" fill="rgba(240, 249, 255, 0.85)" />
                <polygon points="20,12 6,7 20,16" fill="rgba(56, 189, 248, 0.48)" />
                <polyline
                    points="20,5 6,7 20,16"
                    stroke="rgba(224, 242, 254, 0.9)"
                    strokeWidth="0.7"
                />

                <polygon points="20,11 1,17.5 20,18" fill="rgba(224, 242, 254, 0.92)" />
                <polygon points="20,18 1,17.5 20,25" fill="rgba(14, 165, 233, 0.54)" />
                <polyline
                    points="20,11 1,17.5 20,25"
                    stroke="rgba(255, 255, 255, 0.95)"
                    strokeWidth="0.85"
                />

                <polygon points="20,21 7,28 20,26" fill="rgba(186, 230, 253, 0.8)" />
                <polygon points="20,26 7,28 20,32" fill="rgba(2, 132, 199, 0.48)" />
                <polyline
                    points="20,21 7,28 20,32"
                    stroke="rgba(224, 242, 254, 0.85)"
                    strokeWidth="0.7"
                />

                <path
                    className="shooter-ice-glint"
                    d="M4.5 11.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"
                    fill="#ffffff"
                />
            </g>
        </svg>
    );
}

function IceIcicles() {
    return (
        <span className="shooter-ice-icicles" aria-hidden="true">
            <svg width="9" height="10" viewBox="0 0 9 10" fill="none">
                <polygon points="0,0 4.5,10 4.5,0" fill="rgba(224, 242, 254, 0.85)" />
                <polygon points="4.5,0 4.5,10 9,0" fill="rgba(56, 189, 248, 0.55)" />
            </svg>
            <svg width="11" height="13" viewBox="0 0 11 13" fill="none">
                <polygon points="0,0 5.5,13 5.5,0" fill="rgba(240, 249, 255, 0.9)" />
                <polygon points="5.5,0 5.5,13 11,0" fill="rgba(14, 165, 233, 0.58)" />
            </svg>
            <svg width="8" height="9" viewBox="0 0 8 9" fill="none">
                <polygon points="0,0 4,9 4,0" fill="rgba(224, 242, 254, 0.8)" />
                <polygon points="4,0 4,9 8,0" fill="rgba(56, 189, 248, 0.5)" />
            </svg>
        </span>
    );
}

const ShooterWordPod = memo(function ShooterWordPod({
    wordId,
    text,
    typedCount,
    kind,
    x,
    isLocked,
    isFrozen,
    onLock,
    registerSlot,
    registerCard,
}) {
    const setSlotEl = useCallback(
        (el) => registerSlot(wordId, el),
        [registerSlot, wordId]
    );

    const setCardEl = useCallback(
        (el) => registerCard(wordId, el),
        [registerCard, wordId]
    );

    const handleClick = useCallback(
        (e) => {
            e.stopPropagation();
            onLock(wordId);
        },
        [onLock, wordId]
    );

    const isSpecial = kind && kind !== "normal";
    const meta = isSpecial ? KIND_META[kind] : null;
    const badge = isSpecial ? POD_BADGES[kind] : null;
    const BadgeIcon = badge?.Icon || null;

    const typedPart = text.slice(0, typedCount);
    const nextLetter = text[typedCount] || "";
    const restPart = text.slice(typedCount + 1);

    const len = Math.max(1, text.length);
    const hpPct = Math.max(0, Math.round(((text.length - typedCount) / len) * 100));
    const typedPct = Math.min(100, Math.round((typedCount / len) * 100));

    return (
        <div
            ref={setSlotEl}
            className={[
                "shooter-word-slot",
                isSpecial ? `kind-${kind}` : "",
                isLocked ? "is-locked" : "",
            ]
                .filter(Boolean)
                .join(" ")}
            style={{ left: `${x}%` }}
        >
            <div
                ref={setCardEl}
                className={[
                    "shooter-word",
                    isSpecial ? `kind-${kind}` : "",
                    isLocked ? "is-locked" : "",
                    isFrozen ? "is-frozen" : "",
                ]
                    .filter(Boolean)
                    .join(" ")}
                style={meta?.color ? { "--pod-color": meta.color } : undefined}
                onClick={handleClick}
            >
                {isFrozen && (
                    <>
                        <span className="shooter-ice-sheen" aria-hidden="true" />
                        <IceCrystalWing side="left" />
                        <IceCrystalWing side="right" />
                        <IceIcicles />
                    </>
                )}

                {isLocked && (
                    <span className="shooter-reticle" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                    </span>
                )}

                {badge && BadgeIcon && (
                    <span className={`shooter-pod-tag ${kind}`}>
                        <BadgeIcon size={kind === "boss" ? 11 : 10} />
                        <span>{badge.label}</span>
                    </span>
                )}

                <span className="shooter-word-chars">
                    {typedPart && <span className="shooter-char-typed">{typedPart}</span>}
                    {nextLetter && (
                        <span className={isLocked ? "shooter-char-next" : "shooter-char-rest"}>
                            {nextLetter}
                        </span>
                    )}
                    {restPart && <span className="shooter-char-rest">{restPart}</span>}
                </span>

                {kind === "boss" ? (
                    <div className="shooter-boss-hp" aria-hidden="true">
                        <div className="shooter-boss-hp-fill" style={{ width: `${hpPct}%` }} />
                    </div>
                ) : (
                    typedCount > 0 && (
                        <div className="shooter-word-progress" aria-hidden="true">
                            <div
                                className="shooter-word-progress-fill"
                                style={{ width: `${typedPct}%` }}
                            />
                        </div>
                    )
                )}
            </div>
        </div>
    );
});

export default ShooterWordPod;