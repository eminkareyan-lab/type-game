import { useEffect, useRef } from "react";

export default function ShooterArena({
    words,
    lang,
    activeWordId,
    lives,
    score,
    wave,
    combo,
    empCharges,
    isFrozen,
    gameOver,
    hitSignal,
    shakeSignal,
    empSignal,
    onTriggerEmp,
    inputRef,
    onKeyDown,
    onChange,
    onRestart,
    onMissWord,
    onTickEnemies,
}) {
    const canvasRef = useRef(null);
    const particlesRef = useRef([]);
    const beamsRef = useRef([]);
    const shockwavesRef = useRef([]);
    const empWavesRef = useRef([]);
    const starsRef = useRef([]);
    const prevWordsRef = useRef([]);
    const shakeRef = useRef(0);
    const recoilRef = useRef(0);
    const shipAngleRef = useRef(-Math.PI / 2);

    useEffect(() => {
        if (starsRef.current.length === 0) {
            starsRef.current = Array.from({ length: 75 }, () => ({
                x: Math.random(),
                y: Math.random(),
                r: 0.6 + Math.random() * 1.7,
                speed: 0.08 + Math.random() * 0.26,
                alpha: 0.25 + Math.random() * 0.7,
            }));
        }
    }, []);

    useEffect(() => {
        const id = setInterval(() => {
            if (!gameOver) onTickEnemies();
        }, 32);
        return () => clearInterval(id);
    }, [gameOver, onTickEnemies]);

    useEffect(() => {
        const prev = prevWordsRef.current;
        const destroyed = prev.filter((p) => !words.some((w) => w.id === p.id) && p.y < 86);

        destroyed.forEach((d) => {
            const px = d.x / 100;
            const py = d.y / 100;
            shockwavesRef.current.push({ x: px, y: py, radius: 6, maxRadius: 68, alpha: 0.95 });

            for (let i = 0; i < 24; i++) {
                const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.35;
                const speed = 1.6 + Math.random() * 4.8;
                particlesRef.current.push({
                    x: px,
                    y: py,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    decay: 0.024 + Math.random() * 0.022,
                    color: i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#fb923c" : "#34d399",
                    size: 2 + Math.random() * 3,
                });
            }
        });

        prevWordsRef.current = words;
    }, [words]);

    useEffect(() => {
        if (!hitSignal || gameOver) return;
        const targetWord =
            words.find((w) => w.id === hitSignal.wordId) || words.find((w) => w.id === activeWordId);
        if (!targetWord) return;

        recoilRef.current = 9;
        beamsRef.current.push({
            x: targetWord.x / 100,
            y: targetWord.y / 100,
            life: 1,
            color: hitSignal.destroyed ? "#34d399" : "#fde047",
            width: hitSignal.destroyed ? 4.2 : 2.3,
        });

        for (let i = 0; i < 8; i++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 1 + Math.random() * 2.6;
            particlesRef.current.push({
                x: targetWord.x / 100,
                y: targetWord.y / 100,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                life: 0.9,
                decay: 0.045,
                color: "#fef08a",
                size: 1.8 + Math.random() * 1.6,
            });
        }
    }, [hitSignal, activeWordId, words, gameOver]);

    useEffect(() => {
        if (!shakeSignal) return;
        shakeRef.current = 12;
    }, [shakeSignal]);

    useEffect(() => {
        if (!empSignal) return;
        empWavesRef.current.push({ radius: 14, alpha: 0.95 });
    }, [empSignal]);

    useEffect(() => {
        words.forEach((w) => {
            if (w.y >= 88) onMissWord(w.id);
        });
    }, [words, onMissWord]);

    useEffect(() => {
        let rafId;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");

        const render = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            const w = Math.max(1, Math.floor(rect.width * dpr));
            const h = Math.max(1, Math.floor(rect.height * dpr));
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
            }

            ctx.save();
            ctx.scale(dpr, dpr);
            const cw = rect.width;
            const ch = rect.height;

            if (shakeRef.current > 0.2) {
                const dx = (Math.random() - 0.5) * shakeRef.current;
                const dy = (Math.random() - 0.5) * shakeRef.current;
                ctx.translate(dx, dy);
                shakeRef.current *= 0.84;
            } else {
                shakeRef.current = 0;
            }

            const bg = ctx.createRadialGradient(cw * 0.5, ch, 20, cw * 0.5, ch * 0.45, ch);
            bg.addColorStop(0, isFrozen ? "rgba(56, 189, 248, 0.22)" : "rgba(251, 191, 36, 0.14)");
            bg.addColorStop(0.45, "rgba(15, 23, 42, 0.65)");
            bg.addColorStop(1, "rgba(4, 7, 15, 0.96)");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, cw, ch);

            for (const s of starsRef.current) {
                const factor = gameOver ? 0.25 : isFrozen ? 0.2 : 1;
                s.y += (s.speed * factor) / 120;
                if (s.y > 1) {
                    s.y = 0;
                    s.x = Math.random();
                }
                ctx.globalAlpha = s.alpha;
                ctx.fillStyle = isFrozen ? "#bae6fd" : "#e2e8f0";
                ctx.beginPath();
                ctx.arc(s.x * cw, s.y * ch, s.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            const shipX = cw * 0.5;
            const shipY = ch - 34;
            const locked = words.find((item) => item.id === activeWordId);
            const aimX = locked ? (locked.x / 100) * cw : shipX;
            const aimY = locked ? (locked.y / 100) * ch : 0;
            const desiredAngle = Math.atan2(aimY - shipY, aimX - shipX);
            shipAngleRef.current += (desiredAngle - shipAngleRef.current) * 0.22;

            empWavesRef.current = empWavesRef.current.filter((ew) => ew.alpha > 0.02);
            for (const ew of empWavesRef.current) {
                ctx.save();
                ctx.globalAlpha = ew.alpha;
                ctx.strokeStyle = "#38bdf8";
                ctx.lineWidth = 4;
                ctx.shadowColor = "#7dd3fc";
                ctx.shadowBlur = 22;
                ctx.beginPath();
                ctx.arc(shipX, shipY, ew.radius, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                ew.radius += Math.max(8, (Math.max(cw, ch) - ew.radius) * 0.09);
                ew.alpha *= 0.94;
            }

            beamsRef.current = beamsRef.current.filter((b) => b.life > 0.04);
            for (const b of beamsRef.current) {
                const tx = b.x * cw;
                const ty = b.y * ch;
                ctx.save();
                ctx.globalAlpha = b.life;
                ctx.strokeStyle = b.color;
                ctx.lineWidth = b.width * b.life + 0.8;
                ctx.shadowColor = b.color;
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.moveTo(shipX, shipY - 10);
                ctx.lineTo(tx, ty);
                ctx.stroke();
                ctx.restore();
                b.life *= 0.78;
            }

            shockwavesRef.current = shockwavesRef.current.filter((sw) => sw.alpha > 0.03);
            for (const sw of shockwavesRef.current) {
                ctx.save();
                ctx.globalAlpha = sw.alpha;
                ctx.strokeStyle = "#fde047";
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.arc(sw.x * cw, sw.y * ch, sw.radius, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                sw.radius += (sw.maxRadius - sw.radius) * 0.16;
                sw.alpha *= 0.87;
            }

            particlesRef.current = particlesRef.current.filter((p) => p.life > 0.03);
            for (const p of particlesRef.current) {
                p.x += (p.vx * 1.4) / cw;
                p.y += (p.vy * 1.4) / ch;
                p.life -= p.decay;
                ctx.save();
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(p.x * cw, p.y * ch, p.size * p.life, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            recoilRef.current *= 0.82;
            const flameLen = 12 + Math.sin(performance.now() * 0.03) * 5;
            ctx.save();
            ctx.translate(shipX, shipY + recoilRef.current * 0.4);
            ctx.rotate(shipAngleRef.current + Math.PI / 2);

            const grad = ctx.createLinearGradient(0, 12, 0, 12 + flameLen);
            grad.addColorStop(0, isFrozen ? "#7dd3fc" : "#fef08a");
            grad.addColorStop(0.5, isFrozen ? "#0284c7" : "#f97316");
            grad.addColorStop(1, "transparent");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-6, 12);
            ctx.lineTo(0, 12 + flameLen);
            ctx.lineTo(6, 12);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#f8fafc";
            ctx.shadowColor = isFrozen ? "#38bdf8" : "#fbbf24";
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(0, -18);
            ctx.lineTo(14, 13);
            ctx.lineTo(0, 7);
            ctx.lineTo(-14, 13);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = isFrozen ? "#38bdf8" : "#f59e0b";
            ctx.beginPath();
            ctx.arc(0, -2, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.restore();
            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(rafId);
    }, [words, activeWordId, gameOver, isFrozen]);

    const comboToNextEmp = 15 - (combo % 15);

    return (
        <div
            className="glass-panel"
            style={{
                position: "relative",
                flex: 1,
                minHeight: 0,
                overflow: "hidden",
                borderColor: isFrozen ? "rgba(56, 189, 248, 0.55)" : "rgba(251, 191, 36, 0.32)",
            }}
            onClick={() => inputRef.current?.focus()}
        >
            <canvas
                ref={canvasRef}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
            />

            <div
                className="mono"
                style={{
                    position: "absolute",
                    top: 10,
                    left: 14,
                    right: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                    fontSize: 12.5,
                    zIndex: 4,
                }}
            >
                <div style={{ display: "flex", gap: 14, pointerEvents: "none" }}>
                    <span>WAVE <strong style={{ color: "#fde047" }}>{wave}</strong></span>
                    <span>SCORE <strong style={{ color: "#34d399" }}>{score}</strong></span>
                    <span>COMBO <strong style={{ color: "#fbbf24" }}>{combo}x</strong></span>
                    <span>SHIELDS <strong style={{ color: "#fb7185" }}>{"♥".repeat(Math.max(0, lives)) || "0"}</strong></span>
                </div>

                <button
                    type="button"
                    className={`helios-btn ${empCharges > 0 ? "active" : ""}`}
                    disabled={empCharges <= 0 || gameOver}
                    onClick={(e) => {
                        e.stopPropagation();
                        onTriggerEmp();
                    }}
                    style={{
                        opacity: empCharges > 0 ? 1 : 0.65,
                        background: empCharges > 0 ? "linear-gradient(135deg, #38bdf8, #fde047)" : undefined,
                    }}
                >
                    ⚡ EMP ({empCharges}/3){isFrozen ? " · FROZEN" : ` · +1 in ${comboToNextEmp}`}
                </button>
            </div>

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
                            transform: `translate(-50%, -50%) scale(${isLocked ? 1.07 : 1})`,
                            padding: "5px 11px",
                            borderRadius: 10,
                            fontSize: 15,
                            fontWeight: 700,
                            background: isLocked ? "rgba(251, 191, 36, 0.22)" : "rgba(9, 13, 24, 0.84)",
                            border: isFrozen
                                ? "1.5px solid #38bdf8"
                                : isLocked
                                    ? "1.5px solid #fde047"
                                    : "1px solid rgba(255,255,255,0.16)",
                            boxShadow: isLocked ? "0 0 20px rgba(251, 191, 36, 0.55)" : "0 6px 16px rgba(0,0,0,0.4)",
                            zIndex: isLocked ? 5 : 3,
                            whiteSpace: "nowrap",
                            transition: "transform 110ms ease",
                        }}
                    >
                        {isLocked && <span style={{ marginRight: 6, color: "#fde047" }}>⌖</span>}
                        <span style={{ color: "#34d399" }}>{donePart}</span>
                        <span style={{ color: "#f8fafc" }}>{restPart}</span>
                    </div>
                );
            })}

            <input
                ref={inputRef}
                autoFocus
                onKeyDown={onKeyDown}
                onChange={onChange}
                aria-label="Shooter typing input"
                style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
            />

            {gameOver && (
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(2, 6, 23, 0.82)",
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