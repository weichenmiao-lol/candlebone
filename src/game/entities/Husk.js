import Phaser from "phaser";

export default class Husk extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, data) {
    super(scene, data.x, data.y, "husk");
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.amount = data.amount;
    this.setDepth(31);
    scene.tweens.add({
      targets: this,
      alpha: { from: 0.48, to: 1 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });
  }

  claim() {
    this.scene.sparkBurst(this.x, this.y - 14, 16);
    this.destroy();
  }
}
