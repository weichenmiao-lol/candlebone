export default class AudioManager {
  constructor(scene) {
    this.scene = scene;
    this.ctx = scene.sound.context;
    this.hum = null;
    this.humGain = null;
  }

  unlock() {
    if (this.ctx?.state === "suspended") this.ctx.resume();
  }

  tone(type, frequency, duration, volume = 0.05, glide = null) {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (glide) osc.frequency.exponentialRampToValueAtTime(glide, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  attack(heavy = false) {
    this.tone("sawtooth", heavy ? 115 : 220, heavy ? 0.22 : 0.11, 0.055, heavy ? 62 : 120);
  }

  hurt() {
    this.tone("triangle", 170, 0.32, 0.1, 42);
  }

  rest() {
    this.tone("sine", 250, 0.45, 0.06, 700);
  }

  bossPulse() {
    this.tone("sine", 48, 1.15, 0.08, 32);
  }

  beginHum() {
    if (!this.ctx || this.ctx.state !== "running" || this.hum) return;
    this.hum = this.ctx.createOscillator();
    this.humGain = this.ctx.createGain();
    this.hum.type = "triangle";
    this.hum.frequency.value = 57;
    this.humGain.gain.value = 0.012;
    this.hum.connect(this.humGain).connect(this.ctx.destination);
    this.hum.start();
  }

  setHum(level) {
    if (this.humGain) this.humGain.gain.value = 0.004 + level * 0.012;
  }

  destroy() {
    if (this.hum) this.hum.stop();
    this.hum = null;
  }
}
