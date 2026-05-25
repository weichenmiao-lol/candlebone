export default class FireBar {
  constructor(scene) {
    this.scene = scene;
    this.graphics = scene.add.graphics().setScrollFactor(0).setDepth(1002);
    this.label = scene.add
      .text(42, 27, "FIRE", { fontFamily: "Georgia", fontSize: "14px", color: "#bf9b6d", letterSpacing: 3 })
      .setScrollFactor(0)
      .setDepth(1003);
    this.valueText = scene.add
      .text(299, 27, "100", { fontFamily: "Georgia", fontSize: "13px", color: "#e8d3ae" })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(1003);
    this.update(100);
  }

  update(value) {
    const ratio = value / 100;
    this.valueText.setText(`${Math.ceil(value)}`);
    this.graphics.clear();
    this.graphics.fillStyle(0x08080b, 0.8).fillRoundedRect(28, 20, 284, 40, 4);
    this.graphics.lineStyle(1, 0x594534, 1).strokeRoundedRect(28, 20, 284, 40, 4);
    this.graphics.fillStyle(0x1b1210, 1).fillRect(88, 33, 202, 13);
    if (value > 0) {
      this.graphics.fillStyle(value < 30 ? 0xa63320 : 0xcd5d28, 1).fillRect(89, 34, 200 * ratio, 11);
      this.graphics.fillStyle(0xffc168, 0.8).fillRect(89, 34, 200 * ratio, 3);
      const flameX = 89 + 200 * ratio;
      this.graphics.fillStyle(0xffdc83, 0.85).fillTriangle(flameX - 5, 34, flameX + 4, 34, flameX, 26);
      this.graphics.fillStyle(0xe8742f, 0.75).fillCircle(flameX, 39, 7);
    }
  }
}
