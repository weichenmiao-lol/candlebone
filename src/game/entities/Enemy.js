import Phaser from "phaser";

const TYPES = {
  acolyte: {
    name: "失火徒",
    texture: "acolyte",
    hp: 32,
    speed: 42,
    range: 60,
    damage: 12,
    windup: 610,
    cooldown: 1250,
    reward: 2,
  },
  infant: {
    name: "抱灯婴",
    texture: "infant",
    hp: 25,
    speed: 94,
    range: 92,
    damage: 15,
    windup: 360,
    cooldown: 1020,
    reward: 3,
  },
  guard: {
    name: "骨钟卫",
    texture: "guard",
    hp: 74,
    speed: 28,
    range: 118,
    damage: 25,
    windup: 900,
    cooldown: 1850,
    reward: 5,
  },
  ember: {
    name: "余烬尸",
    texture: "ember",
    hp: 55,
    speed: 62,
    range: 70,
    damage: 18,
    windup: 470,
    cooldown: 1150,
    reward: 20,
  },
};

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, spawn) {
    const config = TYPES[spawn.type];
    super(scene, spawn.x, spawn.y, config.texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.config = config;
    this.spawn = spawn;
    this.hp = config.hp;
    this.type = spawn.type;
    this.corpseId = spawn.corpseId;
    this.nextAttack = 0;
    this.isWinding = false;
    this.dead = false;
    this.setDepth(36);
    this.setCollideWorldBounds(true);
    const body = this.type === "guard" ? [52, 80, 14, 10] : [38, 58, 13, 16];
    this.body.setSize(body[0], body[1]).setOffset(body[2], body[3]);
    this.warning = scene.add
      .text(this.x, this.y - 70, "", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "24px",
        color: "#edb266",
      })
      .setOrigin(0.5)
      .setDepth(62)
      .setVisible(false);
  }

  update(time, player) {
    if (this.dead || !this.active || this.scene.isDying || this.scene.dialog.active) {
      this.setVelocityX(0);
      return;
    }
    this.warning.setPosition(this.x, this.y - this.displayHeight * 0.62);
    const dx = player.x - this.x;
    const dy = Math.abs(player.y - this.y);
    const distance = Math.abs(dx);
    if (distance > 490 || dy > 150) {
      this.setVelocityX(0);
      return;
    }
    if (this.isWinding) return;
    this.setFlipX(dx < 0);
    if (distance <= this.config.range && time > this.nextAttack) {
      this.windup(player);
    } else {
      this.setVelocityX(Math.sign(dx) * this.config.speed);
    }
  }

  windup(player) {
    this.isWinding = true;
    this.setVelocityX(0);
    this.setTint(this.type === "ember" ? 0xe66e40 : 0xb86b43);
    this.warning.setText(this.type === "guard" ? "咚" : "!").setVisible(true);
    this.scene.time.delayedCall(this.config.windup, () => {
      if (!this.active || this.dead || this.scene.isDying) return;
      if (this.scene.dialog.active) {
        this.clearTint();
        this.warning.setVisible(false);
        this.isWinding = false;
        this.nextAttack = this.scene.time.now + this.config.cooldown;
        return;
      }
      this.clearTint();
      this.warning.setVisible(false);
      const direction = Math.sign(player.x - this.x) || 1;
      if (this.type === "infant") this.setVelocityX(direction * 330);
      const close = Math.abs(player.x - this.x) <= this.config.range + (this.type === "infant" ? 44 : 0);
      const aligned = Math.abs(player.y - this.y) < 95;
      if (close && aligned) this.scene.damagePlayer(this.config.damage);
      this.scene.showEnemyStrike(this.x + direction * this.config.range * 0.48, this.y - 15, this.type);
      this.isWinding = false;
      this.nextAttack = this.scene.time.now + this.config.cooldown;
    });
  }

  takeDamage(amount, direction) {
    if (this.dead) return;
    this.hp -= amount;
    this.setVelocityX(direction * 112);
    this.setTintFill(0xffc277);
    this.scene.time.delayedCall(100, () => this.active && this.clearTint());
    if (this.hp <= 0) this.die();
  }

  die() {
    this.dead = true;
    this.warning.destroy();
    this.scene.sparkBurst(this.x, this.y - 24, this.type === "guard" ? 14 : 9);
    if (this.type === "ember") {
      this.scene.fireSystem.restore(20);
      this.scene.clearEmberCorpse(this.corpseId);
    } else {
      this.scene.fireSystem.restore(this.config.reward);
    }
    this.disableBody(true, true);
  }

  destroy(fromScene) {
    this.warning?.destroy();
    super.destroy(fromScene);
  }
}
