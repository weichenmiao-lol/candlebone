import Phaser from "phaser";

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "player");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(40);
    this.setCollideWorldBounds(true);
    this.body.setSize(30, 68).setOffset(17, 14);
    this.facing = 1;
    this.attackUntil = 0;
    this.rollUntil = 0;
    this.invulnerableUntil = 0;
    this.hurtUntil = 0;
    this.flame = scene.add.graphics().setDepth(46);
    this.aura = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(20);
  }

  canAttack() {
    const now = this.scene.time.now;
    return now > this.attackUntil && now > this.rollUntil && !this.scene.dialog?.active && !this.scene.isDying;
  }

  canMove() {
    const now = this.scene.time.now;
    return now > this.attackUntil && !this.scene.dialog?.active && !this.scene.isDying;
  }

  beginAttack(heavy) {
    this.attackUntil = this.scene.time.now + (heavy ? 610 : 290);
    this.setVelocityX(0);
  }

  roll() {
    if (!this.canAttack() || !this.scene.fireSystem.canSpend(8)) return;
    this.scene.fireSystem.spend(8);
    this.rollUntil = this.scene.time.now + 420;
    this.invulnerableUntil = this.rollUntil;
    this.setVelocityX(this.facing * 475);
    this.setVelocityY(0);
    this.scene.sparkBurst(this.x, this.y - 14, 5);
  }

  isInvulnerable() {
    return this.scene.time.now < this.invulnerableUntil;
  }

  updateVisual(fireValue, lanternRaised) {
    const now = this.scene.time.now;
    const ratio = fireValue / 100;
    const flutter = Math.sin(now * 0.018) * 2;
    const flameScale = 0.45 + ratio * 0.8 + (lanternRaised ? 0.18 : 0);
    const flameX = this.x + (lanternRaised ? this.facing * 14 : 0);
    const flameY = this.y - 45 - (lanternRaised ? 10 : 0);
    this.setAlpha(now < this.hurtUntil && Math.floor(now / 55) % 2 === 0 ? 0.42 : 1);
    this.setAngle(now < this.rollUntil ? this.facing * 90 : 0);
    this.flame.clear();
    this.flame.fillStyle(0xffa127, 0.32).fillCircle(flameX, flameY, 17 * flameScale);
    this.flame
      .fillStyle(0xdb5325, 1)
      .fillTriangle(flameX - 8 * flameScale, flameY + 10 * flameScale, flameX + 8 * flameScale, flameY + 10 * flameScale, flameX + flutter, flameY - 22 * flameScale);
    this.flame
      .fillStyle(0xffd77a, 1)
      .fillTriangle(flameX - 4 * flameScale, flameY + 7 * flameScale, flameX + 5 * flameScale, flameY + 7 * flameScale, flameX - flutter * 0.4, flameY - 12 * flameScale);
    this.aura.clear();
    this.aura.fillStyle(0xff8a36, 0.04 + ratio * 0.035).fillCircle(flameX, flameY + 20, lanternRaised ? 170 : 90);
    this.aura.fillStyle(0xffb04d, 0.05 + ratio * 0.035).fillCircle(flameX, flameY + 10, lanternRaised ? 86 : 42);
  }

  markHurt() {
    this.hurtUntil = this.scene.time.now + 330;
    this.invulnerableUntil = this.scene.time.now + 760;
  }

  destroy(fromScene) {
    this.flame?.destroy();
    this.aura?.destroy();
    super.destroy(fromScene);
  }
}
