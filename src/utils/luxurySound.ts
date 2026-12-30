/**
 * Pure Web Audio API Luxury Architectural Soundscape + Apple Picker-Wheel Scroll Sound + Real Mobile Haptics
 * - Triggers genuine iOS 17.4+ Taptic Engine haptics via hidden <input type="checkbox" switch> AND Android navigator.vibrate().
 * - Auto-arms tactile scroll/click sounds on first user gesture; speaker toggle controls ambient lounge pad + mute.
 * - 0 KB external audio assets, instant 0ms latency!
 */

class LuxurySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: OscillatorNode[] = [];
  private ambientEnabled = false;
  private muted = false;
  private lastTickTime = 0;
  private lastScrollTime = 0;
  private iosSwitchLabel: HTMLLabelElement | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.ensureContext();
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }
  }

  public isEnabled(): boolean {
    return this.ambientEnabled && !this.muted;
  }

  public toggle(): boolean {
    if (this.ambientEnabled && !this.muted) {
      this.disable();
      return false;
    }
    this.muted = false;
    this.enableAmbient();
    this.haptic('medium');
    return true;
  }

  /** Real Haptic Feedback: iOS 17.4+ Taptic Engine (<input switch>) + Android Vibration API */
  public haptic(style: 'light' | 'medium' | 'heavy' = 'light'): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    try {
      // Android / Chrome Vibration API
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        const ms = style === 'heavy' ? 18 : style === 'medium' ? 11 : 6;
        navigator.vibrate(ms);
      }
      // iOS 17.4+ Safari native Taptic Engine trigger via hidden <input type="checkbox" switch>
      if (!this.iosSwitchLabel && document.body) {
        const label = document.createElement('label');
        label.setAttribute('aria-hidden', 'true');
        label.style.cssText =
          'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.setAttribute('switch', '');
        label.appendChild(input);
        document.body.appendChild(label);
        this.iosSwitchLabel = label;
      }
      this.iosSwitchLabel?.click();
    } catch {
      // Ignore on unsupported desktop browsers
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.24;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1.0;
      this.sfxGain.connect(this.masterGain);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.0001;
      this.ambientGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public enableAmbient(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;
    this.ambientEnabled = true;
    this.muted = false;

    const now = ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(0.18, now, 0.45);

    if (this.ambientNodes.length === 0) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.connect(this.ambientGain);

      const freqs = [146.83, 220.0, 277.18, 329.63]; // Warm Dmaj9 architectural pad
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = (idx - 1.5) * 4;
        osc.connect(filter);
        osc.start();
        this.ambientNodes.push(osc);
      });
    }
  }

  public disable(): void {
    this.ambientEnabled = false;
    this.muted = true;
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(0.0001, now, 0.2);
  }

  /** Crisp Apple iOS Picker-Wheel / Rolex Bezel detent click + light haptic (ideal for scrolling!) */
  public playScrollTick(pitchIndex = 10): void {
    const nowMs = performance.now();
    if (nowMs - this.lastScrollTime < 38) return;
    this.lastScrollTime = nowMs;
    this.haptic('light');

    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    // Short damped woody-glass click transient (14ms)
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const baseFreq = 720 + Math.max(1, Math.min(20, pitchIndex)) * 28;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.48, now + 0.018);

    filter.type = 'bandpass';
    filter.frequency.value = 1450;
    filter.Q.value = 2.2;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  /** Crisp luxury elevator / floor-hover micro-chime pitched subtly by floor height (1..20) + light haptic */
  public playFloorTick(floorNumber: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastTickTime < 45) return;
    this.lastTickTime = nowMs;
    this.haptic('light');

    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const freq = 460 + Math.max(1, Math.min(20, floorNumber)) * 24;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + 0.04);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  /** Soft resonant glass/harp swell + medium haptic when flying 6x into a floor */
  public playEnterSwoosh(): void {
    this.haptic('heavy');
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    [587.33, 880.0, 1108.73].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.05 + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.68);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.72);
    });
  }
}

export const luxurySound = new LuxurySoundEngine();
