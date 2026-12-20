import { memo, useCallback } from "react";
import { KIND_META } from "../../data/shooterConfig";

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

    const meta = KIND_META[kind];
    const typedPart = text.slice(0, typedCount);
    const nextLetter = text[typedCount] || "";
    const restPart = text.slice(typedCount + 1);
    const hpPct = Math.max(0, Math.round(((text.length - typedCount) / text.length) * 100));

    return (
        <div
            ref={setSlotEl}
            className={`shooter-word-slot ${isLocked ? "is-locked" : ""}`}
            style={{ left: `${x}%` }}
        >
            <div
                ref={setCardEl}
                className={[
                    "shooter-word",
                    kind !== "normal" ? `kind-${kind}` : "",
                    isLocked ? "is-locked" : "",
                    isFrozen ? "is-frozen" : "",
                ].join(" ")}
                onClick={handleClick}
            >
                {isLocked && (
                    <span className="shooter-reticle">
                        <i />
                        <i />
                        <i />
                        <i />
                    </span>
                )}

                {meta && <span className={`shooter-pod-tag ${kind}`}>{meta.badge}</span>}

                <span className="shooter-word-chars">
                    {typedPart && <span className="shooter-char-typed">{typedPart}</span>}
                    {nextLetter && (
                        <span className={isLocked ? "shooter-char-next" : "shooter-char-rest"}>
                            {nextLetter}
                        </span>
                    )}
                    {restPart && <span className="shooter-char-rest">{restPart}</span>}
                </span>

                {kind === "boss" && (
                    <div className="shooter-boss-hp">
                        <div className="shooter-boss-hp-fill" style={{ width: `${hpPct}%` }} />
                    </div>
                )}
            </div>
        </div>
    );
});

export default ShooterWordPod;