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

    useEffect(() => {
        if (starsRef.current.length === 0) {
            starsRef.current = Array.from({ length: 95 }, () => ({
                x: Math.random(),
                y: Math.random(),
                r: 0.6 + Math.random() * 1.9,
                speed: 0.1 + Math.random() * 0.34,
                alpha: 0.25 + Math.random() * 0.75,
            }));
        }
    }, []);

    useEffect(() => {
        const id = setInterval(() => {
            if (!gameOver) onTickEnemies();
        }, 32);
        return () => clearInterval(id);
    }, [gameOver, onTickEnemies]);

    // Երբ նոր EMP (S) բոնուս է տրվում՝ իջնող S նշան գցենք
    useEffect(() => {
        if (empCharges > prevEmpRef.current) {
            dropsRef.current.push({
                x: 0.2 + Math.random() * 0.6,
                y: 0.16,
                vy: 0.0022,
                life: 1,
            });
        }
        prevEmpRef.current = empCharges;
    }, [empCharges]);

    // Պայթյունի օղակներ ու կայծեր
    useEffect(() => {
        const prev = prevWordsRef.current;
        const destroyed = prev.filter((p) => !words.some((w) => w.id === p.id) && p.y < 86);

        destroyed.forEach((d) => {
            const px = d.x / 100;
            const py = d.y / 100;
            ringsRef.current.push({ x: px, y: py, r: 8, maxR: 78, alpha: 1 });

            for (let i = 0; i < 28; i++) {
                const a = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.3;
                const sp = 1.6 + Math.random() * 5.2;
                particlesRef.current.push({
                    x: px,
                    y: py,
                    vx: Math.cos(a) * sp,
                    vy: Math.sin(a) * sp,
                    life: 1,
                    decay: 0.022 + Math.random() * 0.02,
                    color: i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#38bdf8" : "#fb923c",
                    size: 2 + Math.random() * 3.2,
                });
            }
        });

        prevWordsRef.current = words;
    }, [words]);

    // Զուգահեռ կապույտ պլազմային կրակոցներ դեպի թիրախը
    useEffect(() => {
        if (!hitSignal || gameOver) return;
        const targetWord =
            words.find((w) => w.id === hitSignal.wordId) || words.find((w) => w.id === activeWordId);
        if (!targetWord) return;

        recoilRef.current = 8;
        const tx = targetWord.x / 100;
        const ty = targetWord.y / 100;
        const sx = shipXRef.current;
        const sy = 0.87;

        const offsets = hitSignal.destroyed ? [-0.032, 0, 0.032] : [-0.018, 0.018];
        offsets.forEach((off) => {
            bulletsRef.current.push({
                sx: sx + off,
                sy,
                tx: tx + off * 0.45,
                ty,
                t: 0,
                speed: 0.14,
            });
        });
    }, [hitSignal, activeWordId, words, gameOver]);

    useEffect(() => {
        if (!shakeSignal) return;
        shakeRef.current = 13;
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
            ctx.shadowColor = locked ? "#facc15" : "#a855f7";
            ctx.shadowBlur = locked ? 18 : 10;

            // Թևեր
            ctx.fillStyle = locked ? "#f59e0b" : "#7e22ce";
            ctx.beginPath();
            ctx.moveTo(0, 14);
            ctx.lineTo(22, -4);
            ctx.lineTo(14, -15);
            ctx.lineTo(0, -7);
            ctx.lineTo(-14, -15);
            ctx.lineTo(-22, -4);
            ctx.closePath();
            ctx.fill();

            // Կորպուս
            ctx.fillStyle = locked ? "#fef08a" : "#c084fc";
            ctx.beginPath();
            ctx.ellipse(0, -2, 8, 12, 0, 0, Math.PI * 2);
            ctx.fill();

            // Կանաչ/ոսկեգույն աչքեր
            ctx.fillStyle = "#4ade80";
            ctx.beginPath();
            ctx.arc(-9, 2, 2.6, 0, Math.PI * 2);
            ctx.arc(9, 2, 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        };

        const drawPlayerFighter = (x, y, recoil) => {
            ctx.save();
            ctx.translate(x, y + recoil);

            // Կրակային շիթեր
            const flame = 12 + Math.sin(performance.now() * 0.035) * 5;
            const fGrad = ctx.createLinearGradient(0, 16, 0, 16 + flame);
            fGrad.addColorStop(0, isFrozen ? "#7dd3fc" : "#fb923c");
            fGrad.addColorStop(1, "transparent");
            ctx.fillStyle = fGrad;
            ctx.beginPath();
            ctx.moveTo(-7, 15);
            ctx.lineTo(-4, 15 + flame);
            ctx.lineTo(-1, 15);
            ctx.moveTo(1, 15);
            ctx.lineTo(4, 15 + flame);
            ctx.lineTo(7, 15);
            ctx.fill();

            // Կողային փոքր դրոններ
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.5;
            [-28, 28].forEach((dx) => {
                ctx.beginPath();
                ctx.roundRect(dx - 5, 2, 10, 14, 3);
                ctx.fill();
                ctx.stroke();
            });

            // Գլխավոր կործանիչ (նկարի կապույտ-ոսկեգույն ուրվագիծը)
            ctx.shadowColor = isFrozen ? "#38bdf8" : "#0ea5e9";
            ctx.shadowBlur = 18;
            ctx.fillStyle = "#0284c7";
            ctx.beginPath();
            ctx.moveTo(0, -24);
            ctx.lineTo(11, -4);
            ctx.lineTo(31, 9);
            ctx.lineTo(26, 16);
            ctx.lineTo(9, 12);
            ctx.lineTo(0, 19);
            ctx.lineTo(-9, 12);
            ctx.lineTo(-26, 16);
            ctx.lineTo(-31, 9);
            ctx.lineTo(-11, -4);
            ctx.closePath();
            ctx.fill();

            // Ոսկեգույն շեշտեր
            ctx.fillStyle = "#facc15";
            ctx.beginPath();
            ctx.moveTo(0, -20);
            ctx.lineTo(4, -5);
            ctx.lineTo(-4, -5);
            ctx.closePath();
            ctx.fill();

            // Խցիկ
            ctx.fillStyle = "#bae6fd";
            ctx.beginPath();
            ctx.ellipse(0, 2, 4.5, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        };

        const render = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            const cw = rect.width;
            const ch = rect.height;
            const bw = Math.max(1, Math.floor(cw * dpr));
            const bh = Math.max(1, Math.floor(ch * dpr));
            if (canvas.width !== bw || canvas.height !== bh) {
                canvas.width = bw;
                canvas.height = bh;
            }

            ctx.save();
            ctx.scale(dpr, dpr);

            if (shakeRef.current > 0.2) {
                ctx.translate((Math.random() - 0.5) * shakeRef.current, (Math.random() - 0.5) * shakeRef.current);
                shakeRef.current *= 0.84;
            } else {
                shakeRef.current = 0;
            }

            // Մանուշակագույն նեբուլայի ֆոն
            const bg = ctx.createLinearGradient(0, 0, 0, ch);
            bg.addColorStop(0, "#120726");
            bg.addColorStop(0.45, "#240b42");
            bg.addColorStop(1, "#090617");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, cw, ch);

            const neb1 = ctx.createRadialGradient(cw * 0.28, ch * 0.36, 10, cw * 0.28, ch * 0.36, cw * 0.45);
            neb1.addColorStop(0, isFrozen ? "rgba(56, 189, 248, 0.25)" : "rgba(168, 85, 247, 0.28)");
            neb1.addColorStop(1, "transparent");
            ctx.fillStyle = neb1;
            ctx.fillRect(0, 0, cw, ch);

            const neb2 = ctx.createRadialGradient(cw * 0.78, ch * 0.65, 10, cw * 0.78, ch * 0.65, cw * 0.4);
            neb2.addColorStop(0, "rgba(59, 130, 246, 0.2)");
            neb2.addColorStop(1, "transparent");
            ctx.fillStyle = neb2;
            ctx.fillRect(0, 0, cw, ch);

            // Աստղեր
            for (const s of starsRef.current) {
                const factor = gameOver ? 0.2 : isFrozen ? 0.15 : 1;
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

            // Թշնամի նավերի խորհրդանիշները բառերի վերևում
            words.forEach((w) => {
                drawEnemyShip((w.x / 100) * cw, (w.y / 100) * ch - 24, w.id === activeWordId);
            });

            // Նավի սահում դեպի թիրախի x-ը
            const locked = words.find((w) => w.id === activeWordId);
            const desiredX = locked ? Math.min(0.88, Math.max(0.12, locked.x / 100)) : 0.5;
            shipXRef.current += (desiredX - shipXRef.current) * 0.16;

            // Զուգահեռ կապույտ պլազմային արկեր
            bulletsRef.current = bulletsRef.current.filter((b) => b.t < 1);
            for (const b of bulletsRef.current) {
                b.t = Math.min(1, b.t + b.speed);
                const bx = (b.sx + (b.tx - b.sx) * b.t) * cw;
                const by = (b.sy + (b.ty - b.sy) * b.t) * ch;
                ctx.save();
                ctx.fillStyle = "#38bdf8";
                ctx.shadowColor = "#60a5fa";
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.roundRect(bx - 3, by - 14, 6, 26, 4);
                ctx.fill();
                ctx.fillStyle = "#e0f2fe";
                ctx.beginPath();
                ctx.roundRect(bx - 1.3, by - 11, 2.6, 18, 2);
                ctx.fill();
                ctx.restore();
            }

            // Իջնող S EMP բոնուսներ
            dropsRef.current = dropsRef.current.filter((d) => d.y < 0.94);
            for (const d of dropsRef.current) {
                d.y += d.vy * (isFrozen ? 0.35 : 1);
                const dx = d.x * cw;
                const dy = d.y * ch;
                ctx.save();
                ctx.translate(dx, dy);
                ctx.fillStyle = "#f59e0b";
                ctx.strokeStyle = "#fef08a";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, 13, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "#090d16";
                ctx.font = "bold 14px monospace";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("S", 0, 1);
                ctx.restore();
            }

            // Պայթյունի շրջանաձև օղակներ
            ringsRef.current = ringsRef.current.filter((r) => r.alpha > 0.03);
            for (const r of ringsRef.current) {
                ctx.save();
                ctx.globalAlpha = r.alpha;
                ctx.strokeStyle = r.maxR > 250 ? "#38bdf8" : "#fb923c";
                ctx.lineWidth = r.maxR > 250 ? 4.5 : 3.2;
                ctx.shadowColor = r.maxR > 250 ? "#7dd3fc" : "#facc15";
                ctx.shadowBlur = 20;
                ctx.beginPath();
                ctx.arc(r.x * cw, r.y * ch, r.r, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                r.r += (r.maxR - r.r) * 0.14;
                r.alpha *= 0.88;
            }

            // Կայծեր
            particlesRef.current = particlesRef.current.filter((p) => p.life > 0.03);
            for (const p of particlesRef.current) {
                p.x += (p.vx * 1.4) / cw;
                p.y += (p.vy * 1.4) / ch;
                p.life -= p.decay;
                ctx.save();
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x * cw, p.y * ch, p.size * p.life, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            recoilRef.current *= 0.8;
            drawPlayerFighter(shipXRef.current * cw, ch - 42, recoilRef.current);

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
                borderColor: isFrozen ? "rgba(56, 189, 248, 0.65)" : "rgba(168, 85, 247, 0.45)",
            }}
            onClick={() => inputRef.current?.focus()}
        >
            <canvas
                ref={canvasRef}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
            />

            {/* Կարմիր սրտեր + HUD */}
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
                <div style={{ display: "flex", gap: 12, alignItems: "center", pointerEvents: "none" }}>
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
                        opacity: empCharges > 0 ? 1 : 0.7,
                        background: empCharges > 0 ? "linear-gradient(135deg, #38bdf8, #fde047)" : undefined,
                    }}
                >
                    S EMP ({empCharges}/3){isFrozen ? " · FROZEN" : ` · +1 in ${comboToNextEmp}`}
                </button>
            </div>

            {/* Բառերի պիտակներ */}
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
                            background: isLocked ? "rgba(250, 204, 21, 0.24)" : "rgba(10, 8, 26, 0.85)",
                            border: isFrozen
                                ? "1.5px solid #38bdf8"
                                : isLocked
                                    ? "1.5px solid #fde047"
                                    : "1px solid rgba(192, 132, 252, 0.35)",
                            boxShadow: isLocked ? "0 0 18px rgba(250, 204, 21, 0.55)" : "none",
                            zIndex: isLocked ? 5 : 3,
                            whiteSpace: "nowrap",
                            transition: "transform 100ms ease",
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