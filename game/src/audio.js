// audio.js — every sound is synthesized with WebAudio oscillators.
// No audio files, no network. All calls are safe before any user gesture:
// the context is created lazily and every failure is swallowed.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function context() {
    if (ctx === null) {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        if (!AudioContext) return null;
        ctx = new AudioContext();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (muted) return;
    const ac = context();
    if (ac === null) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + duration);
      gain.gain.setValueAtTime(volume, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + duration);
    } catch {
      // Silence is better than a crash.
    }
  }

  return {
    // Short blip when the comet bounces off the shield or a wall.
    bounce() {
      tone(520, 0.06, 'square', 0.05);
    },
    // A chime that climbs with the combo when a shard shatters.
    breakShard(combo) {
      const base = 420 + Math.min(combo, 8) * 70;
      tone(base, 0.12, 'triangle', 0.09);
      tone(base * 1.5, 0.14, 'sine', 0.06, base * 2);
    },
    // Low thud when the comet falls past the shield.
    loseLife() {
      tone(220, 0.35, 'sawtooth', 0.09, 70);
    },
    // Rising arpeggio when a wave is cleared.
    waveClear() {
      [523, 659, 784, 1047].forEach((freq, i) => {
        setTimeout(() => tone(freq, 0.16, 'triangle', 0.08), i * 90);
      });
    },
    // Bright ping when a power-up is caught.
    powerup() {
      tone(880, 0.1, 'sine', 0.08, 1320);
    },
    // Fanfare on game over.
    gameOver() {
      [392, 330, 262, 196].forEach((freq, i) => {
        setTimeout(() => tone(freq, 0.22, 'triangle', 0.07), i * 130);
      });
    },
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
    unlock() {
      context();
    },
  };
}
