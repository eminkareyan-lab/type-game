let sharedAudioCtx = null;

function getAudioCtx() {
  if (typeof window === "undefined") return null;
  if (!sharedAudioCtx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    sharedAudioCtx = new AudioCtor();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playArcadeTone(type, enabled) {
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