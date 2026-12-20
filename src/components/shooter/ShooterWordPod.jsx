import { memo, useCallback } from "react";
import { KIND_META } from "../../data/shooterConfig";
import { BombIcon, CrownIcon, FreezeIcon, HeartIcon } from "./ShooterIcons";

const POD_BADGES = {
    heal: { label: "+1 ԿՅԱՆՔ", Icon: HeartIcon },
    emp: { label: "+1 EMP", Icon: FreezeIcon },
    bomb: { label: "ՊԱՅԹՅՈՒՆ", Icon: BombIcon },
    boss: { label: "ԲՈՍՍ", Icon: CrownIcon },
};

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