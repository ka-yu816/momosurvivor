/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private bgmInterval: any = null;
  private currentBgmStep: number = 0;

  constructor() {
    // Lazy initialized on first user interaction to satisfy browser security
  }

  private init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopBGM();
    } else {
      this.startBGM();
    }
    return this.isMuted;
  }

  public getMutedState(): boolean {
    return this.isMuted;
  }

  // --- Sound Effects Synthesizers ---

  // 1. Sword Slash (Katana)
  public playSlash() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.15);

    // Dynamic bandpass filter sweep makes the slash "whoosh" sound crisp
    filter.type = "bandpass";
    filter.Q.value = 5;
    filter.frequency.setValueAtTime(3000, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  }

  // 2. Bite (Dog Attack)
  public playBite() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.05);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.12);

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  // 3. Monkey Throw (Squeak + Toss)
  public playMonkeyThrow() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    // Squeak
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1000, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(2500, ctx.currentTime + 0.05);
    osc.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  // 4. Pheasant Chirp (Quick high pitch double chirps)
  public playPheasant() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const chirp = (startTime: number) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1800, startTime);
      osc.frequency.exponentialRampToValueAtTime(3200, startTime + 0.04);
      osc.frequency.exponentialRampToValueAtTime(2200, startTime + 0.08);

      gainNode.gain.setValueAtTime(0.1, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.005, startTime + 0.09);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.1);
    };

    chirp(now);
    chirp(now + 0.07);
  }

  // 5. Coin (Koban) Pickup - Pentatonic ring
  public playCoin() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    // Traditional E Major/E5 bell
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime); // D6
    osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.06); // E6

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.22);
  }

  // 6. Food Recovery (Peach / Dango)
  public playHeal() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  // 7. Hit (Hurt Sound - Player gets hit)
  public playPlayerHurt() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.18);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  }

  // 8. Oni Slain (Enemy dies)
  public playOniDeath() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.16);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  }

  // 9. Shield Deflect
  public playShieldDeflect() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.04);
    osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.12);

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.13);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.13);
  }

  // 10. Level Up - Glorious Japanese Pentatonic scale fanfare (Yo scale)
  public playLevelUp() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const notes = [261.63, 293.66, 349.23, 392.00, 440.00, 523.25, 587.33, 698.46]; // Traditional Pentatonic Yo Scale: C4, D4, F4, G4, A4, C5, D5, F5
    const now = ctx.currentTime;

    notes.forEach((val, index) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(val, now + index * 0.08);

      gainNode.gain.setValueAtTime(0.0, now);
      gainNode.gain.linearRampToValueAtTime(0.25, now + index * 0.08 + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.005, now + index * 0.08 + 0.25);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + index * 0.08);
      osc.stop(now + index * 0.08 + 0.3);
    });
  }

  // 11. Game Over (Sad Shamisen descending pluck)
  public playGameOver() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const notes = [349.23, 293.66, 261.63, 196.00, 164.81]; // F4, D4, C4, G3, E3
    const now = ctx.currentTime;

    notes.forEach((val, index) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      // Sharp pulse attack simulates a pluck
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(val * 1.05, now + index * 0.18); // Pluck bend effect
      osc.frequency.exponentialRampToValueAtTime(val, now + index * 0.18 + 0.04);

      // Filter out high-frequency noise for shamisen sound
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1000, now);

      gainNode.gain.setValueAtTime(0.0, now);
      gainNode.gain.linearRampToValueAtTime(0.2, now + index * 0.18 + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.005, now + index * 0.18 + 0.4);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + index * 0.18);
      osc.stop(now + index * 0.18 + 0.5);
    });
  }

  // 12. Victory Fanfare (Celebratory Taiko + Yo Scale roll)
  public playVictory() {
    this.init();
    if (this.isMuted || !this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Orchestrate Taiko drum hits
    const hitTaiko = (time: number, isLoud: boolean = false) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(110, time);
      osc.frequency.exponentialRampToValueAtTime(45, time + 0.18);

      gainNode.gain.setValueAtTime(isLoud ? 0.4 : 0.25, time);
      gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.25);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.26);
    };

    // Roll
    hitTaiko(now, true);
    hitTaiko(now + 0.2);
    hitTaiko(now + 0.35);
    hitTaiko(now + 0.5, true);

    // Celebratory melody
    const melody = [392.00, 440.00, 523.25, 587.33, 698.46, 783.99, 880.00, 1046.50]; // G4, A4, C5, D5, F5, G5, A5, C6
    melody.forEach((val, index) => {
      const pTime = now + 0.6 + index * 0.12;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(val, pTime);

      gainNode.gain.setValueAtTime(0.0, now);
      gainNode.gain.linearRampToValueAtTime(0.2, pTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.002, pTime + 0.3);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(pTime);
      osc.stop(pTime + 0.3);
    });
  }

  // 13. Dynamic BGM - Traditional Japanese rhythm track (Light Taiko + occasional Shamisen notes)
  public startBGM() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    this.stopBGM(); // Ensure clean starting state

    const ctx = this.ctx;
    const intervalMs = 280; // tempo around 107 BPM
    this.currentBgmStep = 0;

    // Yo Scale relative indices: 0: C4 (261.63), 1: D4 (293.66), 2: F4 (349.23), 3: G4 (392.00), 4: A4 (440.00), 5: C5 (523.25)
    const scale = [261.63, 293.66, 349.23, 392.00, 440.00, 523.25];
    const drumPattern = [
      true,  false, false, true,  // step 0-3
      false, true,  false, false, // step 4-7
      true,  false, true,  false, // step 8-11
      true,  false, false, false  // step 12-15
    ];

    // Shamisen motif pattern: step index mapped to scale index (-1 for silence)
    const shamisenPattern = [
      0, -1,  2, -1,
      3, -1,  4, -1,
      2, -1,  3,  1,
      0, -1, -1, -1
    ];

    this.bgmInterval = setInterval(() => {
      if (this.isMuted || !ctx) return;

      const now = ctx.currentTime;
      const step = this.currentBgmStep % 16;

      // 1. Play Taiko Drum simulation (Heavy wood/skin drum)
      if (drumPattern[step]) {
        const isDownbeat = step === 0 || step === 8 || step === 12;
        const oTaiko = ctx.createOscillator();
        const gTaiko = ctx.createGain();

        oTaiko.type = "triangle";
        // Low drum punch
        const baseFreq = isDownbeat ? 65 : 85;
        oTaiko.frequency.setValueAtTime(baseFreq, now);
        oTaiko.frequency.exponentialRampToValueAtTime(30, now + 0.18);

        gTaiko.gain.setValueAtTime(isDownbeat ? 0.3 : 0.15, now);
        gTaiko.gain.exponentialRampToValueAtTime(0.002, now + 0.22);

        oTaiko.connect(gTaiko);
        gTaiko.connect(ctx.destination);
        oTaiko.start(now);
        oTaiko.stop(now + 0.25);
      }

      // 2. Play occasional Shamisen string pluck
      const noteIdx = shamisenPattern[step];
      if (noteIdx !== -1 && Math.random() < 0.85) {
        const oSham = ctx.createOscillator();
        const gSham = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        oSham.type = "sawtooth";
        const targetFreq = scale[noteIdx] * (step % 2 === 0 ? 1 : 1.5); // Add organic variety/harmony
        oSham.frequency.setValueAtTime(targetFreq * 1.04, now); // string pluck bend
        oSham.frequency.exponentialRampToValueAtTime(targetFreq, now + 0.05);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1100, now);

        gSham.gain.setValueAtTime(0.05, now);
        gSham.gain.exponentialRampToValueAtTime(0.002, now + 0.35);

        oSham.connect(filter);
        filter.connect(gSham);
        gSham.connect(ctx.destination);

        oSham.start(now);
        oSham.stop(now + 0.4);
      }

      this.currentBgmStep++;
    }, intervalMs);
  }

  public stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

export const audio = new AudioEngine();
export default audio;
