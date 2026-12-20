import { useEffect, useMemo, useRef, useState } from "react";

let sharedAudioCtx = null;

function getAudioCtx() {
    if (typeof window === "undefined") return null;
    if (!sharedAudioCtx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        sharedAudioCtx = new AudioCtor();
    }
    if (sharedAudioCtx.state === "suspended") {
        sharedAudioCtx.resume().catch(() => { });
    }
    return sharedAudioCtx;
}

function playArcadeTone(type, enabled) {
    if (!enabled) return;
    try {
        const ctx = getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;

        const tone = (freqStart, freqEnd, dur, wave = "sine", vol = 0.08, delay = 0) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = wave;
            osc.frequency.setValueAtTime(freqStart, now + delay);
            if (freqEnd !== freqStart) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + delay + dur);
            }
            gain.gain.setValueAtTime(0.0001, now + delay);
            gain.gain.linearRampToValueAtTime(vol, now + delay + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + dur + 0.02);
        };

        if (type === "heal") {
            tone(523, 523, 0.14, "triangle", 0.09, 0);
            tone(659, 659, 0.16, "triangle", 0.09, 0.07);
            tone(784, 987, 0.24, "sine", 0.09, 0.14);
        } else if (type === "emp") {
            tone(880, 1174, 0.14, "sine", 0.07, 0);
            tone(1174, 1568, 0.2, "triangle", 0.07, 0.06);
        } else if (type === "bomb") {
            tone(160, 38, 0.48, "sawtooth", 0.13, 0);
            tone(95, 28, 0.55, "square", 0.08, 0.02);
            tone(420, 90, 0.22, "triangle", 0.07, 0.04);
        } else if (type === "boss_kill") {
            [392, 494, 587, 784, 1046].forEach((f, idx) => {
                tone(f, f * 1.02, 0.22, "triangle", 0.085, idx * 0.065);
            });
        } else if (type === "wave") {
            tone(440, 554, 0.16, "sine", 0.065, 0);
            tone(659, 880, 0.26, "triangle", 0.075, 0.09);
        } else if (type === "boss_wave") {
            tone(146, 130, 0.36, "sawtooth", 0.08, 0);
            tone(110, 92, 0.48, "sawtooth", 0.09, 0.18);
        } else if (type === "danger") {
            tone(720, 620, 0.09, "sine", 0.032, 0);
        } else if (type === "unlock") {
            tone(320, 220, 0.06, "triangle", 0.04, 0);
        }
    } catch {
        // Web Audio unavailable
    }
}

const KIND_META = {
    heal: { badge: "💚 +1 ԿՅԱՆՔ", color: "#34d399" },
    emp: { badge: "❄️ +1 EMP", color: "#38bdf8" },
    bomb: { badge: "💣 ՊԱՅԹՅՈՒՆ", color: "#fb923c" },
    boss: { badge: "👑 ԲՈՍՍ", color: "#fbbf24" },
};

function HeartIcon() {
    return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
    );
}

function TurretShip({ angle, recoil, muzzleColor }) {
    return (
        <div className="shooter-turret-wrap">
            <div className="shooter-turret-base" />
            <svg
                className={`shooter-turret-ship ${recoil ? "recoil" : ""}`}
                viewBox="0 0 80 80"
                style={{
                    transform: `rotate(${angle}deg) translateY(${recoil ? 6 : 0}px)`,
                }}
            >
                <defs>
                    <linearGradient id="heliosHull" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f8fafc" />
                        <stop offset="55%" stopColor="#94a3b8" />
                        <stop offset="100%" stopColor="#334155" />
                    </linearGradient>
                    <linearGradient id="heliosCore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor={muzzleColor} />
                    </linearGradient>
                </defs>

                {/* Left & Right Wings */}
                <path
                    d="M40 16 L68 58 L54 62 L40 44 L26 62 L12 58 Z"
                    fill="#1e293b"
                    stroke={muzzleColor}
                    strokeWidth="1.5"
                />
                {/* Wing energy vents */}
                <path d="M22 50 L28 57" stroke={muzzleColor} strokeWidth="2.4" strokeLinecap="round" />
                <path d="M58 50 L52 57" stroke={muzzleColor} strokeWidth="2.4" strokeLinecap="round" />

                {/* Twin barrel cannons */}
                <rect x="33" y="4" width="4" height="22" rx="2" fill="#cbd5e1" />
                <rect x="43" y="4" width="4" height="22" rx="2" fill="#cbd5e1" />
                <circle cx="35" cy="5" r="2.2" fill={muzzleColor} opacity={recoil ? 1 : 0.7} />
                <circle cx="45" cy="5" r="2.2" fill={muzzleColor} opacity={recoil ? 1 : 0.7} />

                {/* Central fuselage */}
                <path
                    d="M40 10 L51 44 L46 64 L34 64 L29 44 Z"
                    fill="url(#heliosHull)"
                    stroke="rgba(255,255,255,0.5)"
                    strokeWidth="1"
                />
                {/* Cockpit core */}
                <ellipse cx="40" cy="36" rx="5.5" ry="11" fill="url(#heliosCore)" />

                {/* Thruster flame */}
                <path
                    d="M35 64 L40 77 L45 64 Z"
                    fill={muzzleColor}
                    opacity={recoil ? 0.95 : 0.65}
                />
            </svg>
        </div>
    );
}

export default function ShooterArena({
    words,
    lang,
    themeId,
    activeWordId,
    lives,
    score,
    wave,
    combo,
    maxCombo = 0,
    destroyedCount = 0,
    bestScore = 0,
    bestWave = 1,
    isNewRecord = false,
    empCharges,
    empProgress = 0,
    isFrozen,
    paused = false,
    gameOver,
    soundEnabled = true,
    hitSignal,
    bombSignal,
    pickupSignal,
    shakeSignal,
    empSignal,
    onTriggerEmp,
    onTogglePause,
    onLockWord,
    inputRef,
    onKeyDown,
    onChange,
    onRestart,
    onMissWord,
    onTickEnemies,
}) {
    const arenaRef = useRef(null);
    const canvasRef = useRef(null);

    const [isFocused, setIsFocused] = useState(true);
    const [isShaking, setIsShaking] = useState(false);
    const [turretRecoil, setTurretRecoil] = useState(false);
    const [waveBanner, setWaveBanner] = useState(null);

    const accentRef = useRef("#f472b6");
    const sizeRef = useRef({ w: 800, h: 520 });
    const starsRef = useRef([]);
    const particlesRef = useRef([]);
    const lasersRef = useRef([]);
    const shockwavesRef = useRef([]);
    const popupsRef = useRef([]);
    const flashRef = useRef({ color: "#fff", alpha: 0 });
    const turretAngleRef = useRef(0);
    const lastWordsMapRef = useRef(new Map());
    const missedIdsRef = useRef(new Set());
    const prevWaveRef = useRef(wave);
    const prevActiveIdRef = useRef(activeWordId);
    const lastDangerPingRef = useRef(0);

    const stateRef = useRef({
        words,
        activeWordId,
        isFrozen,
        paused,
        gameOver,
        wave,
    });

    stateRef.current = { words, activeWordId, isFrozen, paused, gameOver, wave };

    // Snapshot coordinates for words so explosions hit exact position even after removal
    useEffect(() => {
        const map = lastWordsMapRef.current;
        words.forEach((w) => {
            map.set(w.id, { x: w.x, y: w.y, kind: w.kind || "normal" });
        });
        if (map.size > 40) {
            const alive = new Set(words.map((w) => w.id));
            for (const id of map.keys()) {
                if (!alive.has(id) && map.size > 24) map.delete(id);
            }
        }
    }, [words]);

    // Keep canvas accent synced with selected Helios theme
    useEffect(() => {
        if (!arenaRef.current) return;
        const raw = getComputedStyle(arenaRef.current).getPropertyValue("--accent").trim();
        if (raw) accentRef.current = raw;
    }, [themeId, gameOver]);

    // Compute locked target & turret angle
    const lockedWord = useMemo(
        () => words.find((w) => w.id === activeWordId) || null,
        [words, activeWordId]
    );

    const hasDanger = useMemo(
        () => !gameOver && words.some((w) => w.y >= 68),
        [words, gameOver]
    );

    const turretAngle = useMemo(() => {
        if (!lockedWord) return 0;
        const { w, h } = sizeRef.current;
        const dx = ((lockedWord.x - 50) / 100) * w;
        const dy = ((lockedWord.y - 92) / 100) * h;
        const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
        return Math.max(-72, Math.min(72, deg));
    }, [lockedWord]);

    turretAngleRef.current = turretAngle;

    const muzzleColor = useMemo(() => {
        if (!lockedWord) return accentRef.current;
        return KIND_META[lockedWord.kind]?.color || accentRef.current;
    }, [lockedWord, themeId]);

    // Subtle unlock click when Esc unlocks target
    useEffect(() => {
        if (prevActiveIdRef.current && !activeWordId && !gameOver) {
            playArcadeTone("unlock", soundEnabled);
        }
        prevActiveIdRef.current = activeWordId;
    }, [activeWordId, gameOver, soundEnabled]);

    // Danger proximity radar ping (throttled)
    useEffect(() => {
        if (!hasDanger || paused || gameOver) return;
        const now = Date.now();
        if (now - lastDangerPingRef.current > 1800) {
            lastDangerPingRef.current = now;
            playArcadeTone("danger", soundEnabled);
        }
    }, [hasDanger, paused, gameOver, words, soundEnabled]);

    // Wave announcement banner
    useEffect(() => {
        if (wave > prevWaveRef.current && !gameOver) {
            const isBossWave = wave % 3 === 0;
            setWaveBanner({
                id: Date.now(),
                wave,
                isBoss: isBossWave,
            });
            playArcadeTone(isBossWave ? "boss_wave" : "wave", soundEnabled);
            const t = setTimeout(() => setWaveBanner(null), 1900);
            prevWaveRef.current = wave;
            return () => clearTimeout(t);
        }
        if (wave < prevWaveRef.current) {
            prevWaveRef.current = wave;
        }
    }, [wave, gameOver, soundEnabled]);

    // Miss detection cleanly guarded against StrictMode double-triggers
    useEffect(() => {
        if (gameOver || paused) return;
        const alive = new Set(words.map((w) => w.id));
        for (const id of missedIdsRef.current) {
            if (!alive.has(id)) missedIdsRef.current.delete(id);
        }

        words.forEach((w) => {
            if (w.y >= 84 && !missedIdsRef.current.has(w.id)) {
                missedIdsRef.current.add(w.id);
                const { w: cw, h: ch } = sizeRef.current;
                const px = (w.x / 100) * cw;
                const py = (84 / 100) * ch;
                shockwavesRef.current.push({
                    x: px,
                    y: py,
                    r: 8,
                    maxR: 130,
                    color: "#f43f5e",
                    life: 1,
                });
                for (let i = 0; i < 20; i++) {
                    const ang = -Math.PI * Math.random();
                    const spd = 2 + Math.random() * 5.5;
                    particlesRef.current.push({
                        x: px,
                        y: py,
                        vx: Math.cos(ang) * spd,
                        vy: Math.sin(ang) * spd,
                        size: 2 + Math.random() * 3.5,
                        color: i % 2 === 0 ? "#fb7185" : "#fda4af",
                        life: 1,
                        decay: 0.028 + Math.random() * 0.02,
                    });
                }
                flashRef.current = { color: "#f43f5e", alpha: 0.34 };
                popupsRef.current.push({
                    x: px,
                    y: py - 18,
                    vy: -1.3,
                    text: "-1 ԿՅԱՆՔ",
                    color: "#fda4af",
                    size: 16,
                    life: 1,
                });
                onMissWord(w.id);
            }
        });
    }, [words, gameOver, paused, onMissWord]);

    // Shake signal
    useEffect(() => {
        if (!shakeSignal) return;
        setIsShaking(true);
        const id = setTimeout(() => setIsShaking(false), 330);
        return () => clearTimeout(id);
    }, [shakeSignal]);

    // Laser & explosion VFX on hit
    useEffect(() => {
        if (!hitSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        const pos =
            hitSignal.x !== undefined
                ? { x: hitSignal.x, y: hitSignal.y, kind: hitSignal.kind || "normal" }
                : lastWordsMapRef.current.get(hitSignal.wordId);
        if (!pos) return;

        const tx = (pos.x / 100) * cw;
        const ty = (pos.y / 100) * ch;
        const cx = cw * 0.5;
        const cy = ch * 0.92;
        const rad = (Math.atan2(tx - cx, -(ty - cy)) * 180) / Math.PI;
        const clampedRad = (Math.max(-72, Math.min(72, rad)) * Math.PI) / 180;
        const mx = cx + Math.sin(clampedRad) * 32;
        const my = cy - Math.cos(clampedRad) * 32;

        const fxColor = KIND_META[pos.kind]?.color || accentRef.current;

        lasersRef.current.push({
            x1: mx,
            y1: my,
            x2: tx,
            y2: ty,
            color: fxColor,
            width: hitSignal.destroyed ? 5.5 : 3.5,
            life: 1,
        });

        // Muzzle spark
        for (let i = 0; i < 6; i++) {
            const spread = (Math.random() - 0.5) * 1.1;
            const spd = 2.5 + Math.random() * 4;
            particlesRef.current.push({
                x: mx,
                y: my,
                vx: Math.sin(clampedRad + spread) * spd,
                vy: -Math.cos(clampedRad + spread) * spd,
                size: 1.8 + Math.random() * 2.5,
                color: "#ffffff",
                life: 1,
                decay: 0.06,
            });
        }

        // Impact sparks
        const count = hitSignal.destroyed ? (pos.kind === "boss" ? 56 : 26) : 10;
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = (hitSignal.destroyed ? 2.2 : 1.4) + Math.random() * (pos.kind === "boss" ? 8 : 5);
            particlesRef.current.push({
                x: tx,
                y: ty,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: (hitSignal.destroyed ? 2.5 : 1.6) + Math.random() * (pos.kind === "boss" ? 4.5 : 3),
                color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? fxColor : "#fde68a",
                life: 1,
                decay: (hitSignal.destroyed ? 0.02 : 0.045) + Math.random() * 0.02,
            });
        }

        if (hitSignal.destroyed) {
            shockwavesRef.current.push({
                x: tx,
                y: ty,
                r: 6,
                maxR: pos.kind === "boss" ? 210 : 96,
                color: fxColor,
                life: 1,
            });
            if (pos.kind === "boss") {
                shockwavesRef.current.push({
                    x: tx,
                    y: ty,
                    r: 18,
                    maxR: 280,
                    color: "#fbbf24",
                    life: 1,
                });
                flashRef.current = { color: "#fbbf24", alpha: 0.28 };
                playArcadeTone("boss_kill", soundEnabled);
            }
            if (hitSignal.points) {
                popupsRef.current.push({
                    x: tx,
                    y: ty - 14,
                    vy: -1.6,
                    text:
                        hitSignal.mult > 1
                            ? `+${hitSignal.points} ×${hitSignal.mult}`
                            : `+${hitSignal.points}`,
                    color: pos.kind === "boss" ? "#fde68a" : "#ffffff",
                    size: pos.kind === "boss" ? 22 : hitSignal.mult > 1 ? 18 : 16,
                    life: 1,
                });
            }
        }

        setTurretRecoil(true);
        const id = setTimeout(() => setTurretRecoil(false), 90);
        return () => clearTimeout(id);
    }, [hitSignal, soundEnabled]);

    // Bomb chain explosion VFX
    useEffect(() => {
        if (!bombSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        const bx = (bombSignal.x / 100) * cw;
        const by = (bombSignal.y / 100) * ch;

        playArcadeTone("bomb", soundEnabled);
        flashRef.current = { color: "#fb923c", alpha: 0.36 };
        shockwavesRef.current.push({
            x: bx,
            y: by,
            r: 10,
            maxR: Math.max(cw, ch) * 0.9,
            color: "#fb923c",
            life: 1,
        });
        shockwavesRef.current.push({
            x: bx,
            y: by,
            r: 6,
            maxR: Math.max(cw, ch) * 0.65,
            color: "#fde68a",
            life: 1,
        });

        (bombSignal.cleared || []).forEach((item) => {
            const ix = (item.x / 100) * cw;
            const iy = (item.y / 100) * ch;
            lasersRef.current.push({
                x1: bx,
                y1: by,
                x2: ix,
                y2: iy,
                color: "#fb923c",
                width: 3,
                life: 1,
            });
            shockwavesRef.current.push({
                x: ix,
                y: iy,
                r: 4,
                maxR: 92,
                color: "#fbbf24",
                life: 1,
            });
            for (let i = 0; i < 18; i++) {
                const ang = Math.random() * Math.PI * 2;
                const spd = 2 + Math.random() * 6;
                particlesRef.current.push({
                    x: ix,
                    y: iy,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    size: 2.2 + Math.random() * 3.8,
                    color: i % 2 === 0 ? "#fb923c" : "#fde68a",
                    life: 1,
                    decay: 0.022 + Math.random() * 0.018,
                });
            }
        });

        popupsRef.current.push({
            x: bx,
            y: by - 26,
            vy: -1.35,
            text: `💣 ԲՈՒՄ! +${bombSignal.totalPoints}`,
            color: "#fed7aa",
            size: 22,
            life: 1,
        });
    }, [bombSignal, soundEnabled]);

    // Heal / EMP pickup VFX
    useEffect(() => {
        if (!pickupSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        const px = (pickupSignal.x / 100) * cw;
        const py = (pickupSignal.y / 100) * ch;
        const color = pickupSignal.type === "heal" ? "#34d399" : "#38bdf8";

        playArcadeTone(pickupSignal.type, soundEnabled);
        shockwavesRef.current.push({ x: px, y: py, r: 6, maxR: 120, color, life: 1 });
        for (let i = 0; i < 20; i++) {
            particlesRef.current.push({
                x: px + (Math.random() - 0.5) * 40,
                y: py + (Math.random() - 0.5) * 16,
                vx: (Math.random() - 0.5) * 1.4,
                vy: -1.5 - Math.random() * 3.2,
                size: 2 + Math.random() * 3,
                color: i % 2 === 0 ? color : "#ffffff",
                life: 1,
                decay: 0.024,
            });
        }
        popupsRef.current.push({
            x: px,
            y: py - 24,
            vy: -1.45,
            text: pickupSignal.text,
            color: pickupSignal.type === "heal" ? "#6ee7b7" : "#7dd3fc",
            size: 19,
            life: 1,
        });
    }, [pickupSignal, soundEnabled]);

    // EMP cryo shockwave VFX
    useEffect(() => {
        if (!empSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        flashRef.current = { color: "#38bdf8", alpha: 0.34 };
        shockwavesRef.current.push({
            x: cw * 0.5,
            y: ch * 0.9,
            r: 12,
            maxR: Math.max(cw, ch) * 1.25,
            color: "#38bdf8",
            life: 1,
        });
        shockwavesRef.current.push({
            x: cw * 0.5,
            y: ch * 0.9,
            r: 4,
            maxR: Math.max(cw, ch) * 0.9,
            color: "#e0f2fe",
            life: 1,
        });
        popupsRef.current.push({
            x: cw * 0.5,
            y: ch * 0.52,
            vy: -0.9,
            text: "❄️ ՍԱՌԵՑՈՒՄ!",
            color: "#bae6fd",
            size: 24,
            life: 1,
        });
    }, [empSignal]);

    // Main 60fps Canvas VFX & Delta-Time Enemy Tick Loop
    useEffect(() => {
        const arena = arenaRef.current;
        const canvas = canvasRef.current;
        if (!arena || !canvas) return;
        const ctx = canvas.getContext("2d");

        const initStars = (w, h) => {
            starsRef.current = Array.from({ length: 85 }, () => {
                const layer = Math.random();
                return {
                    x: Math.random() * w,
                    y: Math.random() * h,
                    size: layer > 0.8 ? 2.1 : layer > 0.45 ? 1.4 : 0.9,
                    speed: 0.16 + layer * 0.85,
                    alpha: 0.25 + layer * 0.65,
                    twinkle: Math.random() * Math.PI * 2,
                };
            });
        };

        const resize = () => {
            const rect = arena.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            sizeRef.current = { w: rect.width, h: rect.height };
            canvas.width = Math.max(1, Math.floor(rect.width * dpr));
            canvas.height = Math.max(1, Math.floor(rect.height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (!starsRef.current.length) initStars(rect.width, rect.height);
        };

        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(arena);

        let rafId = 0;
        let lastTime = performance.now();
        let tickAcc = 0;

        const render = (now) => {
            const rawDt = now - lastTime;
            lastTime = now;
            const dt = Math.min(100, Math.max(0, rawDt));
            const dtNorm = dt / 16.67;

            const { w, h } = sizeRef.current;
            const st = stateRef.current;
            const frozen = st.isFrozen;
            const accent = accentRef.current;

            // Enemy movement tick (~30Hz, frame-rate independent)
            if (!st.paused && !st.gameOver) {
                tickAcc += dt;
                if (tickAcc >= 32) {
                    onTickEnemies(tickAcc / 16.67);
                    tickAcc = 0;
                }
            }

            ctx.clearRect(0, 0, w, h);

            // Perspective cyber grid on bottom horizon
            const horizonY = h * 0.72;
            ctx.save();
            ctx.strokeStyle = frozen ? "rgba(56, 189, 248, 0.14)" : "rgba(148, 163, 184, 0.08)";
            ctx.lineWidth = 1;
            for (let i = -6; i <= 6; i++) {
                const bx = w * 0.5 + i * (w * 0.13);
                const tx = w * 0.5 + i * (w * 0.055);
                ctx.beginPath();
                ctx.moveTo(tx, horizonY);
                ctx.lineTo(bx, h);
                ctx.stroke();
            }
            for (let r = 0; r < 5; r++) {
                const progress = ((r / 5) + ((now * (frozen ? 0.00008 : 0.00028)) % 0.2)) % 1;
                const gy = horizonY + Math.pow(progress, 1.8) * (h - horizonY);
                ctx.beginPath();
                ctx.moveTo(0, gy);
                ctx.lineTo(w, gy);
                ctx.stroke();
            }
            ctx.restore();

            // Multi-layer starfield
            const starSpeedBoost = 1 + Math.min(2.2, (st.wave - 1) * 0.22);
            starsRef.current.forEach((s) => {
                if (!st.paused) {
                    s.y += s.speed * dtNorm * (frozen ? 0.22 : starSpeedBoost);
                    if (s.y > h + 4) {
                        s.y = -4;
                        s.x = Math.random() * w;
                    }
                    s.twinkle += 0.04 * dtNorm;
                }
                const a = s.alpha * (0.65 + 0.35 * Math.sin(s.twinkle));
                ctx.fillStyle = frozen
                    ? `rgba(186, 230, 253, ${a})`
                    : `rgba(241, 245, 249, ${a})`;
                if (s.speed > 0.7 && !frozen && !st.paused) {
                    ctx.fillRect(s.x, s.y - s.speed * 3, s.size, s.size + s.speed * 4);
                } else {
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            // Targeting laser sight line from turret to locked word
            const locked = st.words.find((item) => item.id === st.activeWordId);
            if (locked && !st.gameOver) {
                const tx = (locked.x / 100) * w;
                const ty = (locked.y / 100) * h;
                const cx = w * 0.5;
                const cy = h * 0.92;
                const rad = (turretAngleRef.current * Math.PI) / 180;
                const mx = cx + Math.sin(rad) * 32;
                const my = cy - Math.cos(rad) * 32;
                const sightColor = KIND_META[locked.kind]?.color || accent;

                ctx.save();
                ctx.setLineDash([6, 8]);
                ctx.lineDashOffset = -(now * 0.08);
                ctx.strokeStyle = sightColor;
                ctx.globalAlpha = 0.42;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(tx, ty);
                ctx.stroke();
                ctx.restore();
            }

            // Shockwaves
            shockwavesRef.current = shockwavesRef.current.filter((sw) => {
                sw.r += (sw.maxR - sw.r) * 0.14 * dtNorm + 1.5 * dtNorm;
                sw.life -= 0.036 * dtNorm;
                if (sw.life <= 0) return false;
                ctx.save();
                ctx.globalAlpha = Math.max(0, sw.life * 0.85);
                ctx.strokeStyle = sw.color;
                ctx.lineWidth = 2.5 * sw.life + 0.8;
                ctx.shadowColor = sw.color;
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                return true;
            });

            // Lasers
            lasersRef.current = lasersRef.current.filter((l) => {
                l.life -= 0.095 * dtNorm;
                if (l.life <= 0) return false;
                ctx.save();
                ctx.lineCap = "round";
                ctx.globalAlpha = Math.max(0, l.life);
                ctx.strokeStyle = l.color;
                ctx.shadowColor = l.color;
                ctx.shadowBlur = 22;
                ctx.lineWidth = l.width * l.life + 2.2;
                ctx.beginPath();
                ctx.moveTo(l.x1, l.y1);
                ctx.lineTo(l.x2, l.y2);
                ctx.stroke();

                // White hot inner core
                ctx.shadowBlur = 6;
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = Math.max(1, l.width * l.life * 0.45);
                ctx.beginPath();
                ctx.moveTo(l.x1, l.y1);
                ctx.lineTo(l.x2, l.y2);
                ctx.stroke();
                ctx.restore();
                return true;
            });

            // Particles
            particlesRef.current = particlesRef.current.filter((p) => {
                p.x += p.vx * dtNorm;
                p.y += p.vy * dtNorm;
                p.vx *= Math.pow(0.95, dtNorm);
                p.vy *= Math.pow(0.95, dtNorm);
                p.vy += 0.06 * dtNorm;
                p.life -= p.decay * dtNorm;
                if (p.life <= 0) return false;
                ctx.save();
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(p.x, p.y, Math.max(0.5, p.size * p.life), 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                return true;
            });

            // Floating combat popups
            popupsRef.current = popupsRef.current.filter((pop) => {
                pop.y += pop.vy * dtNorm;
                pop.life -= 0.018 * dtNorm;
                if (pop.life <= 0) return false;
                ctx.save();
                ctx.globalAlpha = Math.max(0, Math.min(1, pop.life * 1.4));
                ctx.font = `800 ${pop.size}px "Noto Sans Armenian", "Segoe UI", system-ui, sans-serif`;
                ctx.textAlign = "center";
                ctx.lineWidth = 4;
                ctx.strokeStyle = "rgba(4, 7, 18, 0.9)";
                ctx.strokeText(pop.text, pop.x, pop.y);
                ctx.fillStyle = pop.color;
                ctx.shadowColor = pop.color;
                ctx.shadowBlur = 10;
                ctx.fillText(pop.text, pop.x, pop.y);
                ctx.restore();
                return true;
            });

            // Screen flash overlay
            if (flashRef.current.alpha > 0.005) {
                ctx.save();
                ctx.fillStyle = flashRef.current.color;
                ctx.globalAlpha = flashRef.current.alpha;
                ctx.fillRect(0, 0, w, h);
                ctx.restore();
                flashRef.current.alpha *= Math.pow(0.86, dtNorm);
            }

            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => {
            cancelAnimationFrame(rafId);
            ro.disconnect();
        };
    }, [onTickEnemies]);

    // Auto-focus typing input when arena mounts or restarts
    useEffect(() => {
        if (!gameOver && !paused) {
            inputRef.current?.focus();
        }
    }, [gameOver, paused, inputRef]);

    const multiplier = 1 + Math.floor(combo / 10);
    const chargePct = Math.min(100, Math.round((empProgress / 15) * 100));

    return (
        <div
            ref={arenaRef}
            className={[
                "shooter-arena",
                isFrozen ? "is-frozen" : "",
                hasDanger ? "is-danger" : "",
                isShaking ? "is-shaking" : "",
            ].join(" ")}
            onClick={() => inputRef.current?.focus()}
        >
            {/* Hidden input capturing keyboard smoothly */}
            <input
                ref={inputRef}
                type="text"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                onKeyDown={onKeyDown}
                onChange={onChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                aria-label="Կրակոց ռեժիմի տպելու դաշտ"
                style={{
                    position: "absolute",
                    opacity: 0,
                    width: 1,
                    height: 1,
                    pointerEvents: "none",
                }}
            />

            {/* Visual Layers */}
            <canvas ref={canvasRef} className="shooter-canvas" />
            <div className="shooter-scanlines" />
            <div className="shooter-vignette" />
            {isFrozen && <div className="shooter-frost-overlay" />}
            {hasDanger && <div className="shooter-danger-overlay" />}

            {/* Defense Energy Shield Line */}
            <div
                className={`shooter-shield-line ${hasDanger ? "danger" : isFrozen ? "frozen" : ""}`}
            />

            {/* Glass HUD */}
            <div className="shooter-hud" onClick={(e) => e.stopPropagation()}>
                <div className="shooter-hud-group">
                    <div style={{ display: "inline-flex", gap: 3 }}>
                        {[0, 1, 2].map((idx) => (
                            <span
                                key={idx}
                                className={`shooter-life ${idx < lives ? `active ${lives === 1 ? "critical" : ""}` : "empty"
                                    }`}
                            >
                                <HeartIcon />
                            </span>
                        ))}
                    </div>
                    <span className="shooter-wave-badge">ԱԼԻՔ {wave}</span>
                    {bestScore > 0 && (
                        <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>
                            🏆 {bestScore}
                        </span>
                    )}
                </div>

                <div className="shooter-hud-group">
                    <button
                        type="button"
                        className={`shooter-emp-btn ${empCharges > 0 ? "ready" : ""}`}
                        disabled={empCharges <= 0 || gameOver || paused}
                        onClick={() => {
                            onTriggerEmp();
                            inputRef.current?.focus();
                        }}
                        title="EMP սառեցում (Enter կամ Space)"
                    >
                        <span>❄️ EMP</span>
                        <span className="shooter-emp-cells">
                            {[0, 1, 2].map((idx) => (
                                <span
                                    key={idx}
                                    className={`shooter-emp-cell ${idx < empCharges ? "filled" : ""}`}
                                />
                            ))}
                        </span>
                    </button>
                    <div className="shooter-charge-track" title={`Հաջորդ EMP՝ ${empProgress}/15`}>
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
                    <button
                        type="button"
                        className="shooter-icon-btn"
                        onClick={() => {
                            onTogglePause?.();
                            setTimeout(() => inputRef.current?.focus(), 0);
                        }}
                        title="Դադար (Tab)"
                        aria-label="Դադար"
                    >
                        {paused ? "▶" : "⏸"}
                    </button>
                </div>
            </div>

            {/* Wave Banner */}
            {waveBanner && (
                <div
                    key={waveBanner.id}
                    className={`shooter-wave-banner ${waveBanner.isBoss ? "is-boss" : ""}`}
                >
                    <div
                        style={{
                            fontSize: 11,
                            fontWeight: 800,
                            letterSpacing: "0.22em",
                            color: waveBanner.isBoss ? "#fda4af" : "var(--accent)",
                        }}
                    >
                        {waveBanner.isBoss ? "⚠️ ՎՏԱՆԳ · ԲՈՍՍԻ ԱԼԻՔ" : "ՆՈՐ ԱԼԻՔ"}
                    </div>
                    <div
                        style={{
                            fontSize: 28,
                            fontWeight: 900,
                            color: "#ffffff",
                            letterSpacing: "0.08em",
                        }}
                    >
                        ԱԼԻՔ {waveBanner.wave}
                    </div>
                </div>
            )}

            {/* Falling Enemy Word Pods */}
            {words.map((word) => {
                const isLocked = word.id === activeWordId;
                const kind = word.kind || "normal";
                const isDanger = word.y >= 68;
                const meta = KIND_META[kind];
                const typedPart = word.text.slice(0, word.typedCount);
                const nextLetter = word.text[word.typedCount] || "";
                const restPart = word.text.slice(word.typedCount + 1);
                const hpPct = Math.max(
                    0,
                    Math.round(((word.text.length - word.typedCount) / word.text.length) * 100)
                );

                return (
                    <div
                        key={word.id}
                        className={[
                            "shooter-word",
                            kind !== "normal" ? `kind-${kind}` : "",
                            isLocked ? "is-locked" : "",
                            isDanger ? "is-danger" : "",
                            isFrozen ? "is-frozen" : "",
                        ].join(" ")}
                        style={{
                            left: `${word.x}%`,
                            top: `${word.y}%`,
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onLockWord?.(word.id);
                            inputRef.current?.focus();
                        }}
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
                );
            })}

            {/* Rotating Turret Ship */}
            <TurretShip angle={turretAngle} recoil={turretRecoil} muzzleColor={muzzleColor} />

            {/* Bottom Controls Hint */}
            <div className="shooter-hint-bar">
                <span>
                    <span className="shooter-kbd">Esc</span> բաց թողնել թիրախը •{" "}
                    <span className="shooter-kbd">Enter</span>/<span className="shooter-kbd">Space</span>{" "}
                    EMP • <span className="shooter-kbd">Tab</span> դադար
                </span>
                {!isFocused && !gameOver && !paused ? (
                    <span style={{ color: "#fde68a", fontWeight: 700 }}>
                        ● Սեղմիր էկրանին՝ տպելու համար
                    </span>
                ) : (
                    <span>{lang === "hy" ? "ՀԱՅ ռեժիմ" : "ENG ռեժիմ"} • Ամեն 15 կոմբո = +1 EMP</span>
                )}
            </div>

            {/* Pause Overlay */}
            {paused && !gameOver && (
                <div className="shooter-overlay" onClick={(e) => e.stopPropagation()}>
                    <div className="shooter-modal">
                        <div style={{ fontSize: 24, fontWeight: 900, color: "var(--accent)" }}>
                            ⏸ ԴԱԴԱՐ
                        </div>
                        <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                            Ալիք {wave} • Միավոր՝ {score.toLocaleString()}
                        </div>
                        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                            <button
                                className="helios-btn active"
                                onClick={() => {
                                    onTogglePause?.();
                                    setTimeout(() => inputRef.current?.focus(), 0);
                                }}
                            >
                                Շարունակել
                            </button>
                            <button className="helios-btn" onClick={onRestart}>
                                Սկսել նորից
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Arcade Game Over Overlay */}
            {gameOver && (
                <div className="shooter-overlay" onClick={(e) => e.stopPropagation()}>
                    <div className="shooter-modal">
                        <div style={{ fontSize: 24, fontWeight: 900, color: isNewRecord ? "#fde68a" : "#fda4af" }}>
                            {isNewRecord ? "🏆 ՆՈՐ ՌԵԿՈՐԴ!" : "💥 ՎԱՀԱՆԸ ՔԱՆԴՎԵՑ"}
                        </div>

                        <div className="shooter-stat-grid">
                            <div className="shooter-stat-card">
                                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Միավոր</span>
                                <strong className="mono" style={{ fontSize: 22, color: "var(--accent)" }}>
                                    {score.toLocaleString()}
                                </strong>
                                <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                                    Լավագույն՝ {bestScore.toLocaleString()}
                                </span>
                            </div>

                            <div className="shooter-stat-card">
                                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Ալիք</span>
                                <strong className="mono" style={{ fontSize: 22, color: "#38bdf8" }}>
                                    {wave}
                                </strong>
                                <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                                    Լավագույն՝ {bestWave}
                                </span>
                            </div>

                            <div className="shooter-stat-card">
                                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Ոչնչացված</span>
                                <strong className="mono" style={{ fontSize: 22, color: "#34d399" }}>
                                    {destroyedCount}
                                </strong>
                                <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>բառեր</span>
                            </div>

                            <div className="shooter-stat-card">
                                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Անսխալ շարք</span>
                                <strong className="mono" style={{ fontSize: 22, color: "#fde68a" }}>
                                    {maxCombo}x
                                </strong>
                                <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>առավելագույն կոմբո</span>
                            </div>
                        </div>

                        <button
                            className="helios-btn active"
                            style={{ padding: "11px 22px", fontSize: 14, fontWeight: 700 }}
                            onClick={onRestart}
                        >
                            ↻ Խաղալ նորից
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}