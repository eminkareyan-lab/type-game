import { memo, useEffect, useRef } from "react";

const FALLBACK_ACCENT = [328, 88, 66];
const PARTICLE_COUNT = 44;
const MAX_SPARKS = 28;
const CONNECT_DIST_SQ = 128 * 128;

function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

function wrapHue(h) {
    return ((h % 360) + 360) % 360;
}

function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    let s = 0;
    const l = (max + min) * 0.5;

    if (d !== 0) {
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case rn:
                h = (gn - bn) / d + (gn < bn ? 6 : 0);
                break;
            case gn:
                h = (bn - rn) / d + 2;
                break;
            default:
                h = (rn - gn) / d + 4;
                break;
        }
        h *= 60;
    }

    return [h, s * 100, l * 100];
}

function hslToRgb(h, s, l) {
    const hn = wrapHue(h) / 360;
    const sn = clamp(s, 0, 100) / 100;
    const ln = clamp(l, 0, 100) / 100;

    if (sn === 0) {
        const v = Math.round(ln * 255);
        return [v, v, v];
    }

    const hue2rgb = (p, q, t) => {
        let tt = t;
        if (tt < 0) tt += 1;
        if (tt > 1) tt -= 1;
        if (tt < 1 / 6) return p + (q - p) * 6 * tt;
        if (tt < 1 / 2) return q;
        if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
        return p;
    };

    const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
    const p = 2 * ln - q;
    return [
        Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
        Math.round(hue2rgb(p, q, hn) * 255),
        Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
    ];
}

function parseColorToHsl(raw) {
    if (!raw) return null;
    const s = raw.trim();

    if (s.startsWith("#")) {
        let hex = s.slice(1);
        if (hex.length === 3) {
            hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
        }
        if (hex.length >= 6) {
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);
            if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
                return rgbToHsl(r, g, b);
            }
        }
    }

    const rgbMatch = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
    if (rgbMatch) {
        return rgbToHsl(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]));
    }

    const hslMatch = s.match(/hsla?\(\s*([\d.]+)[,\s]+([\d.]+)%[,\s]+([\d.]+)%/i);
    if (hslMatch) {
        return [Number(hslMatch[1]), Number(hslMatch[2]), Number(hslMatch[3])];
    }

    return null;
}

function buildNeonPalette(accentRaw, secondaryRaw) {
    const accent = parseColorToHsl(accentRaw) || FALLBACK_ACCENT;
    const secondary = parseColorToHsl(secondaryRaw);

    if (accent[1] < 16 && !secondary) {
        return [
            hslToRgb(198, 92, 62),
            hslToRgb(272, 88, 64),
            hslToRgb(328, 90, 65),
        ];
    }

    const h = wrapHue(accent[0]);
    const s1 = clamp(accent[1], 82, 96);
    const c1 = hslToRgb(h, s1, 64);

    let h2;
    let h3;

    if (h >= 115 && h < 165) {
        h2 = wrapHue(h + 48);
        h3 = 272;
    } else if (h >= 165 && h < 250) {
        h2 = wrapHue(h + 62);
        h3 = 328;
    } else if (h >= 250 && h < 300) {
        h2 = wrapHue(h + 52);
        h3 = 192;
    } else if (h >= 25 && h < 75) {
        h2 = 336;
        h3 = 274;
    } else {
        h2 = wrapHue(h - 56);
        if (h2 >= 68 && h2 <= 128) h2 = 275;
        h3 = 195;
    }

    const c2 = secondary
        ? hslToRgb(secondary[0], clamp(secondary[1], 82, 96), 62)
        : hslToRgb(h2, 90, 62);
    const c3 = hslToRgb(h3, 92, 60);

    return [c1, c2, c3];
}

function rgba(rgb, alpha) {
    return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${alpha})`;
}

function strokeSmoothCurve(ctx, pts) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
}

const WAVES = [
    {
        yPct: 0.27,
        freq1: 4.1,
        speed1: 0.38,
        amp1: 46,
        freq2: 7.4,
        speed2: 0.29,
        amp2: 20,
        phase: 0.4,
        width: 112,
        parallax: 0.8,
        order: [0, 1, 2],
        echoOffset: 13,
    },
    {
        yPct: 0.72,
        freq1: 3.6,
        speed1: -0.32,
        amp1: 52,
        freq2: 6.3,
        speed2: 0.26,
        amp2: 22,
        phase: 2.1,
        width: 118,
        parallax: -0.9,
        order: [2, 0, 1],
        echoOffset: -14,
    },
    {
        yPct: 0.5,
        freq1: 2.9,
        speed1: 0.24,
        amp1: 68,
        freq2: 5.8,
        speed2: -0.35,
        amp2: 26,
        phase: 4.2,
        width: 96,
        parallax: 0.55,
        order: [1, 2, 0],
        echoOffset: 10,
    },
];

const NeonBackground = memo(function NeonBackground({
    dimmed = false,
    secondaryColor = null,
}) {
    const canvasRef = useRef(null);
    const secondaryRef = useRef(secondaryColor);
    const syncColorsRef = useRef(null);

    useEffect(() => {
        secondaryRef.current = secondaryColor;
        syncColorsRef.current?.();
    }, [secondaryColor]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d", { alpha: true });
        if (!ctx) return;

        const shell = canvas.closest(".helios-shell") || document.documentElement;
        const prefersReduced =
            window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;

        let width = 0;
        let height = 0;
        let rafId = 0;
        let lastTime = performance.now();
        let elapsed = 0;
        let typingBoost = 0;

        const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
        const particles = [];
        const sparks = [];

        const initialPalette = buildNeonPalette(
            getComputedStyle(shell).getPropertyValue("--accent"),
            secondaryRef.current
        );
        const currentColors = initialPalette.map((c) => [...c]);
        let targetColors = initialPalette.map((c) => [...c]);

        const syncColors = () => {
            const accentRaw = getComputedStyle(shell).getPropertyValue("--accent");
            targetColors = buildNeonPalette(accentRaw, secondaryRef.current);
        };
        syncColorsRef.current = syncColors;

        const initParticles = () => {
            particles.length = 0;
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const depth = Math.random();
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * (0.14 + depth * 0.22),
                    vy: -(0.12 + depth * 0.34),
                    r: depth > 0.84 ? 2.8 + Math.random() * 2.2 : 1.0 + depth * 1.5,
                    isBokeh: depth > 0.84,
                    colorIdx: i % 3,
                    alpha: 0.24 + depth * 0.5,
                    twinkle: Math.random() * Math.PI * 2,
                    twinkleSpeed: 1.0 + Math.random() * 1.8,
                });
            }
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.max(1, Math.floor(width * dpr));
            canvas.height = Math.max(1, Math.floor(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (!particles.length && width > 0 && height > 0) {
                initParticles();
            }
        };

        const onPointerMove = (e) => {
            if (!width || !height) return;
            mouse.tx = e.clientX / width;
            mouse.ty = e.clientY / height;
        };

        const onKeyDown = (e) => {
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
            typingBoost = Math.min(0.65, typingBoost + 0.14);
            if (prefersReduced || !width || !height) return;

            for (let i = 0; i < 2; i++) {
                sparks.push({
                    x: width * (0.18 + Math.random() * 0.64),
                    y: height * (0.68 + Math.random() * 0.26),
                    vx: (Math.random() - 0.5) * 1.4,
                    vy: -(1.1 + Math.random() * 1.9),
                    r: 1.6 + Math.random() * 1.8,
                    life: 1,
                    decay: 0.014 + Math.random() * 0.012,
                    colorIdx: Math.floor(Math.random() * 3),
                });
            }
            if (sparks.length > MAX_SPARKS) {
                sparks.splice(0, sparks.length - MAX_SPARKS);
            }
        };

        const drawFrame = (dt) => {
            if (width < 10 || height < 10) return;

            const dtNorm = dt / 16.67;
            elapsed += dt * 0.001;
            typingBoost *= Math.pow(0.955, dtNorm);

            mouse.x += (mouse.tx - mouse.x) * Math.min(1, 0.055 * dtNorm);
            mouse.y += (mouse.ty - mouse.y) * Math.min(1, 0.055 * dtNorm);

            const colorLerp = Math.min(1, 0.06 * dtNorm);
            for (let i = 0; i < 3; i++) {
                for (let k = 0; k < 3; k++) {
                    currentColors[i][k] += (targetColors[i][k] - currentColors[i][k]) * colorLerp;
                }
            }

            const [c1, c2, c3] = currentColors;
            const t = elapsed;
            const boost = 1 + typingBoost * 0.5;
            const maxDim = Math.max(width, height);

            ctx.clearRect(0, 0, width, height);

            // 1. Ambient atmospheric color pools
            const pools = [
                {
                    x: width * (0.16 + 0.09 * Math.sin(t * 0.21)) + (mouse.x - 0.5) * 40,
                    y: height * (0.2 + 0.08 * Math.cos(t * 0.17)) + (mouse.y - 0.5) * 30,
                    r: maxDim * 0.48,
                    col: c1,
                    a: 0.22,
                },
                {
                    x: width * (0.84 + 0.08 * Math.cos(t * 0.19)) - (mouse.x - 0.5) * 36,
                    y: height * (0.24 + 0.1 * Math.sin(t * 0.23)) + (mouse.y - 0.5) * 28,
                    r: maxDim * 0.46,
                    col: c2,
                    a: 0.2,
                },
                {
                    x: width * (0.76 + 0.1 * Math.sin(t * 0.16 + 1.4)) + (mouse.x - 0.5) * 28,
                    y: height * (0.84 + 0.07 * Math.cos(t * 0.21)) - (mouse.y - 0.5) * 24,
                    r: maxDim * 0.52,
                    col: c3,
                    a: 0.18,
                },
                {
                    x: width * (0.22 + 0.08 * Math.cos(t * 0.18 + 2.2)) - (mouse.x - 0.5) * 28,
                    y: height * (0.8 + 0.08 * Math.sin(t * 0.2)) - (mouse.y - 0.5) * 24,
                    r: maxDim * 0.45,
                    col: c2,
                    a: 0.15,
                },
            ];

            ctx.globalCompositeOperation = "lighter";
            for (let i = 0; i < pools.length; i++) {
                const p = pools[i];
                const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
                g.addColorStop(0, rgba(p.col, Math.min(0.4, p.a * boost)));
                g.addColorStop(0.45, rgba(p.col, p.a * 0.34));
                g.addColorStop(1, rgba(p.col, 0));
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, width, height);
            }

            // 2. Flowing silk neon ribbons
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            const segs = 38;
            const stepX = (width + 60) / segs;

            for (let wIdx = 0; wIdx < WAVES.length; wIdx++) {
                const wave = WAVES[wIdx];
                const pts = [];
                const echoPts = [];
                const baseY = height * wave.yPct;
                const shiftX = (mouse.x - 0.5) * 22 * wave.parallax;
                const shiftY = (mouse.y - 0.5) * 32 * wave.parallax;

                for (let s = 0; s <= segs; s++) {
                    const x = -30 + s * stepX + shiftX;
                    const nx = s / segs;
                    const y =
                        baseY +
                        shiftY +
                        Math.sin(nx * wave.freq1 + t * wave.speed1 + wave.phase) * wave.amp1 +
                        Math.sin(nx * wave.freq2 - t * wave.speed2 + wave.phase * 1.6) * wave.amp2;
                    pts.push({ x, y });
                    echoPts.push({
                        x,
                        y:
                            y +
                            wave.echoOffset +
                            Math.sin(nx * 4.8 + t * 0.45 + wave.phase) * 7,
                    });
                }

                const grad = ctx.createLinearGradient(0, 0, width, 0);
                const shift = (Math.sin(t * 0.22 + wIdx * 1.5) * 0.5 + 0.5) * 0.2;
                const colA = currentColors[wave.order[0]];
                const colB = currentColors[wave.order[1]];
                const colC = currentColors[wave.order[2]];

                grad.addColorStop(0, rgba(colA, 0));
                grad.addColorStop(0.14 + shift * 0.3, rgba(colA, 1));
                grad.addColorStop(0.5 + (shift - 0.1), rgba(colB, 1));
                grad.addColorStop(0.86 - shift * 0.3, rgba(colC, 1));
                grad.addColorStop(1, rgba(colC, 0));

                ctx.strokeStyle = grad;

                ctx.globalAlpha = 0.03 * boost;
                ctx.lineWidth = wave.width;
                strokeSmoothCurve(ctx, pts);

                ctx.globalAlpha = 0.052 * boost;
                ctx.lineWidth = wave.width * 0.48;
                strokeSmoothCurve(ctx, pts);

                ctx.globalAlpha = 0.1 * boost;
                ctx.lineWidth = wave.width * 0.14;
                strokeSmoothCurve(ctx, pts);

                ctx.globalAlpha = Math.min(0.68, 0.42 * boost);
                ctx.lineWidth = 1.7;
                strokeSmoothCurve(ctx, pts);

                ctx.globalAlpha = Math.min(0.36, 0.19 * boost);
                ctx.lineWidth = 1;
                strokeSmoothCurve(ctx, echoPts);
            }

            // 3. Faint neon constellation links
            ctx.lineWidth = 0.85;
            for (let i = 0; i < particles.length; i++) {
                const a = particles[i];
                if (a.isBokeh) continue;
                for (let j = i + 1; j < particles.length; j++) {
                    const b = particles[j];
                    if (b.isBokeh) continue;
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dSq = dx * dx + dy * dy;
                    if (dSq < CONNECT_DIST_SQ) {
                        const fade = (1 - dSq / CONNECT_DIST_SQ) * 0.09;
                        ctx.globalAlpha = fade * boost;
                        ctx.strokeStyle = rgba(currentColors[a.colorIdx], 1);
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            // 4. Twinkling neon particles & soft bokeh orbs
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (!prefersReduced) {
                    p.x += p.vx * dtNorm;
                    p.y += p.vy * dtNorm * (1 + typingBoost * 0.35);
                    p.twinkle += p.twinkleSpeed * dt * 0.001;
                    if (p.y < -12) {
                        p.y = height + 12;
                        p.x = Math.random() * width;
                    }
                    if (p.x < -12) p.x = width + 12;
                    else if (p.x > width + 12) p.x = -12;
                }

                const pulse = 0.58 + 0.42 * Math.sin(p.twinkle);
                const col = currentColors[p.colorIdx];
                const haloR = p.isBokeh ? p.r * 5.2 : p.r * 4.2;

                ctx.globalAlpha = 1;
                const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
                glow.addColorStop(0, rgba(col, p.alpha * pulse * (p.isBokeh ? 0.38 : 0.6)));
                glow.addColorStop(1, rgba(col, 0));
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
                ctx.fill();

                if (!p.isBokeh) {
                    ctx.fillStyle = `rgba(255, 255, 255, ${(p.alpha * pulse * 0.85).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // 5. Keystroke energy sparks
            for (let i = sparks.length - 1; i >= 0; i--) {
                const sp = sparks[i];
                sp.x += sp.vx * dtNorm;
                sp.y += sp.vy * dtNorm;
                sp.vy *= Math.pow(0.99, dtNorm);
                sp.life -= sp.decay * dtNorm;
                if (sp.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                const col = currentColors[sp.colorIdx];
                const sr = sp.r * 4.5 * sp.life;
                const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, sr);
                g.addColorStop(0, rgba(col, sp.life * 0.85));
                g.addColorStop(1, rgba(col, 0));
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(sp.x, sp.y, sr, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = `rgba(255, 255, 255, ${(sp.life * 0.9).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(sp.x, sp.y, Math.max(0.8, sp.r * 0.6 * sp.life), 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = 1;
        };

        const observer = new MutationObserver(syncColors);
        observer.observe(shell, { attributes: true, attributeFilter: ["style", "class"] });

        resize();
        drawFrame(16.67);

        if (!prefersReduced) {
            const loop = (now) => {
                const dt = Math.min(50, Math.max(0, now - lastTime));
                lastTime = now;
                drawFrame(dt);
                rafId = requestAnimationFrame(loop);
            };
            rafId = requestAnimationFrame(loop);
        }

        window.addEventListener("resize", resize);
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("keydown", onKeyDown, { passive: true });

        return () => {
            cancelAnimationFrame(rafId);
            observer.disconnect();
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("keydown", onKeyDown);
            syncColorsRef.current = null;
        };
    }, []);

    return (
        <>
            <style>{`
        .neon-bg-canvas {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          pointer-events: none;
          opacity: 1;
          transition: opacity 360ms ease;
        }

        .neon-bg-canvas.is-dimmed {
          opacity: 0.48;
        }

        .neon-bg-dots {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          background-image:
            radial-gradient(ellipse at 50% 48%, transparent 32%, rgba(3, 5, 14, 0.58) 100%),
            radial-gradient(rgba(255, 255, 255, 0.065) 1px, transparent 1px);
          background-size: 100% 100%, 34px 34px;
        }
      `}</style>

            <canvas
                ref={canvasRef}
                className={`neon-bg-canvas ${dimmed ? "is-dimmed" : ""}`}
                aria-hidden="true"
            />
            <div className="neon-bg-dots" aria-hidden="true" />
        </>
    );
});

export default NeonBackground;