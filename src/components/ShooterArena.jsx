import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    KIND_META,
    WORDS_PER_WAVE,
    getDifficultyConfig,
    getMaxActiveWords,
} from "../data/shooterConfig";
import { playArcadeTone } from "../utils/shooterAudio";
import TurretShip from "./shooter/TurretShip";
import ShooterHud from "./shooter/ShooterHud";
import ShooterWordPod from "./shooter/ShooterWordPod";
import ShooterOverlay from "./shooter/ShooterOverlay";
import "./shooter/shooter.css";

const MAX_PARTICLES = 120;

export default function ShooterArena({
    words = [],
    enemyPosRef,
    roundId = 0,
    lang = "hy",
    difficulty = "medium",
    bestByDifficulty = null,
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
    onSelectDifficulty,
    onQuickSwitchDifficulty,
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
    const difficultyCfg = useMemo(() => getDifficultyConfig(difficulty), [difficulty]);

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
        difficultyCfg,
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
        difficultyCfg,
    };

    const callbacksRef = useRef({
        onMissWord,
        onRequestSpawn,
        onLockWord,
        onSelectDifficulty,
        onQuickSwitchDifficulty,
        onRestart,
        onTriggerEmp,
        onTogglePause,
    });
    callbacksRef.current = {
        onMissWord,
        onRequestSpawn,
        onLockWord,
        onSelectDifficulty,
        onQuickSwitchDifficulty,
        onRestart,
        onTriggerEmp,
        onTogglePause,
    };

    const lockedWord = words.find((w) => w.id === activeWordId) || null;
    const muzzleColor = lockedWord
        ? KIND_META[lockedWord.kind]?.color || accentRef.current
        : difficultyCfg.color;

    const pushParticles = (list) => {
        const arr = particlesRef.current;
        for (let i = 0; i < list.length; i++) {
            arr.push(list[i]);
        }
        if (arr.length > MAX_PARTICLES) {
            arr.splice(0, arr.length - MAX_PARTICLES);
        }
    };

    const registerSlot = useCallback(
        (id, el) => {
            if (el) {
                slotElsRef.current.set(id, el);
                if (!el.dataset.posInit) {
                    const pos = posRef.current.get(id);
                    const y = pos ? pos.y : -5;
                    const py = (y / 100) * sizeRef.current.h;
                    el.style.transform = `translate3d(-50%, ${py.toFixed(1)}px, 0) translateY(-50%)`;
                    el.dataset.posInit = "1";
                }
            } else {
                slotElsRef.current.delete(id);
            }
        },
        [posRef]
    );

    const registerCard = useCallback(
        (id, el) => {
            if (el) {
                cardElsRef.current.set(id, el);
                const pos = posRef.current.get(id);
                if (pos && pos.y >= 68) {
                    el.classList.add("is-danger");
                }
            } else {
                cardElsRef.current.delete(id);
            }
        },
        [posRef]
    );

    const handleLockWord = useCallback(
        (id) => {
            callbacksRef.current.onLockWord?.(id);
            inputRef?.current?.focus();
        },
        [inputRef]
    );

    const handleSelectDifficultyClick = useCallback(
        (id) => {
            playArcadeTone("start", stateRef.current.soundEnabled);
            callbacksRef.current.onSelectDifficulty?.(id);
            setTimeout(() => inputRef?.current?.focus(), 0);
        },
        [inputRef]
    );

    const handleQuickSwitchClick = useCallback(
        (id) => {
            playArcadeTone("start", stateRef.current.soundEnabled);
            if (callbacksRef.current.onQuickSwitchDifficulty) {
                callbacksRef.current.onQuickSwitchDifficulty(id);
            } else {
                callbacksRef.current.onSelectDifficulty?.(id);
            }
            setTimeout(() => inputRef?.current?.focus(), 0);
        },
        [inputRef]
    );

    const handleRestartClick = useCallback(() => {
        playArcadeTone("start", stateRef.current.soundEnabled);
        callbacksRef.current.onRestart?.();
        setTimeout(() => inputRef?.current?.focus(), 0);
    }, [inputRef]);

    const handleEmpClick = useCallback(() => {
        callbacksRef.current.onTriggerEmp?.();
        inputRef?.current?.focus();
    }, [inputRef]);

    const handlePauseClick = useCallback(() => {
        callbacksRef.current.onTogglePause?.();
        setTimeout(() => inputRef?.current?.focus(), 0);
    }, [inputRef]);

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
            const isBossWave = wave % difficultyCfg.bossEveryWaves === 0;
            setWaveBanner({ id: Date.now(), wave, isBoss: isBossWave });
            playArcadeTone(isBossWave ? "boss_wave" : "wave", soundEnabled);
            const t = setTimeout(() => setWaveBanner(null), 1900);
            prevWaveRef.current = wave;
            return () => clearTimeout(t);
        }
        if (wave < prevWaveRef.current) {
            prevWaveRef.current = wave;
        }
    }, [wave, started, gameOver, soundEnabled, difficultyCfg.bossEveryWaves]);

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
            const cfg = st.difficultyCfg;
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
                    const maxCount = getMaxActiveWords(cfg, st.wave, hasBoss);
                    if (
                        st.words.length < maxCount &&
                        topMostY > cfg.minTopGapY &&
                        now - lastSpawnReqRef.current > cfg.spawnCooldownMs
                    ) {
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
            ctx.strokeStyle = frozen ? "rgba(56, 189, 248, 0.14)" : cfg.gridColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = -5; i <= 5; i++) {
                ctx.moveTo(w * 0.5 + i * (w * 0.06), horizonY);
                ctx.lineTo(w * 0.5 + i * (w * 0.145), h);
            }
            const gridPhase =
                (now * (frozen ? 0.00007 : st.paused ? 0 : 0.00024 * cfg.starSpeedMult)) % 0.25;
            for (let r = 0; r < 4; r++) {
                const p = (r / 4 + gridPhase) % 1;
                const gy = horizonY + p * p * (h - horizonY);
                ctx.moveTo(0, gy);
                ctx.lineTo(w, gy);
            }
            ctx.stroke();

            const starBoost =
                (!st.started ? 0.5 : 1 + Math.min(1.8, (st.wave - 1) * 0.18)) * cfg.starSpeedMult;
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
                const streak =
                    st.started && !frozen && (cfg.id === "hard" ? s.speed > 0.4 : s.speed > 0.65);
                ctx.fillRect(s.x, s.y, s.size, streak ? s.size + (cfg.id === "hard" ? 6 : 3) : s.size);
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

    const multiplier = 1 + Math.floor(combo / 10);
    const destroyedInWave = destroyedCount % WORDS_PER_WAVE;

    return (
        <div
            ref={arenaRef}
            data-difficulty={difficulty}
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

            <ShooterHud
                lives={lives}
                maxLives={difficultyCfg.lives}
                wave={wave}
                destroyedInWave={destroyedInWave}
                wordsPerWave={WORDS_PER_WAVE}
                difficultyCfg={difficultyCfg}
                bestScore={bestScore}
                empCharges={empCharges}
                maxEmp={difficultyCfg.maxEmp}
                empProgress={empProgress}
                empPerCombo={difficultyCfg.empPerCombo}
                combo={combo}
                multiplier={multiplier}
                score={score}
                started={started}
                paused={paused}
                gameOver={gameOver}
                onEmpClick={handleEmpClick}
                onPauseClick={handlePauseClick}
            />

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
                words.map((word) => (
                    <ShooterWordPod
                        key={word.id}
                        wordId={word.id}
                        text={word.text}
                        typedCount={word.typedCount}
                        kind={word.kind || "normal"}
                        x={word.x}
                        isLocked={word.id === activeWordId}
                        isFrozen={isFrozen}
                        onLock={handleLockWord}
                        registerSlot={registerSlot}
                        registerCard={registerCard}
                    />
                ))}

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

            <ShooterOverlay
                started={started}
                paused={paused}
                gameOver={gameOver}
                lang={lang}
                phoneticInput={phoneticInput}
                difficulty={difficulty}
                difficultyCfg={difficultyCfg}
                bestByDifficulty={bestByDifficulty}
                wave={wave}
                score={score}
                bestScore={bestScore}
                bestWave={bestWave}
                destroyedCount={destroyedCount}
                maxCombo={maxCombo}
                isNewRecord={isNewRecord}
                startBtnRef={startBtnRef}
                onSelectDifficulty={handleSelectDifficultyClick}
                onQuickSwitchDifficulty={handleQuickSwitchClick}
                onResume={handlePauseClick}
                onRestart={handleRestartClick}
            />
        </div>
    );
}