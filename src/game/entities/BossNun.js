import Phaser from "phaser";

export default class BossNun extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "boss");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(38);
    this.setCollideWorldBounds(true);
    this.body.setSize(62, 110).setOffset(29, 16);
    this.hp = 100;
    this.phase = 1;
    this.activeFight = false;
    this.isWinding = false;
    this.staggerUntil = 0;
    this.nextAttack = 0;
    this.dead = false;
    this.warning = scene.add.text(x, y - 100, "", {
      fontFamily: '"Noto Serif SC", serif',
      fontSize: "26px",
      color: "#d26943",
    }).setOrigin(0.5).setDepth(62).setVisible(false);
  }

  beginFight() {
    this.activeFight = true;
    this.nextAttack = this.scene.time.now + 1000;
  }

  update(time, player) {
    this.warning.setPosition(this.x, this.y - 112);
    if (!this.activeFight || this.dead || this.scene.dialog.active || this.scene.isDying) {
      this.setVelocityX(0);
      return;
    }
    if (time < this.staggerUntil) {
      this.setVelocityX(0);
      this.setTint(0xb99779);
      return;
    }
    this.clearTint();
    if (this.isWinding) return;
    const dx = player.x - this.x;
    const distance = Math.abs(dx);
    this.setFlipX(dx < 0);
    if (time >= this.nextAttack && distance < (this.phase === 2 ? 260 : 118)) {
      if (this.phase === 2 && Phaser.Math.Between(0, 10) > 5) this.summonRing();
      else this.sweep(player);
    } else {
      this.setVelocityX(Math.sign(dx) * (this.phase === 2 ? 60 : 34));
    }
  }

  sweep(player) {
    this.isWinding = true;
    this.setVelocityX(0);
    this.setTint(0x8e3229);
    this.warning.setText("举烛").setVisible(true);
    const delay = this.phase === 2 ? 430 : 760;
    this.scene.time.delayedCall(delay, () => {
      if (!this.active || this.dead || this.scene.isDying) return;
      if (this.scene.dialog.active) {
        this.warning.setVisible(false);
        this.clearTint();
        this.isWinding = false;
        this.nextAttack = this.scene.time.now + 650;
        return;
      }
      this.warning.setVisible(false);
      this.clearTint();
      const direction = Math.sign(player.x - this.x) || 1;
      this.scene.showEnemyStrike(this.x + direction * 64, this.y - 42, "boss");
      if (Math.abs(player.x - this.x) < 142 && Math.abs(player.y - this.y) < 118) {
        this.scene.damagePlayer(this.phase === 2 ? 24 : 20);
      }
      this.isWinding = false;
      this.nextAttack = this.scene.time.now + (this.phase === 2 ? 650 : 1220);
    });
  }

  summonRing() {
    this.isWinding = true;
    this.setVelocityX(0);
    this.warning.setText("焚环").setVisible(true);
    this.scene.time.delayedCall(480, () => {
      if (!this.active || this.dead) return;
      if (this.scene.dialog.active) {
        this.warning.setVisible(false);
        this.isWinding = false;
        this.nextAttack = this.scene.time.now + 650;
        return;
      }
      this.warning.setVisible(false);
      this.scene.spawnFireRing(this.x, Math.sign(this.scene.player.x - this.x) || -1);
      this.isWinding = false;
      this.nextAttack = this.scene.time.now + 820;
    });
  }

  takeDamage(amount) {
    if (this.dead || this.scene.time.now < this.staggerUntil && amount <= 0) return;
    this.hp = Phaser.Math.Clamp(this.hp - amount, 0, 100);
    this.scene.updateBossBar(this.hp);
    this.setTintFill(0xffc27e);
    this.scene.time.delayedCall(110, () => this.active && this.clearTint());
    if (this.hp <= 50 && this.phase === 1) {
      this.phase = 2;
      this.scene.beginBossPhaseTwo();
    }
    if (this.hp <= 0) this.die();
  }

  kneel() {
    this.staggerUntil = this.scene.time.now + 5200;
    this.setScale(1, 0.78);
    this.scene.time.delayedCall(5200, () => this.active && this.setScale(1));
  }

  die() {
    this.dead = true;
    this.warning.destroy();
    this.scene.defeatBoss();
    this.disableBody(true, true);
  }
}
