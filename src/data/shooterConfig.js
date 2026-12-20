import { FALLING_WORDS } from "./texts";

export const WORDS_PER_WAVE = 10;
export const DIFFICULTY_ORDER = ["easy", "medium", "hard"];
export const SHOOTER_BEST_KEY = "helios_shooter_best_v2";
export const LEGACY_BEST_KEY = "helios_shooter_best";
export const SHOOTER_DIFF_KEY = "helios_shooter_difficulty";

export const DIFFICULTIES = {
  easy: {
    id: "easy",
    label: "Easy",
    labelHy: "Հեշտ",
    emoji: "🟢",
    color: "#34d399",
    softBg: "rgba(52, 211, 153, 0.14)",
    gridColor: "rgba(52, 211, 153, 0.11)",
    summary: "5 կյանք · 2 EMP · ×1",
    lives: 5,
    startEmp: 2,
    maxEmp: 3,
    empPerCombo: 10,
    freezeMs: 5500,
    scoreMult: 1,
    specialChance: 0.34,
    allowHeal: true,
    bossEveryWaves: 4,
    baseSpeed: 0.052,
    speedStep: 0.006,
    speedRand: 0.004,
    maxSpeed: 0.16,
    specialSpeedBase: 0.048,
    specialSpeedStep: 0.005,
    specialMaxSpeed: 0.15,
    bossSpeedBase: 0.028,
    bossSpeedStep: 0.003,
    bossMaxSpeed: 0.09,
    startWords: 1,
    minActiveWords: 1,
    maxWordsBase: 2,
    maxWordsCap: 2,
    bossMaxWords: 1,
    wavePerExtraWord: 5,
    spawnCooldownMs: 950,
    minTopGapY: 44,
    starSpeedMult: 0.65,
  },
  medium: {
    id: "medium",
    label: "Medium",
    labelHy: "Միջին",
    emoji: "🟡",
    color: "#fbbf24",
    softBg: "rgba(251, 191, 36, 0.14)",
    gridColor: "rgba(251, 191, 36, 0.10)",
    summary: "3 կյանք · 1 EMP · ×2",
    lives: 3,
    startEmp: 1,
    maxEmp: 3,
    empPerCombo: 15,
    freezeMs: 4000,
    scoreMult: 2,
    specialChance: 0.2,
    allowHeal: true,
    bossEveryWaves: 3,
    baseSpeed: 0.115,
    speedStep: 0.015,
    speedRand: 0.008,
    maxSpeed: 0.36,
    specialSpeedBase: 0.105,
    specialSpeedStep: 0.013,
    specialMaxSpeed: 0.32,
    bossSpeedBase: 0.056,
    bossSpeedStep: 0.006,
    bossMaxSpeed: 0.18,
    startWords: 2,
    minActiveWords: 2,
    maxWordsBase: 3,
    maxWordsCap: 5,
    bossMaxWords: 2,
    wavePerExtraWord: 2,
    spawnCooldownMs: 420,
    minTopGapY: 18,
    starSpeedMult: 1.25,
  },
  hard: {
    id: "hard",
    label: "Hard",
    labelHy: "Դժվար",
    emoji: "🔴",
    color: "#fb7185",
    softBg: "rgba(251, 113, 133, 0.14)",
    gridColor: "rgba(251, 113, 133, 0.16)",
    summary: "2 կյանք · 0 EMP · ×3 · առանց 💚",
    lives: 2,
    startEmp: 0,
    maxEmp: 3,
    empPerCombo: 25,
    freezeMs: 2500,
    scoreMult: 3,
    specialChance: 0.1,
    allowHeal: false,
    bossEveryWaves: 2,
    baseSpeed: 0.205,
    speedStep: 0.024,
    speedRand: 0.014,
    maxSpeed: 0.52,
    specialSpeedBase: 0.19,
    specialSpeedStep: 0.02,
    specialMaxSpeed: 0.46,
    bossSpeedBase: 0.088,
    bossSpeedStep: 0.01,
    bossMaxSpeed: 0.26,
    startWords: 3,
    minActiveWords: 3,
    maxWordsBase: 4,
    maxWordsCap: 7,
    bossMaxWords: 3,
    wavePerExtraWord: 1,
    spawnCooldownMs: 180,
    minTopGapY: 6,
    starSpeedMult: 2.3,
  },
};

export const KIND_META = {
  heal: { badge: "💚 +1 ԿՅԱՆՔ", color: "#34d399" },
  emp: { badge: "❄️ +1 EMP", color: "#38bdf8" },
  bomb: { badge: "💣 ՊԱՅԹՅՈՒՆ", color: "#fb923c" },
  boss: { badge: "👑 ԲՈՍՍ", color: "#fbbf24" },
};

export const BOSS_WORDS = {
  hy: [
    "տիեզերանավ",
    "աստղաբույլ",
    "արեգակնային",
    "ճառագայթում",
    "լուսարձակում",
    "հրավառություն",
    "գալակտիկա",
    "մոլորակային",
    "կայծակնային",
    "երկնաքարեր",
    "հրթիռակայան",
    "աստղադիտակ",
  ],
  en: [
    "constellation",
    "supernova",
    "interstellar",
    "hyperdrive",
    "thunderbolt",
    "singularity",
    "luminosity",
    "astrophysics",
    "chronosphere",
    "starbreaker",
  ],
};

export function getDifficultyConfig(id) {
  return DIFFICULTIES[id] || DIFFICULTIES.medium;
}

export function getMaxActiveWords(cfg, wave, hasBoss) {
  if (hasBoss) return cfg.bossMaxWords;
  return Math.min(
    cfg.maxWordsCap,
    cfg.maxWordsBase + Math.floor(Math.max(0, wave - 1) / cfg.wavePerExtraWord)
  );
}

function pickWordPool(basePool, kind, cfg, wave) {
  if (kind === "boss") return BOSS_WORDS.hy;
  if (kind !== "normal") {
    const shortWords = basePool.filter((w) => w.length >= 2 && w.length <= 5);
    return shortWords.length >= 4 ? shortWords : basePool;
  }

  if (cfg.id === "easy") {
    const filtered =
      wave <= 4
        ? basePool.filter((w) => w.length <= 4)
        : basePool.filter((w) => w.length <= 5);
    return filtered.length >= 6 ? filtered : basePool;
  }

  if (cfg.id === "hard") {
    const long6 = basePool.filter((w) => w.length >= 6);
    if (long6.length >= 8) return long6;
    const long5 = basePool.filter((w) => w.length >= 5);
    if (long5.length >= 5) return long5;
    return basePool;
  }

  const medFiltered =
    wave <= 3
      ? basePool.filter((w) => w.length >= 4 && w.length <= 6)
      : basePool.filter((w) => w.length >= 4 && w.length <= 8);
  return medFiltered.length >= 6 ? medFiltered : basePool;
}

export function makeEnemyWord(
  lang,
  wave,
  existing = [],
  forcedKind = null,
  posMap = null,
  difficultyId = "medium"
) {
  const cfg = getDifficultyConfig(difficultyId);
  const kind = forcedKind || "normal";
  const basePool = FALLING_WORDS[lang] || FALLING_WORDS.en;
  const used = new Set(existing.map((w) => w.text));

  const pool =
    kind === "boss"
      ? BOSS_WORDS[lang] || BOSS_WORDS.en
      : pickWordPool(basePool, kind, cfg, wave);

  const candidates = pool.filter((w) => !used.has(w));
  const list = candidates.length ? candidates : pool;
  const text = list[Math.floor(Math.random() * list.length)];

  let x = kind === "boss" ? 50 : 16 + Math.random() * 68;
  if (kind !== "boss") {
    for (let attempt = 0; attempt < 6; attempt++) {
      const candidateX = 16 + Math.random() * 68;
      const crowded = existing.some((w) => {
        const live = posMap?.get(w.id);
        const ly = live ? live.y : w.y;
        const lx = live ? live.x : w.x;
        return ly < 28 && Math.abs(lx - candidateX) < 20;
      });
      if (!crowded) {
        x = candidateX;
        break;
      }
    }
  }

  const waveStep = Math.max(0, wave - 1);
  const speed =
    kind === "boss"
      ? Math.min(cfg.bossMaxSpeed, cfg.bossSpeedBase + waveStep * cfg.bossSpeedStep)
      : kind !== "normal"
      ? Math.min(
          cfg.specialMaxSpeed,
          cfg.specialSpeedBase + waveStep * cfg.specialSpeedStep + Math.random() * cfg.speedRand
        )
      : Math.min(
          cfg.maxSpeed,
          cfg.baseSpeed + waveStep * cfg.speedStep + Math.random() * cfg.speedRand
        );

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    typedCount: 0,
    x,
    y: kind === "boss" ? 5 : -5,
    speed,
    kind,
  };
}

export function createInitialEnemies(lang, difficultyId = "medium", posMap = null) {
  const cfg = getDifficultyConfig(difficultyId);
  const presets =
    cfg.startWords === 3
      ? [
          { x: 22, y: 8 },
          { x: 50, y: -2 },
          { x: 78, y: -12 },
        ]
      : cfg.startWords === 2
      ? [
          { x: 32, y: 8 },
          { x: 68, y: -6 },
        ]
      : [{ x: 50, y: 10 }];

  const created = [];
  for (let i = 0; i < presets.length; i++) {
    const word = makeEnemyWord(lang, 1, created, "normal", posMap, cfg.id);
    word.x = presets[i].x;
    word.y = presets[i].y;
    created.push(word);
    if (posMap) {
      posMap.set(word.id, {
        x: word.x,
        y: word.y,
        speed: word.speed,
        kind: word.kind,
      });
    }
  }
  return created;
}

export function chooseSpawnKind(
  existing,
  wave,
  lives,
  empCharges,
  difficultyId = "medium"
) {
  const cfg = getDifficultyConfig(difficultyId);
  if (existing.some((w) => w.kind && w.kind !== "normal" && w.kind !== "boss")) {
    return "normal";
  }
  if (Math.random() > cfg.specialChance) return "normal";
  if (cfg.allowHeal && lives < cfg.lives && Math.random() < 0.5) return "heal";
  if (empCharges < cfg.maxEmp && Math.random() < 0.52) return "emp";
  return "bomb";
}

function emptyLangRecord() {
  return {
    hy: { score: 0, wave: 1 },
    en: { score: 0, wave: 1 },
  };
}

export function loadShooterBest() {
  const fallback = {
    easy: emptyLangRecord(),
    medium: emptyLangRecord(),
    hard: emptyLangRecord(),
  };

  try {
    const rawV2 = localStorage.getItem(SHOOTER_BEST_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      return {
        easy: { ...emptyLangRecord(), ...(parsed.easy || {}) },
        medium: { ...emptyLangRecord(), ...(parsed.medium || {}) },
        hard: { ...emptyLangRecord(), ...(parsed.hard || {}) },
      };
    }

    const rawLegacy = localStorage.getItem(LEGACY_BEST_KEY);
    if (rawLegacy) {
      const legacy = JSON.parse(rawLegacy);
      fallback.medium = {
        hy: {
          score: Number(legacy?.hy?.score) || 0,
          wave: Number(legacy?.hy?.wave) || 1,
        },
        en: {
          score: Number(legacy?.en?.score) || 0,
          wave: Number(legacy?.en?.wave) || 1,
        },
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return fallback;
}

export function saveShooterBest(data) {
  try {
    localStorage.setItem(SHOOTER_BEST_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage write errors
  }
}

export function loadSavedDifficulty() {
  try {
    const raw = localStorage.getItem(SHOOTER_DIFF_KEY);
    if (raw && DIFFICULTIES[raw]) return raw;
  } catch {
    // Ignore storage read errors
  }
  return "medium";
}

export function saveDifficulty(id) {
  try {
    localStorage.setItem(SHOOTER_DIFF_KEY, id);
  } catch {
    // Ignore storage write errors
  }
}