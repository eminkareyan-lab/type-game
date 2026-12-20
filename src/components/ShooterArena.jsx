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
import { CrownIcon, KeyboardIcon } from "./shooter/ShooterIcons";
import "./shooter/shooter.css";

const MAX_PARTICLES = 180;
const MAX_FROST_MOTES = 28;

function stripEmoji(str) {
    return String(str || "")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "")
        .trim();
}

function drawHeartPath(ctx, x, y, size) {
    const topY = y - size * 0.25;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.7);
    ctx.bezierCurveTo(
        x - size * 0.96,
        y + size * 0.14,
        x - size * 0.94,
        topY - size * 0.68,
        x,
        topY - size * 0.08
    );
    ctx.bezierCurveTo(
        x + size * 0.94,
        topY - size * 0.68,
        x + size * 0.96,
        y + size * 0.14,
        x,
        y + size * 0.7
    );
    ctx.closePath();
}

function drawDiamondPath(ctx, x, y, r, aspect = 0.62) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * aspect, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * aspect, y);
    ctx.closePath();
}

function drawHexPath(ctx, x, y, r, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const ang = rot + (i * Math.PI) / 3;
        const px = x + Math.cos(ang) * r;
        const py = y + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
}

function drawSnowflake(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        const cx = Math.cos(a) * r;
        const cy = Math.sin(a) * r;
        ctx.moveTo(-cx, -cy);
        ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    if (r >= 4.5) {
        ctx.beginPath();
        const inner = r * 0.58;
        const branch = r * 0.28;
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const bx = Math.cos(a) * inner;
            const by = Math.sin(a) * inner;
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(a + 0.72) * branch, by + Math.sin(a + 0.72) * branch);
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(a - 0.72) * branch, by + Math.sin(a - 0.72) * branch);
        }
        ctx.stroke();
    }
    ctx.restore();
}

function generateArcPoints(x1, y1, x2, y2, segments = 10, jitter = 34) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const pts = [{ x: x1, y: y1 }];
    for (let i = 1; i < segments; i++) {
        const t = i / segments;
        const envelope = Math.sin(t * Math.PI);
        const offset = (Math.random() - 0.5) * jitter * envelope;
        pts.push({
            x: x1 + dx * t + nx * offset,
            y: y1 + dy * t + ny * offset,
        });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
}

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
    const arcsRef = useRef([]);
    const coreFlashesRef = useRef([]);
    const flyersRef = useRef([]);
    const frostMotesRef = useRef([]);
    const popupsRef = useRef([]);
    const flashRef = useRef({ color: "#fff", alpha: 0 });
    const turretAngleRef = useRef(0);
    const recoilUntilRef = useRef(0);
    const missedIdsRef = useRef(new Set());
    const lastSpawnReqRef = useRef(0);
    const prevWaveRef = useRef(wave);
    const prevActiveIdRef = useRef(activeWordId);
    const prevFrozenRef = useRef(false);
    const lastDangerPingRef = useRef(0);
    const trackedHudElsRef = useRef(new Set());
    const hudTimersRef = useRef([]);

    const stateRef = useRef({
        words,
        activeWordId,
        started,
        paused,
        gameOver,
        wave,
        lives,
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
        lives,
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

    const clearHudEffects = useCallback(() => {
        hudTimersRef.current.forEach((id) => clearTimeout(id));
        hudTimersRef.current = [];
        trackedHudElsRef.current.forEach((el) => {
            el.classList?.remove(
                "is-heart-incoming",
                "is-heart-filled",
                "is-heal-wrap-pulse",
                "is-emp-pulse"
            );
        });
        trackedHudElsRef.current.clear();
    }, []);

    const getHudTarget = useCallback((type) => {
        const arenaEl = arenaRef.current;
        const { w: cw } = sizeRef.current;
        if (!arenaEl) {
            return type === "heal"
                ? { x: cw * 0.12, y: 28, el: null, wrapEl: null }
                : { x: cw * 0.56, y: 28, el: null, wrapEl: null };
        }
        const arenaRect = arenaEl.getBoundingClientRect();

        if (type === "heal") {
            const wrap = arenaEl.querySelector(".shooter-lives-wrap");
            if (wrap) {
                let lifeEls = Array.from(wrap.querySelectorAll(".shooter-life"));
                if (!lifeEls.length) {
                    lifeEls = Array.from(wrap.querySelectorAll(":scope > svg, :scope > span"));
                }
                const idx = Math.max(0, Math.min(lifeEls.length - 1, stateRef.current.lives - 1));
                const targetEl = lifeEls[idx] || wrap;
                const r = targetEl.getBoundingClientRect();
                return {
                    x: r.left - arenaRect.left + r.width * 0.5,
                    y: r.top - arenaRect.top + r.height * 0.5,
                    el: targetEl,
                    wrapEl: wrap,
                };
            }
            return { x: cw * 0.12, y: 28, el: null, wrapEl: null };
        }

        const empEl = arenaEl.querySelector(
            "[data-emp-target], .shooter-emp-btn, .shooter-emp-wrap, .shooter-emp, .shooter-hud-emp"
        );
        if (empEl) {
            const r = empEl.getBoundingClientRect();
            return {
                x: r.left - arenaRect.left + r.width * 0.5,
                y: r.top - arenaRect.top + r.height * 0.5,
                el: empEl,
                wrapEl: empEl,
            };
        }
        return { x: cw * 0.56, y: 28, el: null, wrapEl: null };
    }, []);

    const spawnIceShatter = (x, y, count = 10) => {
        const batch = [];
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.6 + Math.random() * 4.4;
            batch.push({
                x: x + (Math.random() - 0.5) * 32,
                y: y + (Math.random() - 0.5) * 14,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 0.4,
                size: 3.2 + Math.random() * 3.4,
                rot: Math.random() * Math.PI,
                vRot: (Math.random() - 0.5) * 0.16,
                color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#bae6fd" : "#38bdf8",
                shape: i % 2 === 0 ? "diamond" : "shard",
                gravity: 0.09,
                drag: 0.95,
                life: 1,
                decay: 0.026 + Math.random() * 0.018,
            });
        }
        pushParticles(batch);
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

    useEffect(() => clearHudEffects, [clearHudEffects]);

    useEffect(() => {
        missedIdsRef.current.clear();
        lasersRef.current = [];
        particlesRef.current = [];
        shockwavesRef.current = [];
        arcsRef.current = [];
        coreFlashesRef.current = [];
        flyersRef.current = [];
        frostMotesRef.current = [];
        popupsRef.current = [];
        flashRef.current.alpha = 0;
        lastSpawnReqRef.current = 0;
        turretAngleRef.current = 0;
        prevWaveRef.current = 1;
        prevFrozenRef.current = false;
        setWaveBanner(null);
        clearHudEffects();
        if (arenaRef.current) arenaRef.current.classList.remove("is-danger");
        if (shieldLineRef.current) shieldLineRef.current.classList.remove("danger");
        if (dangerOverlayRef.current) dangerOverlayRef.current.classList.remove("active");
        if (turretShipRef.current) {
            turretShipRef.current.style.transform = "rotate(0deg) translateY(0px)";
        }
    }, [roundId, clearHudEffects]);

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
        const id = setTimeout(() => setIsShaking(false), 320);
        return () => clearTimeout(id);
    }, [shakeSignal]);

    // --- Keystroke Laser & Word Destroy FX ---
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

        const currentlyFrozen = Date.now() < stateRef.current.freezeUntil;
        const fxColor = KIND_META[hitSignal.kind]?.color || accentRef.current;

        lasersRef.current.push({
            x1: mx,
            y1: my,
            x2: tx,
            y2: ty,
            color: fxColor,
            width: hitSignal.destroyed ? 4.4 : 2.8,
            life: 1,
        });

        coreFlashesRef.current.push({
            x: tx,
            y: ty,
            r: 4,
            maxR: hitSignal.destroyed ? (hitSignal.kind === "boss" ? 78 : 34) : 16,
            color: fxColor,
            life: 1,
            decay: hitSignal.destroyed ? 0.08 : 0.14,
        });

        const batch = [];
        for (let i = 0; i < 4; i++) {
            const spread = (Math.random() - 0.5) * 0.85;
            const spd = 2.6 + Math.random() * 4;
            batch.push({
                x: mx,
                y: my,
                vx: Math.sin(rad + spread) * spd,
                vy: -Math.cos(rad + spread) * spd,
                size: 2.2,
                color: i === 0 ? "#ffffff" : fxColor,
                shape: "spark",
                gravity: 0.02,
                drag: 0.9,
                life: 1,
                decay: 0.09,
            });
        }

        const count = hitSignal.destroyed ? (hitSignal.kind === "boss" ? 36 : 20) : 7;
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd =
                (hitSignal.destroyed ? 2.2 : 1.4) +
                Math.random() * (hitSignal.kind === "boss" ? 7.2 : 4.8);
            batch.push({
                x: tx,
                y: ty,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: (hitSignal.destroyed ? 3.2 : 2.2) + Math.random() * 2.8,
                rot: Math.random() * Math.PI,
                vRot: (Math.random() - 0.5) * 0.16,
                color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? fxColor : "#fde68a",
                shape: i % 3 === 0 ? "diamond" : "shard",
                gravity: 0.05,
                drag: 0.94,
                life: 1,
                decay: (hitSignal.destroyed ? 0.025 : 0.052) + Math.random() * 0.02,
            });
        }
        pushParticles(batch);

        if (hitSignal.destroyed) {
            if (currentlyFrozen) {
                spawnIceShatter(tx, ty, hitSignal.kind === "boss" ? 18 : 11);
            }

            shockwavesRef.current.push({
                x: tx,
                y: ty,
                r: 6,
                maxR: hitSignal.kind === "boss" ? 185 : 86,
                color: fxColor,
                kind: hitSignal.kind === "boss" ? "hex" : "ring",
                rot: Math.random() * Math.PI,
                vRot: 0.022,
                life: 1,
                decay: hitSignal.kind === "boss" ? 0.028 : 0.044,
            });

            if (hitSignal.kind === "boss") {
                shockwavesRef.current.push({
                    x: tx,
                    y: ty,
                    r: 16,
                    maxR: 255,
                    color: "#fbbf24",
                    kind: "ring",
                    life: 1,
                    decay: 0.026,
                });
                shockwavesRef.current.push({
                    x: tx,
                    y: ty,
                    r: 10,
                    maxR: 130,
                    color: "#fde68a",
                    kind: "hex",
                    rot: 0.4,
                    vRot: -0.032,
                    life: 1,
                    decay: 0.036,
                });
                flashRef.current = { color: "#fbbf24", alpha: 0.24 };
                playArcadeTone("boss_kill", stateRef.current.soundEnabled);
            }

            if (hitSignal.points) {
                popupsRef.current.push({
                    x: tx,
                    y: ty - 16,
                    vy: -1.4,
                    text:
                        hitSignal.mult > 1
                            ? `+${hitSignal.points} ×${hitSignal.mult}`
                            : `+${hitSignal.points}`,
                    color: hitSignal.kind === "boss" ? "#fde68a" : "#f8fafc",
                    size: hitSignal.kind === "boss" ? 21 : hitSignal.mult > 1 ? 18 : 15,
                    life: 1,
                });
            }
        }
    }, [hitSignal]);

    // --- Bomb Plasma Detonation & Electric Chain Arcs ---
    useEffect(() => {
        if (!bombSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        const bx = (bombSignal.x / 100) * cw;
        const by = (bombSignal.y / 100) * ch;

        playArcadeTone("bomb", stateRef.current.soundEnabled);
        flashRef.current = { color: "#fb923c", alpha: 0.3 };

        coreFlashesRef.current.push({
            x: bx,
            y: by,
            r: 10,
            maxR: 135,
            color: "#fb923c",
            life: 1,
            decay: 0.055,
        });

        shockwavesRef.current.push({
            x: bx,
            y: by,
            r: 12,
            maxR: Math.max(cw, ch) * 0.72,
            color: "#fb923c",
            kind: "ring",
            life: 1,
            decay: 0.03,
        });
        shockwavesRef.current.push({
            x: bx,
            y: by,
            r: 14,
            maxR: 220,
            color: "#fde68a",
            kind: "hex",
            rot: Math.random() * Math.PI,
            vRot: 0.03,
            life: 1,
            decay: 0.032,
        });

        const batch = [];
        for (let i = 0; i < 24; i++) {
            const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
            const spd = 3.2 + Math.random() * 6.8;
            batch.push({
                x: bx,
                y: by,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: 3.6 + Math.random() * 3.8,
                rot: Math.random() * Math.PI,
                vRot: (Math.random() - 0.5) * 0.2,
                color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#fb923c" : "#fbbf24",
                shape: "shard",
                gravity: 0.06,
                drag: 0.94,
                life: 1,
                decay: 0.024 + Math.random() * 0.016,
            });
        }
        for (let i = 0; i < 9; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 0.7 + Math.random() * 2.2;
            batch.push({
                x: bx + (Math.random() - 0.5) * 16,
                y: by + (Math.random() - 0.5) * 16,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 0.6,
                size: 16 + Math.random() * 14,
                color: i % 2 === 0 ? "#ea580c" : "#7c2d12",
                shape: "smoke",
                gravity: -0.02,
                drag: 0.96,
                life: 0.68,
                decay: 0.018 + Math.random() * 0.01,
            });
        }

        (bombSignal.cleared || []).forEach((item) => {
            const ix = (item.x / 100) * cw;
            const iy = (item.y / 100) * ch;
            const dist = Math.hypot(ix - bx, iy - by);
            const segs = Math.max(6, Math.min(14, Math.round(dist / 28)));
            arcsRef.current.push({
                pts: generateArcPoints(bx, by, ix, iy, segs, 36),
                color: "#fb923c",
                core: "#fef08a",
                width: 3.4,
                life: 1,
            });
            shockwavesRef.current.push({
                x: ix,
                y: iy,
                r: 6,
                maxR: 88,
                color: "#fbbf24",
                kind: "hex",
                rot: Math.random() * Math.PI,
                vRot: -0.025,
                life: 1,
                decay: 0.036,
            });
            coreFlashesRef.current.push({
                x: ix,
                y: iy,
                r: 4,
                maxR: 48,
                color: "#fb923c",
                life: 1,
                decay: 0.075,
            });
            for (let i = 0; i < 12; i++) {
                const ang = Math.random() * Math.PI * 2;
                const spd = 2.2 + Math.random() * 5.2;
                batch.push({
                    x: ix,
                    y: iy,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    size: 2.8 + Math.random() * 3,
                    rot: Math.random() * Math.PI,
                    vRot: (Math.random() - 0.5) * 0.16,
                    color: i % 2 === 0 ? "#fb923c" : "#fde68a",
                    shape: i % 3 === 0 ? "diamond" : "shard",
                    gravity: 0.06,
                    drag: 0.94,
                    life: 1,
                    decay: 0.028 + Math.random() * 0.016,
                });
            }
        });
        pushParticles(batch);

        popupsRef.current.push({
            x: bx,
            y: by - 26,
            vy: -1.3,
            text: `ՊԱՅԹՅՈՒՆ · +${bombSignal.totalPoints}`,
            color: "#fed7aa",
            size: 20,
            life: 1,
        });
    }, [bombSignal]);

    // --- Homing Heart & EMP Crystal Pickups ---
    useEffect(() => {
        if (!pickupSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        const px = (pickupSignal.x / 100) * cw;
        const py = (pickupSignal.y / 100) * ch;
        const cleanText = stripEmoji(pickupSignal.text);
        const isHeal = pickupSignal.type === "heal";
        const color = isHeal ? "#34d399" : "#38bdf8";

        playArcadeTone(pickupSignal.type, stateRef.current.soundEnabled);

        shockwavesRef.current.push({
            x: px,
            y: py,
            r: 6,
            maxR: 98,
            color,
            kind: isHeal ? "ring" : "hex",
            rot: 0,
            vRot: 0.025,
            life: 1,
            decay: 0.04,
        });

        coreFlashesRef.current.push({
            x: px,
            y: py,
            r: 5,
            maxR: 46,
            color,
            life: 0.9,
            decay: 0.07,
        });

        const isActualLifeFill = isHeal && cleanText.includes("ԿՅԱՆՔ");
        const isActualEmpFill = !isHeal && cleanText.includes("EMP");

        if (isActualLifeFill || isActualEmpFill) {
            const target = getHudTarget(pickupSignal.type);
            if (isActualLifeFill && target.el) {
                target.el.classList.remove("is-heart-filled");
                target.el.classList.add("is-heart-incoming");
                trackedHudElsRef.current.add(target.el);
            }

            const midX = (px + target.x) * 0.5;
            const midY = (py + target.y) * 0.5;
            const sideBias = px < cw * 0.5 ? 1 : -1;
            const ctrlX = Math.max(
                48,
                Math.min(cw - 48, midX + sideBias * Math.min(130, Math.abs(py - target.y) * 0.34 + 34))
            );
            const ctrlY = Math.max(
                34,
                midY - Math.min(96, Math.abs(px - target.x) * 0.14 + 26)
            );
            const dist = Math.hypot(target.x - px, target.y - py);

            flyersRef.current.push({
                type: pickupSignal.type,
                sx: px,
                sy: py,
                cx: ctrlX,
                cy: ctrlY,
                tx: target.x,
                ty: target.y,
                progress: 0,
                duration: Math.max(660, Math.min(980, 560 + dist * 0.55)),
                trail: [{ x: px, y: py }],
                targetEl: target.el,
                wrapEl: target.wrapEl,
                color,
                sparkTick: 0,
            });

            const burst = [];
            for (let i = 0; i < 10; i++) {
                const ang = Math.random() * Math.PI * 2;
                const spd = 1.4 + Math.random() * 2.8;
                burst.push({
                    x: px,
                    y: py,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd - 0.5,
                    size: isHeal ? 4.2 : 3.4,
                    rot: Math.random() * Math.PI,
                    vRot: (Math.random() - 0.5) * 0.1,
                    color: i % 2 === 0 ? color : "#ffffff",
                    shape: isHeal ? "heart" : "diamond",
                    gravity: -0.02,
                    drag: 0.94,
                    life: 0.95,
                    decay: 0.032,
                });
            }
            pushParticles(burst);
        } else {
            const burst = [];
            for (let i = 0; i < 16; i++) {
                const ang = Math.random() * Math.PI * 2;
                const spd = 1.6 + Math.random() * 3.8;
                burst.push({
                    x: px,
                    y: py,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd - 0.6,
                    size: isHeal ? 4.5 : 3.6,
                    rot: Math.random() * Math.PI,
                    vRot: (Math.random() - 0.5) * 0.12,
                    color: i % 2 === 0 ? color : "#ffffff",
                    shape: isHeal ? "heart" : "diamond",
                    gravity: 0.01,
                    drag: 0.94,
                    life: 1,
                    decay: 0.028,
                });
            }
            pushParticles(burst);

            if (!isHeal) {
                shockwavesRef.current.push({
                    x: px,
                    y: py,
                    r: 12,
                    maxR: Math.max(cw, ch) * 0.65,
                    color: "#38bdf8",
                    kind: "cryo",
                    rot: 0,
                    vRot: 0.012,
                    life: 1,
                    decay: 0.026,
                });
            }
        }

        popupsRef.current.push({
            x: px,
            y: py - 26,
            vy: -1.35,
            text: cleanText,
            color: isHeal ? "#6ee7b7" : "#bae6fd",
            size: 17,
            life: 1,
        });
    }, [pickupSignal, getHudTarget]);

    // --- EMP Freeze Cryo Pulse & Snap Rings Around Words ---
    useEffect(() => {
        if (!empSignal) return;
        const { w: cw, h: ch } = sizeRef.current;
        flashRef.current = { color: "#38bdf8", alpha: 0.24 };

        coreFlashesRef.current.push({
            x: cw * 0.5,
            y: ch * 0.9,
            r: 12,
            maxR: 150,
            color: "#38bdf8",
            life: 0.95,
            decay: 0.048,
        });

        shockwavesRef.current.push({
            x: cw * 0.5,
            y: ch * 0.9,
            r: 18,
            maxR: Math.max(cw, ch) * 1.15,
            color: "#38bdf8",
            kind: "cryo",
            rot: 0,
            vRot: 0.01,
            life: 1,
            decay: 0.022,
        });

        shockwavesRef.current.push({
            x: cw * 0.5,
            y: ch * 0.9,
            r: 12,
            maxR: Math.max(cw, ch) * 0.85,
            color: "#bae6fd",
            kind: "hex",
            rot: 0.3,
            vRot: -0.014,
            life: 0.9,
            decay: 0.026,
        });

        const batch = [];
        for (let i = 0; i < 24; i++) {
            const ang = -Math.PI * (0.08 + Math.random() * 0.84);
            const spd = 3 + Math.random() * 7.2;
            batch.push({
                x: cw * 0.5,
                y: ch * 0.88,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: 3.4 + Math.random() * 3.6,
                rot: Math.random() * Math.PI,
                vRot: (Math.random() - 0.5) * 0.14,
                color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#bae6fd" : "#38bdf8",
                shape: "diamond",
                gravity: 0.03,
                drag: 0.96,
                life: 1,
                decay: 0.022 + Math.random() * 0.012,
            });
        }
        pushParticles(batch);

        // Snap frost rings & crystals onto every active word right away
        const posMap = posRef.current;
        stateRef.current.words.forEach((word) => {
            const pos = posMap.get(word.id);
            if (!pos || pos.y < -4 || pos.y > 95) return;
            const wx = (pos.x / 100) * cw;
            const wy = (pos.y / 100) * ch;
            shockwavesRef.current.push({
                x: wx,
                y: wy,
                r: 18,
                maxR: 62,
                color: "#7dd3fc",
                kind: "hex",
                rot: 0,
                vRot: 0.02,
                life: 0.85,
                decay: 0.048,
            });
            spawnIceShatter(wx, wy, 6);
        });

        popupsRef.current.push({
            x: cw * 0.5,
            y: ch * 0.52,
            vy: -0.85,
            text: "ՍԱՌԵՑՈՒՄ",
            color: "#e0f2fe",
            size: 23,
            life: 1,
        });
    }, [empSignal, posRef]);

    // --- Main Render Loop ---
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

            // Detect freeze end -> subtle ice thaw shatter off remaining words
            if (prevFrozenRef.current && !frozen && activePlay) {
                for (let i = 0; i < st.words.length; i++) {
                    const pos = posMap.get(st.words[i].id);
                    if (pos && pos.y > 0 && pos.y < 86) {
                        spawnIceShatter((pos.x / 100) * w, (pos.y / 100) * h, 7);
                    }
                }
            }
            prevFrozenRef.current = frozen;

            // Manage gentle drifting frost snowflakes while frozen
            const motes = frostMotesRef.current;
            if (frozen && motes.length < MAX_FROST_MOTES) {
                motes.push({
                    x: Math.random() * w,
                    y: -10 - Math.random() * 40,
                    vx: (Math.random() - 0.5) * 0.45,
                    vy: 0.45 + Math.random() * 0.9,
                    r: 2.5 + Math.random() * 4.5,
                    rot: Math.random() * Math.PI,
                    vRot: (Math.random() - 0.5) * 0.025,
                    alpha: 0.35 + Math.random() * 0.4,
                });
            }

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
                            maxR: 125,
                            color: "#f43f5e",
                            kind: "hex",
                            rot: 0,
                            vRot: 0.03,
                            life: 1,
                            decay: 0.038,
                        });
                        coreFlashesRef.current.push({
                            x: px,
                            y: py,
                            r: 6,
                            maxR: 54,
                            color: "#f43f5e",
                            life: 1,
                            decay: 0.07,
                        });
                        const batch = [];
                        for (let k = 0; k < 16; k++) {
                            const ang = -Math.PI * Math.random();
                            const spd = 2.2 + Math.random() * 5;
                            batch.push({
                                x: px,
                                y: py,
                                vx: Math.cos(ang) * spd,
                                vy: Math.sin(ang) * spd,
                                size: 3 + Math.random() * 2.8,
                                rot: Math.random() * Math.PI,
                                vRot: (Math.random() - 0.5) * 0.16,
                                color: k % 2 === 0 ? "#fb7185" : "#fda4af",
                                shape: "shard",
                                gravity: 0.08,
                                drag: 0.94,
                                life: 1,
                                decay: 0.032,
                            });
                        }
                        pushParticles(batch);
                        flashRef.current = { color: "#f43f5e", alpha: 0.26 };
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

            // Perspective neon grid
            const horizonY = h * 0.72;
            ctx.strokeStyle = frozen ? "rgba(56, 189, 248, 0.2)" : cfg.gridColor;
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

            // Parallax stars
            const starBoost =
                (!st.started ? 0.5 : 1 + Math.min(1.8, (st.wave - 1) * 0.18)) * cfg.starSpeedMult;
            for (let i = 0; i < starsRef.current.length; i++) {
                const s = starsRef.current[i];
                if (!st.paused) {
                    s.y += s.speed * dtNorm * (frozen ? 0.18 : starBoost);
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

            // Drifting frost snowflakes while frozen
            if (motes.length) {
                ctx.strokeStyle = "#e0f2fe";
                ctx.lineWidth = 1.1;
                for (let i = motes.length - 1; i >= 0; i--) {
                    const m = motes[i];
                    if (!st.paused) {
                        m.x += (m.vx + Math.sin(now * 0.001 + i) * 0.2) * dtNorm;
                        m.y += m.vy * dtNorm;
                        m.rot += m.vRot * dtNorm;
                        if (!frozen) {
                            m.alpha -= 0.018 * dtNorm;
                        }
                    }
                    if (m.y > h + 16 || m.alpha <= 0.02) {
                        motes.splice(i, 1);
                        continue;
                    }
                    ctx.globalAlpha = m.alpha;
                    drawSnowflake(ctx, m.x, m.y, m.r, m.rot);
                }
                ctx.globalAlpha = 1;
            }

            // Target lock sightline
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

            // Expanding core plasma flashes
            const cores = coreFlashesRef.current;
            for (let i = cores.length - 1; i >= 0; i--) {
                const cf = cores[i];
                if (!st.paused) {
                    cf.r += (cf.maxR - cf.r) * 0.22 * dtNorm;
                    cf.life -= cf.decay * dtNorm;
                }
                if (cf.life <= 0) {
                    cores.splice(i, 1);
                    continue;
                }
                const g = ctx.createRadialGradient(cf.x, cf.y, 0, cf.x, cf.y, Math.max(1, cf.r));
                g.addColorStop(0, `rgba(255, 255, 255, ${(cf.life * 0.9).toFixed(3)})`);
                g.addColorStop(0.35, cf.color);
                g.addColorStop(1, "rgba(0, 0, 0, 0)");
                ctx.globalAlpha = Math.max(0, cf.life * 0.72);
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(cf.x, cf.y, Math.max(1, cf.r), 0, Math.PI * 2);
                ctx.fill();
            }

            // Shockwaves (ring, hex, spiked cryo)
            const sws = shockwavesRef.current;
            for (let i = sws.length - 1; i >= 0; i--) {
                const sw = sws[i];
                if (!st.paused) {
                    sw.r += (sw.maxR - sw.r) * 0.13 * dtNorm + 1.5 * dtNorm;
                    if (sw.vRot) sw.rot = (sw.rot || 0) + sw.vRot * dtNorm;
                    sw.life -= (sw.decay || 0.04) * dtNorm;
                }
                if (sw.life <= 0) {
                    sws.splice(i, 1);
                    continue;
                }
                ctx.strokeStyle = sw.color;

                if (sw.kind === "hex" || sw.kind === "cryo") {
                    ctx.globalAlpha = Math.max(0, sw.life * 0.3);
                    ctx.lineWidth = 7 * sw.life + 1;
                    drawHexPath(ctx, sw.x, sw.y, sw.r, sw.rot || 0);
                    ctx.stroke();

                    ctx.globalAlpha = Math.max(0, sw.life * 0.92);
                    ctx.lineWidth = 2 * sw.life + 0.8;
                    drawHexPath(ctx, sw.x, sw.y, sw.r, sw.rot || 0);
                    ctx.stroke();

                    if (sw.kind === "cryo") {
                        ctx.strokeStyle = "#e0f2fe";
                        ctx.globalAlpha = Math.max(0, sw.life * 0.78);
                        ctx.lineWidth = 1.6;
                        ctx.beginPath();
                        for (let k = 0; k < 12; k++) {
                            const a = (sw.rot || 0) + (k * Math.PI) / 6;
                            const innerR = sw.r * 0.92;
                            const outerR = sw.r + (k % 2 === 0 ? 18 : 9) * sw.life;
                            ctx.moveTo(sw.x + Math.cos(a) * innerR, sw.y + Math.sin(a) * innerR);
                            ctx.lineTo(sw.x + Math.cos(a) * outerR, sw.y + Math.sin(a) * outerR);
                        }
                        ctx.stroke();
                    }
                } else {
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
            }

            // Jagged Electric Chain Arcs (Bomb)
            const arcs = arcsRef.current;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            for (let i = arcs.length - 1; i >= 0; i--) {
                const arc = arcs[i];
                if (!st.paused) {
                    arc.life -= 0.055 * dtNorm;
                }
                if (arc.life <= 0) {
                    arcs.splice(i, 1);
                    continue;
                }
                const pts = arc.pts;
                ctx.beginPath();
                ctx.moveTo(pts[0].x, pts[0].y);
                for (let p = 1; p < pts.length; p++) {
                    const jx = p < pts.length - 1 ? (Math.random() - 0.5) * 4.5 * arc.life : 0;
                    const jy = p < pts.length - 1 ? (Math.random() - 0.5) * 4.5 * arc.life : 0;
                    ctx.lineTo(pts[p].x + jx, pts[p].y + jy);
                }
                ctx.strokeStyle = arc.color;
                ctx.globalAlpha = arc.life * 0.32;
                ctx.lineWidth = arc.width * 3.8 * arc.life;
                ctx.stroke();

                ctx.globalAlpha = arc.life * 0.85;
                ctx.lineWidth = arc.width * 1.4 * arc.life;
                ctx.stroke();

                ctx.strokeStyle = arc.core || "#ffffff";
                ctx.globalAlpha = arc.life;
                ctx.lineWidth = Math.max(1, arc.width * 0.55 * arc.life);
                ctx.stroke();
            }

            // Turret laser beams
            const lzs = lasersRef.current;
            for (let i = lzs.length - 1; i >= 0; i--) {
                const l = lzs[i];
                if (!st.paused) l.life -= 0.1 * dtNorm;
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

            // Vector particles (shards, diamonds, hearts, smoke, sparks)
            const pts = particlesRef.current;
            for (let i = pts.length - 1; i >= 0; i--) {
                const p = pts[i];
                if (!st.paused) {
                    const damp = Math.pow(p.drag || 0.94, dtNorm);
                    p.x += p.vx * dtNorm;
                    p.y += p.vy * dtNorm;
                    p.vx *= damp;
                    p.vy = p.vy * damp + (p.gravity ?? 0.055) * dtNorm;
                    if (p.vRot) p.rot = (p.rot || 0) + p.vRot * dtNorm;
                    p.life -= p.decay * dtNorm;
                }
                if (p.life <= 0) {
                    pts.splice(i, 1);
                    continue;
                }

                if (p.shape === "smoke") {
                    const rad = p.size * (1.35 - p.life * 0.4);
                    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
                    g.addColorStop(0, p.color);
                    g.addColorStop(1, "rgba(0,0,0,0)");
                    ctx.globalAlpha = Math.max(0, p.life * 0.42);
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
                    ctx.fill();
                } else if (p.shape === "heart") {
                    const sz = Math.max(1.8, p.size * p.life);
                    ctx.globalAlpha = Math.max(0, p.life);
                    ctx.fillStyle = p.color;
                    drawHeartPath(ctx, p.x, p.y, sz);
                    ctx.fill();
                } else if (p.shape === "diamond") {
                    const sz = Math.max(1.4, p.size * p.life);
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rot || 0);
                    ctx.globalAlpha = Math.max(0, p.life);
                    ctx.fillStyle = p.color;
                    drawDiamondPath(ctx, 0, 0, sz, 0.58);
                    ctx.fill();
                    ctx.restore();
                } else if (p.shape === "shard") {
                    const sz = Math.max(1.4, p.size * p.life);
                    const ang = Math.atan2(p.vy, p.vx);
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(ang);
                    ctx.globalAlpha = Math.max(0, p.life);
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.moveTo(sz * 1.45, 0);
                    ctx.lineTo(0, sz * 0.36);
                    ctx.lineTo(-sz * 1.15, 0);
                    ctx.lineTo(0, -sz * 0.36);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                } else {
                    const sz = Math.max(1, p.size * p.life);
                    ctx.globalAlpha = Math.max(0, p.life);
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // Homing Flying Heart & EMP Crystal Orbs
            const flyers = flyersRef.current;
            for (let i = flyers.length - 1; i >= 0; i--) {
                const f = flyers[i];

                // Keep destination synced if layout resized during flight
                if (f.targetEl && f.targetEl.isConnected) {
                    const ar = arena.getBoundingClientRect();
                    const tr = f.targetEl.getBoundingClientRect();
                    f.tx = tr.left - ar.left + tr.width * 0.5;
                    f.ty = tr.top - ar.top + tr.height * 0.5;
                }

                if (!st.paused) {
                    f.progress += dt / f.duration;
                }

                if (f.progress >= 1) {
                    // Arrival celebration at the HUD widget!
                    const isHeal = f.type === "heal";
                    if (f.targetEl && f.targetEl.isConnected) {
                        f.targetEl.classList.remove("is-heart-incoming");
                        void f.targetEl.offsetWidth;
                        f.targetEl.classList.add(isHeal ? "is-heart-filled" : "is-emp-pulse");
                        trackedHudElsRef.current.add(f.targetEl);
                        const tId = setTimeout(() => {
                            f.targetEl.classList?.remove("is-heart-filled", "is-emp-pulse");
                        }, 680);
                        hudTimersRef.current.push(tId);
                    }
                    if (isHeal && f.wrapEl && f.wrapEl.isConnected) {
                        f.wrapEl.classList.remove("is-heal-wrap-pulse");
                        void f.wrapEl.offsetWidth;
                        f.wrapEl.classList.add("is-heal-wrap-pulse");
                        trackedHudElsRef.current.add(f.wrapEl);
                        const wId = setTimeout(() => {
                            f.wrapEl.classList?.remove("is-heal-wrap-pulse");
                        }, 680);
                        hudTimersRef.current.push(wId);
                    }

                    shockwavesRef.current.push({
                        x: f.tx,
                        y: f.ty,
                        r: 4,
                        maxR: 48,
                        color: f.color,
                        kind: isHeal ? "ring" : "hex",
                        rot: 0,
                        vRot: 0.04,
                        life: 1,
                        decay: 0.045,
                    });
                    coreFlashesRef.current.push({
                        x: f.tx,
                        y: f.ty,
                        r: 3,
                        maxR: 34,
                        color: f.color,
                        life: 1,
                        decay: 0.075,
                    });
                    const arrivalBurst = [];
                    for (let k = 0; k < 10; k++) {
                        const ang = (k / 10) * Math.PI * 2 + Math.random() * 0.3;
                        const spd = 1.4 + Math.random() * 2.8;
                        arrivalBurst.push({
                            x: f.tx,
                            y: f.ty,
                            vx: Math.cos(ang) * spd,
                            vy: Math.sin(ang) * spd,
                            size: isHeal ? 4.2 : 3.4,
                            rot: Math.random() * Math.PI,
                            vRot: (Math.random() - 0.5) * 0.14,
                            color: k % 2 === 0 ? "#ffffff" : f.color,
                            shape: isHeal ? "heart" : "diamond",
                            gravity: 0.03,
                            drag: 0.92,
                            life: 1,
                            decay: 0.036,
                        });
                    }
                    pushParticles(arrivalBurst);
                    flyers.splice(i, 1);
                    continue;
                }

                // Smooth anticipation pop -> sweeping Bezier arc
                let fx;
                let fy;
                let scale;
                if (f.progress < 0.14) {
                    const k = f.progress / 0.14;
                    const easeOut = 1 - Math.pow(1 - k, 3);
                    fx = f.sx;
                    fy = f.sy - easeOut * 16;
                    scale = 0.55 + easeOut * 0.85;
                } else {
                    const raw = (f.progress - 0.14) / 0.86;
                    const u = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
                    const inv = 1 - u;
                    fx = inv * inv * f.sx + 2 * inv * u * f.cx + u * u * f.tx;
                    fy = inv * inv * (f.sy - 16) + 2 * inv * u * f.cy + u * u * f.ty;
                    scale = 1.32 - raw * 0.42;
                }

                if (!st.paused) {
                    f.trail.push({ x: fx, y: fy });
                    if (f.trail.length > 16) f.trail.shift();
                    f.sparkTick = (f.sparkTick || 0) + 1;
                    if (f.sparkTick % 2 === 0) {
                        pushParticles([
                            {
                                x: fx + (Math.random() - 0.5) * 8,
                                y: fy + (Math.random() - 0.5) * 8,
                                vx: (Math.random() - 0.5) * 0.6,
                                vy: (Math.random() - 0.5) * 0.6,
                                size: f.type === "heal" ? 2.6 : 2.8,
                                rot: Math.random() * Math.PI,
                                vRot: 0.08,
                                color: Math.random() > 0.4 ? f.color : "#ffffff",
                                shape: "diamond",
                                gravity: 0,
                                drag: 0.92,
                                life: 0.85,
                                decay: 0.045,
                            },
                        ]);
                    }
                }

                // Draw tapering ribbon trail
                if (f.trail.length > 1) {
                    for (let t = 1; t < f.trail.length; t++) {
                        const ratio = t / f.trail.length;
                        ctx.strokeStyle = f.color;
                        ctx.globalAlpha = ratio * 0.52;
                        ctx.lineWidth = ratio * 6.5 * scale;
                        ctx.beginPath();
                        ctx.moveTo(f.trail[t - 1].x, f.trail[t - 1].y);
                        ctx.lineTo(f.trail[t].x, f.trail[t].y);
                        ctx.stroke();
                    }
                }

                // Draw outer glow halo
                const haloR = 26 * scale;
                const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, haloR);
                glow.addColorStop(0, f.type === "heal" ? "rgba(52, 211, 153, 0.72)" : "rgba(56, 189, 248, 0.72)");
                glow.addColorStop(1, "rgba(0, 0, 0, 0)");
                ctx.globalAlpha = 1;
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(fx, fy, haloR, 0, Math.PI * 2);
                ctx.fill();

                // Draw luminous heart or EMP crystal
                if (f.type === "heal") {
                    const hs = 11.5 * scale;
                    drawHeartPath(ctx, fx, fy, hs);
                    const hg = ctx.createLinearGradient(fx - hs, fy - hs, fx + hs, fy + hs);
                    hg.addColorStop(0, "#d1fae5");
                    hg.addColorStop(0.5, "#34d399");
                    hg.addColorStop(1, "#059669");
                    ctx.fillStyle = hg;
                    ctx.fill();
                    ctx.strokeStyle = "#ecfdf5";
                    ctx.lineWidth = 1.4;
                    ctx.stroke();

                    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
                    ctx.beginPath();
                    ctx.arc(fx - hs * 0.34, fy - hs * 0.22, Math.max(1.2, hs * 0.14), 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    const cs = 11.5 * scale;
                    ctx.save();
                    ctx.translate(fx, fy);
                    ctx.rotate(now * 0.004);
                    drawDiamondPath(ctx, 0, 0, cs, 0.72);
                    const cg = ctx.createLinearGradient(-cs, -cs, cs, cs);
                    cg.addColorStop(0, "#f0f9ff");
                    cg.addColorStop(0.5, "#38bdf8");
                    cg.addColorStop(1, "#0284c7");
                    ctx.fillStyle = cg;
                    ctx.fill();
                    ctx.strokeStyle = "#e0f2fe";
                    ctx.lineWidth = 1.3;
                    ctx.stroke();
                    ctx.restore();
                }
            }

            // Floating score & event popups
            const pops = popupsRef.current;
            if (pops.length) {
                ctx.textAlign = "center";
                ctx.lineWidth = 3.5;
                ctx.strokeStyle = "rgba(4, 7, 18, 0.92)";
                for (let i = pops.length - 1; i >= 0; i--) {
                    const pop = pops[i];
                    if (!st.paused) {
                        pop.y += pop.vy * dtNorm;
                        pop.life -= 0.02 * dtNorm;
                    }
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

            // Full-arena brief tint flash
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
            ]
                .filter(Boolean)
                .join(" ")}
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
                aria-label="Արկադ ռեժիմի տպելու դաշտ"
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
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            fontSize: 11,
                            fontWeight: 800,
                            letterSpacing: "0.22em",
                            color: waveBanner.isBoss ? "#fda4af" : "var(--accent)",
                        }}
                    >
                        {waveBanner.isBoss && <CrownIcon size={13} />}
                        <span>{waveBanner.isBoss ? "ՎՏԱՆԳ · ԲՈՍՍԻ ԱԼԻՔ" : "ՆՈՐ ԱԼԻՔ"}</span>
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
                <div
                    className="shooter-kb-toast"
                    style={{ display: "inline-flex", alignItems: "center", gap: 7 }}
                >
                    <KeyboardIcon size={15} />
                    <span>{kbWarning}</span>
                </div>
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
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <KeyboardIcon size={13} />
                        <span>Ստեղնաշար՝ {lang === "hy" ? "ՀԱՅ" : "ENG"}</span>
                    </span>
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