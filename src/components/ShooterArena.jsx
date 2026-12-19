import { useEffect, useRef, useState } from "react";

export default function ShooterArena({
    words,
    lang,
    activeWordId,
    lives,
    score,
    wave,
    gameOver,
    inputRef,
    onKeyDown,
    onChange,
    onRestart,
    onMissWord,
    onTickEnemies,
}) {
    const [beams, setBeams] = useState([]);
    const [explosions, setExplosions] = useState([]);
    const prevWordsRef = useRef([]);

    useEffect(() => {
        const id = setInterval(() => {
            if (!gameOver) onTickEnemies();
        }, 55);
        return () => clearInterval(id);
    }, [gameOver, onTickEnemies]);

    useEffect(() => {
        const prev = prevWordsRef.current;
        const destroyed = prev.filter((p) => !words.some((w) => w.id === p.id) && p.y < 86);
        if (destroyed.length > 0) {
            const nowId = Date.now();
            setExplosions((e) => [
                ...e,
                ...destroyed.map((d, i) => ({ id: `${nowId}-${d.id}-${i}`, x: d.x, y: d.y })),
            ]);
            setTimeout(() => {
                setExplosions((e) => e.filter((item) => !item.id.startsWith(String(nowId))));
            }, 360);
        }
        prevWordsRef.current = words;
    }, [words]);

    useEffect(() => {
        const locked = words.find((w) => w.id === activeWordId);
        if (!locked || gameOver) return;
        const beamId = `${Date.now()}-${Math.random()}`;
        setBeams((b) => [...b.slice(-5), { id: beamId, x: locked.x, y: locked.y }]);
        const t = setTimeout(() => {
            setBeams((b) => b.filter((item) => item.id !== beamId));
        }, 110);
        return () => clearTimeout(t);
    }, [words, activeWordId, gameOver]);

    useEffect(() => {
        words.forEach((w) => {
            if (w.y >= 88) onMissWord(w.id);
        });
    }, [words, onMissWord]);

    return (
        <div
            className="glass-panel"
            style={{
                position: "relative",
                flex: 1,
                minHeight: 0,
                overflow: "hidden",
                background:
                    "radial-gradient(circle at 50% 100%, rgba(251,191,36,0.14), rgba(5,8,18,0.96) 62%)",
                borderColor: "rgba(251,191,36,0.28)",
            }}
            onClick={() => inputRef.current?.focus()}
        >
            <div
                className="mono"
                style={{
                    position: "absolute",
                    top: 10,
                    left: 14,
                    right: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12.5,
                    zIndex: 4,
                    pointerEvents: "none",
                }}
            >
                <span>WAVE <strong style={{ color: "#fde047" }}>{wave}</strong></span>
                <span>SCORE <strong style={{ color: "#34d399" }}>{score}</strong></span>
                <span>SHIELDS <strong style={{ color: "#fb7185" }}>{"♥".repeat(Math.max(0, lives)) || "0"}</strong></span>
            </div>

            <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2 }}
            >
                {beams.map((b) => (
                    <line
                        key={b.id}
                        x1="50"
                        y1="91"
                        x2={b.x}
                        y2={b.y}
                        stroke="#fde047"
                        strokeWidth="0.65"
                        opacity="0.88"
                    />
                ))}
            </svg>

            {explosions.map((ex) => (
                <div
                    key={ex.id}
                    style={{
                        position: "absolute",
                        left: `${ex.x}%`,
                        top: `${ex.y}%`,
                        transform: "translate(-50%, -50%)",
                        fontSize: 26,
                        pointerEvents: "none",
                        zIndex: 5,
                        filter: "drop-shadow(0 0 12px rgba(251,146,60,0.95))",
                    }}
                >
                    💥
                </div>
            ))}

            {words.map((w) => {
                const isLocked = w.id === activeWordId;
                const donePart = w.text.slice(0, w.typedCount);
                const restPart = w.text.slice(w.typedCount);
                return (
                    <div
                        key={w.id}
                        className="mono"
                        style={{
                            position: "absolute",
                            left: `${w.x}%`,
                            top: `${w.y}%`,
                            transform: "translate(-50%, -50%)",
                            padding: "5px 10px",
                            borderRadius: 10,
                            fontSize: 15,
                            fontWeight: 700,
                            background: isLocked ? "rgba(251,191,36,0.2)" : "rgba(15,23,42,0.86)",
                            border: isLocked ? "1.5px solid #fde047" : "1px solid rgba(255,255,255,0.14)",
                            boxShadow: isLocked ? "0 0 18px rgba(251,191,36,0.45)" : "none",
                            zIndex: 3,
                            whiteSpace: "nowrap",
                        }}
                    >
                        <span style={{ color: "#34d399" }}>{donePart}</span>
                        <span style={{ color: "#f8fafc" }}>{restPart}</span>
                    </div>
                );
            })}

            <div
                style={{
                    position: "absolute",
                    left: "50%",
                    bottom: 10,
                    transform: "translateX(-50%)",
                    fontSize: 28,
                    filter: "drop-shadow(0 0 14px rgba(251,191,36,0.75))",
                    zIndex: 4,
                }}
            >
                🛸
            </div>

            <input
                ref={inputRef}
                autoFocus
                onKeyDown={onKeyDown}
                onChange={onChange}
                aria-label="Shooter typing input"
                style={{
                    position: "absolute",
                    opacity: 0,
                    pointerEvents: "none",
                }}
            />

            {gameOver && (
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(2, 6, 23, 0.78)",
                        backdropFilter: "blur(6px)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 12,
                        zIndex: 10,
                    }}
                >
                    <div style={{ fontSize: 24, fontWeight: 700, color: "#fde047" }}>
                        Վահանները սպառվեցին ({lang.toUpperCase()})
                    </div>
                    <div className="mono" style={{ fontSize: 15, color: "#e2e8f0" }}>
                        Score: <strong>{score}</strong> · Wave: <strong>{wave}</strong>
                    </div>
                    <button className="helios-btn active" onClick={onRestart}>
                        Նոր կրակոց
                    </button>
                </div>
            )}
        </div>
    );
}