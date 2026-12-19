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
    const bulletsRef = useRef([]);
    const particlesRef = useRef([]);
    const ringsRef = useRef([]);
    const dropsRef = useRef([]);
    const starsRef = useRef([]);
    const prevWordsRef = useRef([]);
    const prevEmpRef = useRef(empCharges);
    const shakeRef = useRef(0);
    const shipXRef = useRef(0.5);
    const recoilRef = useRef(0);

    // Պահում ենք վերջին props-երը rAF-ի համար (որպեսզի կադրը ավելորդ չվերագործարկվի)
    const stateRef = useRef({ words, activeWordId, gameOver, isFrozen });
    useEffect(() => {
        stateRef.current = { words, activeWordId, gameOver, isFrozen };
    }, [words, activeWordId, gameOver, isFrozen]);

    useEffect(() => {
        if (starsRef.current.length === 0) {
            starsRef.current = Array.from({ length: 85 }, () => ({
                x: Math.random(),
                y: Math.random(),
                r: 0.6 + Math.random() * 1.6,
                speed: 0.1 + Math.random() * 0.3,
                alpha: 0.25 + Math.random() * 0.7,
            }));
        }
    }, []);

    useEffect(() => {
        const id = setInterval(() => {
            if (!stateRef.current.gameOver) onTickEnemies();
        }, 35);
        return () => clearInterval(id);
    }, [onTickEnemies]);

    useEffect(() => {
        if (empCharges > prevEmpRef.current) {
            dropsRef.current.push({
                x: 0.2 + Math.random() * 0.6,
                y: 0.16,
                vy: 0.0022,
            });
        }
        prevEmpRef.current = empCharges;
    }, [empCharges]);

    useEffect(() => {
        const prev = prevWordsRef.current;
        const destroyed = prev.filter((p) => !words.some((w) => w.id === p.id) && p.y < 86);

        destroyed.forEach((d) => {
            const px = d.x / 100;
            const py = d.y / 100;
            ringsRef.current.push({ x: px, y: py, r: 8, maxR: 72, alpha: 1 });

            for (let i = 0; i < 20; i++) {
                const a = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.3;
                const sp = 1.4 + Math.random() * 4.2;
                particlesRef.current.push({
                    x: px,
                    y: py,
                    vx: Math.cos(a) * sp,
                    vy: Math.sin(a) * sp,
                    life: 1,
                    decay: 0.032 + Math.random() * 0.02,
                    color: i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#38bdf8" : "#fb923c",
                    size: 2 + Math.random() * 2.5,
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

        recoilRef.current = 7;
        const tx = targetWord.x / 100;
        const ty = targetWord.y / 100;
        const sx = shipXRef.current;
        const sy = 0.86;

        const offsets = hitSignal.destroyed ? [-0.028, 0, 0.028] : [-0.016, 0.016];
        offsets.forEach((off) => {
            bulletsRef.current.push({
                sx: sx + off,
                sy,
                tx: tx + off * 0.35,
                ty,
                t: 0,
                speed: 0.16,
            });
        });
        if (bulletsRef.current.length > 36) {
            bulletsRef.current = bulletsRef.current.slice(-36);
        }
    }, [hitSignal, activeWordId, words, gameOver]);

    useEffect(() => {
        if (!shakeSignal) return;
        shakeRef.current = 11;
    }, [shakeSignal]);

    useEffect(() => {
        if (!empSignal) return;
        ringsRef.current.push({ x: shipXRef.current, y: 0.86, r: 16, maxR: 420, alpha: 0.95 });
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

        const drawEnemyShip = (x, y, locked) => {
            ctx.save();
            ctx.translate(x, y);

            ctx.fillStyle = locked ? "#f59e0b" : "#7e22ce";
            ctx.beginPath();
            ctx.moveTo(0, 13);
            ctx.lineTo(20, -4);
            ctx.lineTo(13, -14);
            ctx.lineTo(0, -6);
            ctx.lineTo(-13, -14);
            ctx.lineTo(-20, -4);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = locked ? "#fef08a" : "#c084fc";
            ctx.beginPath();
            ctx.ellipse(0, -2, 7.5, 11, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#4ade80";
            ctx.beginPath();
            ctx.arc(-8.5, 2, 2.4, 0, Math.PI * 2);
            ctx.arc(8.5, 2, 2.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        };

        const drawPlayerFighter = (x, y, recoil, frozen) => {
            ctx.save();
            ctx.translate(x, y + recoil);

            const flame = 10 + Math.sin(performance.now() * 0.035) * 4;
            const fGrad = ctx.createLinearGradient(0, 15, 0, 15 + flame);
            fGrad.addColorStop(0, frozen ? "#7dd3fc" : "#fb923c");
            fGrad.addColorStop(1, "transparent");
            ctx.fillStyle = fGrad;
            ctx.beginPath();
            ctx.moveTo(-6, 14);
            ctx.lineTo(-3.5, 14 + flame);
            ctx.lineTo(-1, 14);
            ctx.moveTo(1, 14);
            ctx.lineTo(3.5, 14 + flame);
            ctx.lineTo(6, 14);
            ctx.fill();

            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.4;
            [-26, 26].forEach((dx) => {
                ctx.beginPath();
                ctx.roundRect(dx - 4.5, 2, 9, 13, 3);
                ctx.fill();
                ctx.stroke();
            });

            ctx.fillStyle = "#0284c7";
            ctx.beginPath();
            ctx.moveTo(0, -22);
            ctx.lineTo(10, -4);
            ctx.lineTo(29, 8);
            ctx.lineTo(24, 15);
            ctx.lineTo(8, 11);
            ctx.lineTo(0, 18);
            ctx.lineTo(-8, 11);
            ctx.lineTo(-24, 15);
            ctx.lineTo(-29, 8);
            ctx.lineTo(-10, -4);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#facc15";
            ctx.beginPath();
            ctx.moveTo(0, -18);
            ctx.lineTo(3.8, -5);
            ctx.lineTo(-3.8, -5);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#bae6fd";
            ctx.beginPath();
            ctx.ellipse(0, 2, 4.2, 7.5, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        };

        const render = () => {
            const { words: curWords, activeWordId: curLockedId, gameOver: isOver, isFrozen: frozen } =
                stateRef.current;

            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const cw = Math.max(1, rect.width);
            const ch = Math.max(1, rect.height);
            const bw = Math.floor(cw * dpr);
            const bh = Math.floor(ch * dpr);
            if (canvas.width !== bw || canvas.height !== bh) {
                canvas.width = bw;
                canvas.height = bh;
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cw, ch);

            if (shakeRef.current > 0.2) {
                ctx.translate(
                    (Math.random() - 0.5) * shakeRef.current,
                    (Math.random() - 0.5) * shakeRef.current
                );
                shakeRef.current *= 0.82;
            } else {
                shakeRef.current = 0;
            }

            // Անթափանց մուգ տիեզերական ֆոն (մաքրում է նախորդ կադրը)
            const bg = ctx.createLinearGradient(0, 0, 0, ch);
            bg.addColorStop(0, "#100622");
            bg.addColorStop(0.5, "#1f0938");
            bg.addColorStop(1, "#070512");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, cw, ch);

            const neb = ctx.createRadialGradient(cw * 0.35, ch * 0.38, 10, cw * 0.35, ch * 0.38, cw * 0.5);
            neb.addColorStop(0, frozen ? "rgba(56, 189, 248, 0.2)" : "rgba(168, 85, 247, 0.22)");
            neb.addColorStop(1, "transparent");
            ctx.fillStyle = neb;
            ctx.fillRect(0, 0, cw, ch);

            // Աստղեր
            for (const s of starsRef.current) {
                const factor = isOver ? 0.2 : frozen ? 0.15 : 1;
                s.y += (s.speed * factor) / 110;
                if (s.y > 1) {
                    s.y = 0;
                    s.x = Math.random();
                }
                ctx.globalAlpha = s.alpha;
                ctx.fillStyle = "#f8fafc";
                ctx.beginPath();
                ctx.arc(s.x * cw, s.y * ch, s.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // Թշնամի նավեր
            curWords.forEach((w) => {
                drawEnemyShip((w.x / 100) * cw, (w.y / 100) * ch - 24, w.id === curLockedId);
            });

            // Նավի սահում
            const locked = curWords.find((w) => w.id === curLockedId);
            const desiredX = locked ? Math.min(0.88, Math.max(0.12, locked.x / 100)) : 0.5;
            shipXRef.current += (desiredX - shipXRef.current) * 0.16;

            // Կարճ կապույտ պլազմային արկեր (առանց երկար սյուների)
            const nextBullets = [];
            for (const b of bulletsRef.current) {
                b.t += b.speed;
                if (b.t >= 1) continue;
                const bx = (b.sx + (b.tx - b.sx) * b.t) * cw;
                const by = (b.sy + (b.ty - b.sy) * b.t) * ch;
                ctx.fillStyle = "#38bdf8";
                ctx.beginPath();
                ctx.roundRect(bx - 3, by - 11, 6, 18, 3);
                ctx.fill();
                ctx.fillStyle = "#e0f2fe";
                ctx.beginPath();
                ctx.roundRect(bx - 1.2, by - 8, 2.4, 12, 2);
                ctx.fill();
                nextBullets.push(b);
            }
            bulletsRef.current = nextBullets;

            // Իջնող S EMP բոնուսներ
            const nextDrops = [];
            for (const d of dropsRef.current) {
                d.y += d.vy * (frozen ? 0.35 : 1);
                if (d.y >= 0.94) continue;
                const dx = d.x * cw;
                const dy = d.y * ch;
                ctx.save();
                ctx.translate(dx, dy);
                ctx.fillStyle = "#f59e0b";
                ctx.strokeStyle = "#fef08a";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, 12, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "#090d16";
                ctx.font = "bold 13px monospace";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("S", 0, 1);
                ctx.restore();
                nextDrops.push(d);
            }
            dropsRef.current = nextDrops;

            // Պայթյունի օղակներ
            const nextRings = [];
            for (const r of ringsRef.current) {
                r.r += (r.maxR - r.r) * 0.14;
                r.alpha *= 0.87;
                if (r.alpha <= 0.04) continue;
                ctx.save();
                ctx.globalAlpha = r.alpha;
                ctx.strokeStyle = r.maxR > 250 ? "#38bdf8" : "#fb923c";
                ctx.lineWidth = r.maxR > 250 ? 4 : 2.8;
                ctx.beginPath();
                ctx.arc(r.x * cw, r.y * ch, r.r, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                nextRings.push(r);
            }
            ringsRef.current = nextRings;

            // Կայծեր (սահմանափակված քանակով)
            const nextParticles = [];
            for (const p of particlesRef.current) {
                p.x += (p.vx * 1.3) / cw;
                p.y += (p.vy * 1.3) / ch;
                p.life -= p.decay;
                if (p.life <= 0.04) continue;
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x * cw, p.y * ch, p.size * p.life, 0, Math.PI * 2);
                ctx.fill();
                nextParticles.push(p);
            }
            ctx.globalAlpha = 1;
            particlesRef.current = nextParticles.slice(-160);

            recoilRef.current *= 0.8;
            drawPlayerFighter(shipXRef.current * cw, ch - 42, recoilRef.current, frozen);

            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(rafId);
    }, []);

    const comboToNextEmp = 15 - (combo % 15);

    return (
        <div
            className="glass-panel"
            style={{
                position: "relative",
                flex: 1,
                minHeight: 0,
                overflow: "hidden",
                borderColor: isFrozen ? "rgba(56, 189, 248, 0.65)" : "rgba(168, 85, 247, 0.45)",
            }}
            onClick={() => inputRef.current?.focus()}
        >
            <canvas
                ref={canvasRef}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
            />

            {/* HUD՝ մուգ pill ֆոնով, որ սպիտակ/կապույտ անիմացիաները չխանգարեն */}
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
                <div
                    style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "center",
                        pointerEvents: "none",
                        padding: "5px 12px",
                        borderRadius: 999,
                        background: "rgba(9, 6, 23, 0.82)",
                        border: "1px solid rgba(255,255,255,0.14)",
                    }}
                >
                    <span style={{ color: "#ef4444", letterSpacing: 2 }}>
                        {"♥".repeat(Math.max(0, lives)) || "♡"}
                    </span>
                    <span>WAVE <strong style={{ color: "#fde047" }}>{wave}</strong></span>
                    <span>SCORE <strong style={{ color: "#34d399" }}>{score}</strong></span>
                    <span>COMBO <strong style={{ color: "#fbbf24" }}>{combo}x</strong></span>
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
                        opacity: empCharges > 0 ? 1 : 0.85,
                        background:
                            empCharges > 0 ? "linear-gradient(135deg, #38bdf8, #fde047)" : "rgba(9, 6, 23, 0.85)",
                    }}
                >
                    S EMP ({empCharges}/3){isFrozen ? " · FROZEN" : ` · +1 in ${comboToNextEmp}`}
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
                            padding: "4px 10px",
                            borderRadius: 9,
                            fontSize: 14,
                            fontWeight: 700,
                            background: isLocked ? "rgba(250, 204, 21, 0.24)" : "rgba(10, 8, 26, 0.88)",
                            border: isFrozen
                                ? "1.5px solid #38bdf8"
                                : isLocked
                                    ? "1.5px solid #fde047"
                                    : "1px solid rgba(192, 132, 252, 0.35)",
                            zIndex: isLocked ? 5 : 3,
                            whiteSpace: "nowrap",
                        }}
                    >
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
                        background: "rgba(9, 6, 23, 0.84)",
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
                        Կործանիչը խոցվեց ({lang.toUpperCase()})
                    </div>
                    <div className="mono" style={{ fontSize: 15, color: "#e2e8f0" }}>
                        Score: <strong>{score}</strong> · Wave: <strong>{wave}</strong>
                    </div>
                    <button className="helios-btn active" onClick={onRestart}>
                        Նոր մարտ
                    </button>
                </div>
            )}
        </div>
    );
}