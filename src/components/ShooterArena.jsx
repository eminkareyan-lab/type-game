import { useEffect, useRef, useState } from "react";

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

        if (type === "start") {
            tone(392, 523, 0.14, "triangle", 0.08, 0);
            tone(523, 784, 0.22, "sine", 0.08, 0.08);
        } else if (type === "heal") {
            tone(523, 523, 0.14, "triangle", 0.085, 0);
            tone(659, 659, 0.16, "triangle", 0.085, 0.07);
            tone(784, 987, 0.24, "sine", 0.085, 0.14);
        } else if (type === "emp") {
            tone(880, 1174, 0.14, "sine", 0.07, 0);
            tone(1174, 1568, 0.2, "triangle", 0.07, 0.06);
        } else if (type === "bomb") {
            tone(160, 38, 0.45, "sawtooth", 0.12, 0);
            tone(95, 28, 0.5, "square", 0.075, 0.02);
        } else if (type === "boss_kill") {
            [392, 494, 587, 784, 1046].forEach((f, idx) => {
                tone(f, f * 1.02, 0.22, "triangle", 0.08, idx * 0.065);
            });
        } else if (type === "wave") {
            tone(440, 554, 0.16, "sine", 0.065, 0);
            tone(659, 880, 0.26, "triangle", 0.075, 0.09);
        } else if (type === "boss_wave") {
            tone(146, 130, 0.34, "sawtooth", 0.08, 0);
            tone(110, 92, 0.44, "sawtooth", 0.085, 0.16);
        } else if (type === "danger") {
            tone(700, 600, 0.09, "sine", 0.03, 0);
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

const MAX_PARTICLES = 120;

function HeartIcon() {
    return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
    );
}

function TurretShip({ shipRef, muzzleColor }) {
    return (
        <div className="shooter-turret-wrap">
            <div className="shooter-turret-base" />
            <svg
                ref={shipRef}
                className="shooter-turret-ship"
                viewBox="0 0 80 80"
                style={{ transform: "rotate(0deg) translateY(0px)" }}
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

                <path
                    d="M40 16 L68 58 L54 62 L40 44 L26 62 L12 58 Z"
                    fill="#1e293b"
                    stroke={muzzleColor}
                    strokeWidth="1.5"
                />
                <path d="M22 50 L28 57" stroke={muzzleColor} strokeWidth="2.4" strokeLinecap="round" />
                <path d="M58 50 L52 57" stroke={muzzleColor} strokeWidth="2.4" strokeLinecap="round" />

                <rect x="33" y="4" width="4" height="22" rx="2" fill="#cbd5e1" />
                <rect x="43" y="4" width="4" height="22" rx="2" fill="#cbd5e1" />
                <circle cx="35" cy="5" r="2.2" fill={muzzleColor} />
                <circle cx="45" cy="5" r="2.2" fill={muzzleColor} />

                <path
                    d="M40 10 L51 44 L46 64 L34 64 L29 44 Z"
                    fill="url(#heliosHull)"
                    stroke="rgba(255,255,255,0.5)"
                    strokeWidth="1"
                />
                <ellipse cx="40" cy="36" rx="5.5" ry="11" fill="url(#heliosCore)" />
                <path d="M35 64 L40 77 L45 64 Z" fill={muzzleColor} opacity="0.82" />
            </svg>
        </div>
    );
}

export default function ShooterArena({
    words = [],
    enemyPosRef,
    roundId = 0,
    lang = "hy",
    phoneticInput = true,
    themeId,
    activeWordId = null,
    lives = 3,
    score = 0,
    wave = 1,
    combo = 0,
    maxCombo = 0,
    destroyedCount = 0,
    bestScore = 0,
    bestWave = 1,
    isNewRecord = false,
    empCharges = 0,
    empProgress = 0,
    isFrozen = false,
    freezeUntil = 0,
    started = false,
    paused = false,
    gameOver = false,
    soundEnabled = true,
    kbWarning = "",
    hitSignal = null,
    bombSignal = null,
    pickupSignal = null,
    shakeSignal = 0,
    empSignal = 0,
    onStart,
    onTriggerEmp,
    onTogglePause,
    onLockWord,
    inputRef,
    onKeyDown,
    onChange,
    onRestart,
    onMissWord,
    onRequestSpawn,
}) {
    const localPosRef = useRef(new Map());
    const posRef = enemyPosRef || localPosRef;

    const arenaRef = useRef(null);
    const canvasRef = useRef(null);
    const shieldLineRef = useRef(null);
    const dangerOverlayRef = useRef(null);
    const turretShipRef = useRef(null);
    const startBtnRef = useRef(null);
    const slotElsRef = useRef(new Map());
    const cardElsRef = useRef(new Map());

    const [isFocused, setIsFocused] = useState(true);
    const [isShaking, setIsShaking] = useState(false);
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
    const recoilUntilRef = useRef(0);
    const missedIdsRef = useRef(new Set());
    const lastSpawnReqRef = useRef(0);
    const prevWaveRef = useRef(wave);
    const prevActiveIdRef = useRef(activeWordId);
    const lastDangerPingRef = useRef(0);

    const stateRef = useRef({
        words,
        activeWordId,
        started,
        paused,
        gameOver,
        wave,
        freezeUntil,
        soundEnabled,
    });

    stateRef.current = {
        words,
        activeWordId,
        started,
        paused,
        gameOver,
        wave,
        freezeUntil,
        soundEnabled,
    };

    const callbacksRef = useRef({ onMissWord, onRequestSpawn });
    callbacksRef.current = { onMissWord, onRequestSpawn };

    const lockedWord = words.find((w) => w.id === activeWordId) || null;
    const muzzleColor = lockedWord
        ? KIND_META[lockedWord.kind]?.color || accentRef.current
        : accentRef.current;

    const pushParticles = (list) => {
        const arr = particlesRef.current;
        for (let i = 0; i < list.length; i++) {
            arr.push(list[i]);
        }
        if (arr.length > MAX_PARTICLES) {
            arr.splice(0, arr.length - MAX_PARTICLES);
        }
    };

    useEffect(() => {
        missedIdsRef.current.clear();
        lasersRef.current = [];
        particlesRef.current = [];
        shockwavesRef.current = [];
        popupsRef.current = [];
        flashRef.current.alpha = 0;
        lastSpawnReqRef.current = 0;
        turretAngleRef.current = 0;
        prevWaveRef.current = 1;
        setWaveBanner(null);
        if (arenaRef.current) arenaRef.current.classList.remove("is-danger");
        if (shieldLineRef.current) shieldLineRef.current.classList.remove("danger");
        if (dangerOverlayRef.current) dangerOverlayRef.current.classList.remove("active");
        if (turretShipRef.current) {
            turretShipRef.current.style.transform = "rotate(0deg) translateY(0px)";
        }
    }, [roundId]);

    useEffect(() => {
        const map = posRef.current;
        const alive = new Set();
        words.forEach((w) => {
            alive.add(w.id);
            if (!map.has(w.id)) {
                map.set(w.id, {
                    x: w.x,
                    y: w.y,
                    speed: w.speed,
                    kind: w.kind || "normal",
                });
            }
        });
        for (const id of map.keys()) {
            if (!alive.has(id)) map.delete(id);
        }
        for (const id of missedIdsRef.current) {
            if (!alive.has(id)) missedIdsRef.current.delete(id);
        }
    }, [words, posRef]);

    useEffect(() => {
        if (!arenaRef.current) return;
        const raw = getComputedStyle(arenaRef.current).getPropertyValue("--accent").trim();
        if (raw) accentRef.current = raw;
    }, [themeId, gameOver, started]);

    useEffect(() => {
        if (prevActiveIdRef.current && !activeWordId && started && !gameOver) {
            playArcadeTone("unlock", soundEnabled);
        }
        prevActiveIdRef.current = activeWordId;
    }, [activeWordId, started, gameOver, soundEnabled]);

    useEffect(() => {
        if (started && wave > prevWaveRef.current && !gameOver) {
            const isBossWave = wave % 3 === 0;
            setWaveBanner({ id: Date.now(), wave, isBoss: isBossWave });
            playArcadeTone(isBossWave ? "boss_wave" : "wave", soundEnabled);
            const t = setTimeout(() => setWaveBanner(null), 1900);
            prevWaveRef.current = wave;
            return () => clearTimeout(t);
        }
        if (wave < prevWaveRef.current) {
            prevWaveRef.current = wave;
        }
    }, [wave, started, gameOver, soundEnabled]);

    useEffect(() => {
        if (!shakeSignal) return;
        setIsShaking(true);
        const id = setTimeout(() => setIsShaking(false), 310);
        return () => clearTimeout(id);
    }, [shakeSignal]);

    useEffect(() => {
        if (!hitSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        const tx = (hitSignal.x / 100) * cw;
        const ty = (hitSignal.y / 100) * ch;
        const cx = cw * 0.5;
        const cy = ch * 0.92;
        const deg = (Math.atan2(tx - cx, -(ty - cy)) * 180) / Math.PI;
        const clampedDeg = Math.max(-72, Math.min(72, deg));
        const rad = (clampedDeg * Math.PI) / 180;
        const mx = cx + Math.sin(rad) * 32;
        const my = cy - Math.cos(rad) * 32;

        turretAngleRef.current = clampedDeg;
        recoilUntilRef.current = performance.now() + 95;

        const fxColor = KIND_META[hitSignal.kind]?.color || accentRef.current;

        lasersRef.current.push({
            x1: mx,
            y1: my,
            x2: tx,
            y2: ty,
            color: fxColor,
            width: hitSignal.destroyed ? 4.5 : 3,
            life: 1,
        });

        const batch = [];
        for (let i = 0; i < 4; i++) {
            const spread = (Math.random() - 0.5) * 0.9;
            const spd = 2.6 + Math.random() * 3.8;
            batch.push({
                x: mx,
                y: my,
                vx: Math.sin(rad + spread) * spd,
                vy: -Math.cos(rad + spread) * spd,
                size: 2.2,
                color: "#ffffff",
                life: 1,
                decay: 0.08,
            });
        }

        const count = hitSignal.destroyed ? (hitSignal.kind === "boss" ? 34 : 18) : 7;
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd =
                (hitSignal.destroyed ? 2 : 1.3) + Math.random() * (hitSignal.kind === "boss" ? 7 : 4.6);
            batch.push({
                x: tx,
                y: ty,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: (hitSignal.destroyed ? 2.6 : 1.8) + Math.random() * 2.5,
                color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? fxColor : "#fde68a",
                life: 1,
                decay: (hitSignal.destroyed ? 0.025 : 0.05) + Math.random() * 0.02,
            });
        }
        pushParticles(batch);

        if (hitSignal.destroyed) {
            shockwavesRef.current.push({
                x: tx,
                y: ty,
                r: 6,
                maxR: hitSignal.kind === "boss" ? 190 : 88,
                color: fxColor,
                life: 1,
            });
            if (hitSignal.kind === "boss") {
                shockwavesRef.current.push({
                    x: tx,
                    y: ty,
                    r: 16,
                    maxR: 250,
                    color: "#fbbf24",
                    life: 1,
                });
                flashRef.current = { color: "#fbbf24", alpha: 0.24 };
                playArcadeTone("boss_kill", stateRef.current.soundEnabled);
            }
            if (hitSignal.points) {
                popupsRef.current.push({
                    x: tx,
                    y: ty - 14,
                    vy: -1.5,
                    text:
                        hitSignal.mult > 1
                            ? `+${hitSignal.points} ×${hitSignal.mult}`
                            : `+${hitSignal.points}`,
                    color: hitSignal.kind === "boss" ? "#fde68a" : "#ffffff",
                    size: hitSignal.kind === "boss" ? 21 : hitSignal.mult > 1 ? 18 : 15,
                    life: 1,
                });
            }
        }
    }, [hitSignal]);

    useEffect(() => {
        if (!bombSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        const bx = (bombSignal.x / 100) * cw;
        const by = (bombSignal.y / 100) * ch;

        playArcadeTone("bomb", stateRef.current.soundEnabled);
        flashRef.current = { color: "#fb923c", alpha: 0.3 };
        shockwavesRef.current.push({
            x: bx,
            y: by,
            r: 10,
            maxR: Math.max(cw, ch) * 0.85,
            color: "#fb923c",
            life: 1,
        });

        const batch = [];
        (bombSignal.cleared || []).forEach((item) => {
            const ix = (item.x / 100) * cw;
            const iy = (item.y / 100) * ch;
            lasersRef.current.push({
                x1: bx,
                y1: by,
                x2: ix,
                y2: iy,
                color: "#fb923c",
                width: 2.8,
                life: 1,
            });
            shockwavesRef.current.push({ x: ix, y: iy, r: 4, maxR: 80, color: "#fbbf24", life: 1 });
            for (let i = 0; i < 12; i++) {
                const ang = Math.random() * Math.PI * 2;
                const spd = 2 + Math.random() * 5.2;
                batch.push({
                    x: ix,
                    y: iy,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    size: 2.5 + Math.random() * 2.8,
                    color: i % 2 === 0 ? "#fb923c" : "#fde68a",
                    life: 1,
                    decay: 0.026 + Math.random() * 0.018,
                });
            }
        });
        pushParticles(batch);

        popupsRef.current.push({
            x: bx,
            y: by - 24,
            vy: -1.35,
            text: `💣 ԲՈՒՄ! +${bombSignal.totalPoints}`,
            color: "#fed7aa",
            size: 21,
            life: 1,
        });
    }, [bombSignal]);

    useEffect(() => {
        if (!pickupSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        const px = (pickupSignal.x / 100) * cw;
        const py = (pickupSignal.y / 100) * ch;
        const color = pickupSignal.type === "heal" ? "#34d399" : "#38bdf8";

        playArcadeTone(pickupSignal.type, stateRef.current.soundEnabled);
        shockwavesRef.current.push({ x: px, y: py, r: 6, maxR: 110, color, life: 1 });
        const batch = [];
        for (let i = 0; i < 14; i++) {
            batch.push({
                x: px + (Math.random() - 0.5) * 36,
                y: py + (Math.random() - 0.5) * 14,
                vx: (Math.random() - 0.5) * 1.3,
                vy: -1.5 - Math.random() * 3,
                size: 2.2 + Math.random() * 2,
                color: i % 2 === 0 ? color : "#ffffff",
                life: 1,
                decay: 0.028,
            });
        }
        pushParticles(batch);
        popupsRef.current.push({
            x: px,
            y: py - 24,
            vy: -1.4,
            text: pickupSignal.text,
            color: pickupSignal.type === "heal" ? "#6ee7b7" : "#7dd3fc",
            size: 18,
            life: 1,
        });
    }, [pickupSignal]);

    useEffect(() => {
        if (!empSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        flashRef.current = { color: "#38bdf8", alpha: 0.28 };
        shockwavesRef.current.push({
            x: cw * 0.5,
            y: ch * 0.9,
            r: 12,
            maxR: Math.max(cw, ch) * 1.15,
            color: "#38bdf8",
            life: 1,
        });
        popupsRef.current.push({
            x: cw * 0.5,
            y: ch * 0.52,
            vy: -0.9,
            text: "❄️ ՍԱՌԵՑՈՒՄ!",
            color: "#bae6fd",
            size: 23,
            life: 1,
        });
    }, [empSignal]);

    useEffect(() => {
        const arena = arenaRef.current;
        const canvas = canvasRef.current;
        if (!arena || !canvas) return;
        const ctx = canvas.getContext("2d", { alpha: true });

        const initStars = (w, h) => {
            starsRef.current = Array.from({ length: 55 }, () => {
                const layer = Math.random();
                return {
                    x: Math.random() * w,
                    y: Math.random() * h,
                    size: layer > 0.78 ? 2 : layer > 0.4 ? 1.4 : 1,
                    speed: 0.14 + layer * 0.72,
                    alpha: 0.25 + layer * 0.62,
                    twinkle: Math.random() * Math.PI * 2,
                };
            });
        };

        const resize = () => {
            const rect = arena.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
        let prevDanger = false;

        const render = (now) => {
            const dt = Math.min(50, Math.max(0, now - lastTime));
            lastTime = now;
            const dtNorm = dt / 16.67;

            const { w, h } = sizeRef.current;
            const st = stateRef.current;
            const nowMs = Date.now();
            const activePlay = st.started && !st.paused && !st.gameOver;
            const frozen = activePlay && nowMs < st.freezeUntil;
            const accent = accentRef.current;
            const posMap = posRef.current;

            let anyDanger = false;
            let hasBoss = false;
            let topMostY = 100;
            let lockedPos = null;

            if (st.started && posMap) {
                const factor = (frozen ? 0.24 : 1) * dtNorm;
                for (let i = 0; i < st.words.length; i++) {
                    const word = st.words[i];
                    let pos = posMap.get(word.id);
                    if (!pos) {
                        pos = { x: word.x, y: word.y, speed: word.speed, kind: word.kind || "normal" };
                        posMap.set(word.id, pos);
                    }

                    if (activePlay) {
                        pos.y += pos.speed * factor;
                    }

                    if (pos.kind === "boss") hasBoss = true;
                    if (pos.y < topMostY) topMostY = pos.y;
                    if (pos.y >= 68 && !st.gameOver) anyDanger = true;
                    if (word.id === st.activeWordId) lockedPos = pos;

                    const slotEl = slotElsRef.current.get(word.id);
                    if (slotEl) {
                        const py = (pos.y / 100) * h;
                        slotEl.style.transform = `translate3d(-50%, ${py.toFixed(1)}px, 0) translateY(-50%)`;
                    }

                    const cardEl = cardElsRef.current.get(word.id);
                    if (cardEl) {
                        const inDanger = pos.y >= 68;
                        if (inDanger !== cardEl.classList.contains("is-danger")) {
                            cardEl.classList.toggle("is-danger", inDanger);
                        }
                    }

                    if (activePlay && pos.y >= 84 && !missedIdsRef.current.has(word.id)) {
                        missedIdsRef.current.add(word.id);
                        const px = (pos.x / 100) * w;
                        const py = 0.84 * h;
                        shockwavesRef.current.push({
                            x: px,
                            y: py,
                            r: 8,
                            maxR: 120,
                            color: "#f43f5e",
                            life: 1,
                        });
                        const batch = [];
                        for (let k = 0; k < 14; k++) {
                            const ang = -Math.PI * Math.random();
                            const spd = 2 + Math.random() * 4.8;
                            batch.push({
                                x: px,
                                y: py,
                                vx: Math.cos(ang) * spd,
                                vy: Math.sin(ang) * spd,
                                size: 2.2 + Math.random() * 2.5,
                                color: k % 2 === 0 ? "#fb7185" : "#fda4af",
                                life: 1,
                                decay: 0.032,
                            });
                        }
                        pushParticles(batch);
                        flashRef.current = { color: "#f43f5e", alpha: 0.28 };
                        popupsRef.current.push({
                            x: px,
                            y: py - 18,
                            vy: -1.3,
                            text: "-1 ԿՅԱՆՔ",
                            color: "#fda4af",
                            size: 16,
                            life: 1,
                        });
                        callbacksRef.current.onMissWord?.(word.id);
                    }
                }

                if (activePlay) {
                    const maxCount = hasBoss ? 2 : Math.min(5, 2 + Math.floor(st.wave / 2));
                    if (st.words.length < maxCount && topMostY > 24 && now - lastSpawnReqRef.current > 350) {
                        lastSpawnReqRef.current = now;
                        callbacksRef.current.onRequestSpawn?.();
                    }
                }
            }

            if (anyDanger !== prevDanger) {
                prevDanger = anyDanger;
                arena.classList.toggle("is-danger", anyDanger);
                shieldLineRef.current?.classList.toggle("danger", anyDanger);
                dangerOverlayRef.current?.classList.toggle("active", anyDanger);
            }
            if (activePlay && anyDanger && nowMs - lastDangerPingRef.current > 2000) {
                lastDangerPingRef.current = nowMs;
                playArcadeTone("danger", st.soundEnabled);
            }

            if (lockedPos && activePlay) {
                const tx = (lockedPos.x / 100) * w;
                const ty = (lockedPos.y / 100) * h;
                const targetDeg = Math.max(
                    -72,
                    Math.min(72, (Math.atan2(tx - w * 0.5, -(ty - h * 0.92)) * 180) / Math.PI)
                );
                turretAngleRef.current += (targetDeg - turretAngleRef.current) * Math.min(1, 0.28 * dtNorm);
            }
            if (turretShipRef.current) {
                const recoilY = now < recoilUntilRef.current ? 5.5 : 0;
                turretShipRef.current.style.transform = `rotate(${turretAngleRef.current.toFixed(1)}deg) translateY(${recoilY}px)`;
            }

            ctx.clearRect(0, 0, w, h);

            const horizonY = h * 0.72;
            ctx.strokeStyle = frozen ? "rgba(56, 189, 248, 0.14)" : "rgba(148, 163, 184, 0.08)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = -5; i <= 5; i++) {
                ctx.moveTo(w * 0.5 + i * (w * 0.06), horizonY);
                ctx.lineTo(w * 0.5 + i * (w * 0.145), h);
            }
            const gridPhase = (now * (frozen ? 0.00007 : st.paused ? 0 : 0.00024)) % 0.25;
            for (let r = 0; r < 4; r++) {
                const p = (r / 4 + gridPhase) % 1;
                const gy = horizonY + p * p * (h - horizonY);
                ctx.moveTo(0, gy);
                ctx.lineTo(w, gy);
            }
            ctx.stroke();

            const starBoost = !st.started ? 0.5 : 1 + Math.min(1.8, (st.wave - 1) * 0.18);
            for (let i = 0; i < starsRef.current.length; i++) {
                const s = starsRef.current[i];
                if (!st.paused) {
                    s.y += s.speed * dtNorm * (frozen ? 0.2 : starBoost);
                    if (s.y > h + 4) {
                        s.y = -4;
                        s.x = Math.random() * w;
                    }
                    s.twinkle += 0.035 * dtNorm;
                }
                const a = s.alpha * (0.68 + 0.32 * Math.sin(s.twinkle));
                ctx.fillStyle = frozen
                    ? `rgba(186, 230, 253, ${a.toFixed(2)})`
                    : `rgba(241, 245, 249, ${a.toFixed(2)})`;
                ctx.fillRect(s.x, s.y, s.size, s.speed > 0.65 && st.started && !frozen ? s.size + 3 : s.size);
            }

            if (lockedPos && activePlay) {
                const tx = (lockedPos.x / 100) * w;
                const ty = (lockedPos.y / 100) * h;
                const rad = (turretAngleRef.current * Math.PI) / 180;
                const mx = w * 0.5 + Math.sin(rad) * 32;
                const my = h * 0.92 - Math.cos(rad) * 32;
                const sightColor = KIND_META[lockedPos.kind]?.color || accent;

                ctx.save();
                ctx.setLineDash([6, 8]);
                ctx.lineDashOffset = -(now * 0.075);
                ctx.strokeStyle = sightColor;
                ctx.globalAlpha = 0.44;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(tx, ty);
                ctx.stroke();
                ctx.restore();
            }

            const sws = shockwavesRef.current;
            for (let i = sws.length - 1; i >= 0; i--) {
                const sw = sws[i];
                sw.r += (sw.maxR - sw.r) * 0.14 * dtNorm + 1.5 * dtNorm;
                sw.life -= 0.04 * dtNorm;
                if (sw.life <= 0) {
                    sws.splice(i, 1);
                    continue;
                }
                ctx.strokeStyle = sw.color;
                ctx.globalAlpha = Math.max(0, sw.life * 0.28);
                ctx.lineWidth = 7 * sw.life + 1;
                ctx.beginPath();
                ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
                ctx.stroke();

                ctx.globalAlpha = Math.max(0, sw.life * 0.88);
                ctx.lineWidth = 2 * sw.life + 0.8;
                ctx.beginPath();
                ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
                ctx.stroke();
            }

            const lzs = lasersRef.current;
            ctx.lineCap = "round";
            for (let i = lzs.length - 1; i >= 0; i--) {
                const l = lzs[i];
                l.life -= 0.1 * dtNorm;
                if (l.life <= 0) {
                    lzs.splice(i, 1);
                    continue;
                }
                ctx.strokeStyle = l.color;
                ctx.globalAlpha = l.life * 0.25;
                ctx.lineWidth = l.width * 3.8 * l.life + 4;
                ctx.beginPath();
                ctx.moveTo(l.x1, l.y1);
                ctx.lineTo(l.x2, l.y2);
                ctx.stroke();

                ctx.globalAlpha = l.life * 0.82;
                ctx.lineWidth = l.width * 1.4 * l.life + 1.5;
                ctx.beginPath();
                ctx.moveTo(l.x1, l.y1);
                ctx.lineTo(l.x2, l.y2);
                ctx.stroke();

                ctx.strokeStyle = "#ffffff";
                ctx.globalAlpha = l.life;
                ctx.lineWidth = Math.max(1, l.width * 0.55 * l.life);
                ctx.beginPath();
                ctx.moveTo(l.x1, l.y1);
                ctx.lineTo(l.x2, l.y2);
                ctx.stroke();
            }

            const pts = particlesRef.current;
            const damp = Math.pow(0.94, dtNorm);
            for (let i = pts.length - 1; i >= 0; i--) {
                const p = pts[i];
                p.x += p.vx * dtNorm;
                p.y += p.vy * dtNorm;
                p.vx *= damp;
                p.vy = p.vy * damp + 0.055 * dtNorm;
                p.life -= p.decay * dtNorm;
                if (p.life <= 0) {
                    pts.splice(i, 1);
                    continue;
                }
                const sz = Math.max(1, p.size * p.life);
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
            }

            const pops = popupsRef.current;
            if (pops.length) {
                ctx.textAlign = "center";
                ctx.lineWidth = 3.5;
                ctx.strokeStyle = "rgba(4, 7, 18, 0.92)";
                for (let i = pops.length - 1; i >= 0; i--) {
                    const pop = pops[i];
                    pop.y += pop.vy * dtNorm;
                    pop.life -= 0.02 * dtNorm;
                    if (pop.life <= 0) {
                        pops.splice(i, 1);
                        continue;
                    }
                    ctx.globalAlpha = Math.max(0, Math.min(1, pop.life * 1.4));
                    ctx.font = `800 ${pop.size}px "Noto Sans Armenian", "Segoe UI", system-ui, sans-serif`;
                    ctx.strokeText(pop.text, pop.x, pop.y);
                    ctx.fillStyle = pop.color;
                    ctx.fillText(pop.text, pop.x, pop.y);
                }
            }

            if (flashRef.current.alpha > 0.008) {
                ctx.globalAlpha = flashRef.current.alpha;
                ctx.fillStyle = flashRef.current.color;
                ctx.fillRect(0, 0, w, h);
                flashRef.current.alpha *= Math.pow(0.84, dtNorm);
            }

            ctx.globalAlpha = 1;
            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => {
            cancelAnimationFrame(rafId);
            ro.disconnect();
        };
    }, [posRef]);

    useEffect(() => {
        if (started && !gameOver && !paused) {
            inputRef?.current?.focus();
        } else if (!started && !gameOver) {
            startBtnRef.current?.focus();
        }
    }, [started, gameOver, paused, inputRef]);

    const handleStartClick = () => {
        playArcadeTone("start", soundEnabled);
        if (onStart) onStart();
        else onRestart?.();
        setTimeout(() => inputRef?.current?.focus(), 0);
    };

    const multiplier = 1 + Math.floor(combo / 10);
    const chargePct = Math.min(100, Math.round((empProgress / 15) * 100));

    return (
        <div
            ref={arenaRef}
            className={[
                "shooter-arena",
                isFrozen ? "is-frozen" : "",
                isShaking ? "is-shaking" : "",
            ].join(" ")}
            onClick={() => {
                if (started && !paused && !gameOver) inputRef?.current?.focus();
            }}
        >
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

            <canvas ref={canvasRef} className="shooter-canvas" />
            <div className="shooter-vignette" />
            {isFrozen && <div className="shooter-frost-overlay" />}
            <div ref={dangerOverlayRef} className="shooter-danger-overlay" />

            <div
                ref={shieldLineRef}
                className={`shooter-shield-line ${isFrozen ? "frozen" : ""}`}
            />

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
                        disabled={empCharges <= 0 || !started || gameOver || paused}
                        onClick={() => {
                            onTriggerEmp?.();
                            inputRef?.current?.focus();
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
                    {started && !gameOver && (
                        <button
                            type="button"
                            className="shooter-icon-btn"
                            onClick={() => {
                                onTogglePause?.();
                                setTimeout(() => inputRef?.current?.focus(), 0);
                            }}
                            title="Դադար (Tab)"
                            aria-label="Դադար"
                        >
                            {paused ? "▶" : "⏸"}
                        </button>
                    )}
                </div>
            </div>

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

            {started &&
                words.map((word) => {
                    const isLocked = word.id === activeWordId;
                    const kind = word.kind || "normal";
                    const meta = KIND_META[kind];
                    const livePos = posRef.current.get(word.id);
                    const initY = livePos ? livePos.y : word.y;
                    const initPy = (initY / 100) * sizeRef.current.h;
                    const isDangerInit = initY >= 68;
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
                            ref={(el) => {
                                if (el) slotElsRef.current.set(word.id, el);
                                else slotElsRef.current.delete(word.id);
                            }}
                            className={`shooter-word-slot ${isLocked ? "is-locked" : ""}`}
                            style={{
                                left: `${word.x}%`,
                                transform: `translate3d(-50%, ${initPy.toFixed(1)}px, 0) translateY(-50%)`,
                            }}
                        >
                            <div
                                ref={(el) => {
                                    if (el) cardElsRef.current.set(word.id, el);
                                    else cardElsRef.current.delete(word.id);
                                }}
                                className={[
                                    "shooter-word",
                                    kind !== "normal" ? `kind-${kind}` : "",
                                    isLocked ? "is-locked" : "",
                                    isDangerInit ? "is-danger" : "",
                                    isFrozen ? "is-frozen" : "",
                                ].join(" ")}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onLockWord?.(word.id);
                                    inputRef?.current?.focus();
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
                        </div>
                    );
                })}

            <TurretShip shipRef={turretShipRef} muzzleColor={muzzleColor} />

            {kbWarning && started && !paused && !gameOver && (
                <div className="shooter-kb-toast">⌨️ {kbWarning}</div>
            )}

            <div className="shooter-hint-bar">
                <span>
                    <span className="shooter-kbd">Esc</span> բաց թողնել •{" "}
                    <span className="shooter-kbd">Enter</span>/<span className="shooter-kbd">Space</span>{" "}
                    EMP • <span className="shooter-kbd">Tab</span> դադար
                </span>
                {started && !isFocused && !gameOver && !paused ? (
                    <span style={{ color: "#fde68a", fontWeight: 700 }}>
                        ● Սեղմիր էկրանին՝ տպելու համար
                    </span>
                ) : (
                    <span>⌨️ Ստեղնաշար՝ {lang === "hy" ? "ՀԱՅ" : "ENG"}</span>
                )}
            </div>

            {!started && !gameOver && (
                <div className="shooter-overlay" onClick={(e) => e.stopPropagation()}>
                    <div className="shooter-modal">
                        <div>
                            <div
                                style={{
                                    fontSize: 11,
                                    fontWeight: 800,
                                    letterSpacing: "0.2em",
                                    color: "var(--accent)",
                                    marginBottom: 4,
                                }}
                            >
                                HELIOS ARCADE
                            </div>
                            <div style={{ fontSize: 24, fontWeight: 900, color: "#ffffff" }}>
                                🔫 Կրակոց ռեժիմ
                            </div>
                        </div>

                        <div className={`shooter-kb-notice ${lang === "en" ? "is-en" : "is-hy"}`}>
                            <span className="shooter-kb-notice-icon">⌨️</span>
                            <div>
                                <div className="shooter-kb-notice-title">
                                    {lang === "hy" ? "Ընտրված է ՀԱՅԵՐԵՆ" : "Ընտրված է ENGLISH"}
                                </div>
                                <div className="shooter-kb-notice-text">
                                    {lang === "hy"
                                        ? "Համոզվիր, որ ստեղնաշարը հայերեն լեզվով է։"
                                        : "Համոզվիր, որ ստեղնաշարը անգլերեն (English) լեզվով է։"}
                                </div>
                                <div className="shooter-kb-notice-sub">
                                    {lang === "hy" && phoneticInput
                                        ? "Կամ կարող ես տպել լատինատառ՝ ֆոնետիկ բուֆերով։"
                                        : "Լեզուն փոխելու համար՝ Alt + Shift կամ Win + Space"}
                                </div>
                            </div>
                        </div>

                        <div className="shooter-legend">
                            <span className="shooter-legend-chip">💚 +1 կյանք</span>
                            <span className="shooter-legend-chip">❄️ +1 EMP</span>
                            <span className="shooter-legend-chip">💣 պայթյուն</span>
                            <span className="shooter-legend-chip">👑 բոսս (3-րդ ալիք)</span>
                        </div>

                        <button
                            ref={startBtnRef}
                            type="button"
                            className="shooter-start-btn"
                            onClick={handleStartClick}
                        >
                            ▶ Սկսել
                        </button>
                    </div>
                </div>
            )}

            {paused && started && !gameOver && (
                <div className="shooter-overlay" onClick={(e) => e.stopPropagation()}>
                    <div className="shooter-modal">
                        <div style={{ fontSize: 24, fontWeight: 900, color: "var(--accent)" }}>
                            ⏸ ԴԱԴԱՐ
                        </div>
                        <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                            Ալիք {wave} • Միավոր՝ {score.toLocaleString()} • Ստեղնաշար՝{" "}
                            {lang === "hy" ? "ՀԱՅ" : "ENG"}
                        </div>
                        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                            <button
                                className="helios-btn active"
                                onClick={() => {
                                    onTogglePause?.();
                                    setTimeout(() => inputRef?.current?.focus(), 0);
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

            {gameOver && (
                <div className="shooter-overlay" onClick={(e) => e.stopPropagation()}>
                    <div className="shooter-modal">
                        <div
                            style={{
                                fontSize: 24,
                                fontWeight: 900,
                                color: isNewRecord ? "#fde68a" : "#fda4af",
                            }}
                        >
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
                                <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                                    առավելագույն կոմբո
                                </span>
                            </div>
                        </div>

                        <button
                            className="shooter-start-btn"
                            onClick={() => {
                                playArcadeTone("start", soundEnabled);
                                onRestart?.();
                                setTimeout(() => inputRef?.current?.focus(), 0);
                            }}
                        >
                            ↻ Խաղալ նորից
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}