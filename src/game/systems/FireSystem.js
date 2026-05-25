import Phaser from "phaser";
import gameState from "../state/gameState.js";

export default class FireSystem {
  constructor(scene, onChange) {
    this.scene = scene;
    this.onChange = onChange;
    this.fire = gameState.fire;
    this.lanternDrainClock = 0;
    this.emit();
  }

  emit() {
    gameState.fire = this.fire;
    this.onChange?.(this.fire);
  }

  canSpend(amount) {
    return this.fire >= amount;
  }

  spend(amount) {
    if (this.fire <= 0) return false;
    this.fire = Phaser.Math.Clamp(this.fire - amount, 0, 100);
    this.emit();
    if (this.fire <= 0) this.scene.triggerDeath(0);
    return true;
  }

  hurt(amount) {
    const before = this.fire;
    this.fire = Phaser.Math.Clamp(this.fire - amount, 0, 100);
    this.emit();
    if (this.fire <= 0) this.scene.triggerDeath(before);
  }

  restore(amount) {
    this.fire = Phaser.Math.Clamp(this.fire + amount, 0, 100);
    this.emit();
  }

  refill() {
    this.fire = 100;
    this.emit();
  }

  update(delta, lanternRaised) {
    if (!lanternRaised) {
      this.lanternDrainClock = 0;
      return;
    }
    this.lanternDrainClock += delta;
    if (this.lanternDrainClock >= 350) {
      this.lanternDrainClock -= 350;
      this.spend(1);
    }
  }
}
