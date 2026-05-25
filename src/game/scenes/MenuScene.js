import Phaser from "phaser";
import gameState from "../state/gameState.js";

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super("Menu");
  }

  create() {
    this.cameras.main.setBackgroundColor("#08080b");
    const g = this.add.graphics();
    g.fillStyle(0x0b0c11, 1).fillRect(0, 0, 1280, 720);
    g.fillStyle(0x1b1515, 1).fillRect(0, 495, 1280, 225);
    for (let x = 65; x < 1250; x += 106) {
      g.lineStyle(2, 0x282127, 0.7).strokeRect(x, 216, 62, 279);
      g.lineStyle(3, 0x282127, 0.7).strokeCircle(x + 31, 216, 31);
    }
    g.fillStyle(0x030407, 0.84).fillRect(0, 0, 1280, 720);
    this.light = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    this.title = this.add
      .text(640, 216, "烛骨之城", {
        fontFamily: '"Noto Serif SC", "Songti SC", serif',
        fontSize: "72px",
        color: "#e9d8ba",
        letterSpacing: 10,
      })
      .setOrigin(0.5);
    this.add
      .text(640, 305, "C A N D L E B O N E", {
        fontFamily: "Georgia, serif",
        fontSize: "24px",
        color: "#a98964",
        letterSpacing: 7,
      })
      .setOrigin(0.5);
    this.add
      .text(640, 374, "生命、体力与光，都只剩一簇火。", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "18px",
        color: "#8f8478",
      })
      .setOrigin(0.5);
    const button = this.add
      .rectangle(640, 486, 230, 62, 0x161317, 0.92)
      .setStrokeStyle(1, 0x9b7047)
      .setInteractive({ useHandCursor: true });
    const buttonText = this.add
      .text(640, 486, "点 燃", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "24px",
        color: "#e5c590",
        letterSpacing: 6,
      })
      .setOrigin(0.5);
    button.on("pointerover", () => button.setFillStyle(0x2a1c17));
    button.on("pointerout", () => button.setFillStyle(0x161317, 0.92));
    button.on("pointerdown", () => {
      this.sound.context?.resume();
      gameState.beginJourney();
      this.scene.start("Level");
    });
    this.add
      .text(640, 631, "A / D 移动   SPACE 跳跃   J / K 攻击   L 翻滚   E 互动   F 举灯   R 休息", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "15px",
        color: "#766a60",
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: [button, buttonText], alpha: { from: 0.74, to: 1 }, duration: 1300, yoyo: true, repeat: -1 });
  }

  update(time) {
    const x = 640 + Math.sin(time * 0.0015) * 5;
    const y = 177 + Math.sin(time * 0.005) * 4;
    this.light.clear();
    this.light.fillStyle(0xe87535, 0.055).fillCircle(x, y, 190);
    this.light.fillStyle(0xffb34c, 0.11).fillCircle(x, y, 54);
    this.light.fillStyle(0xe35c2b, 1).fillTriangle(x - 11, y + 21, x + 11, y + 21, x, y - 32);
    this.light.fillStyle(0xffde81, 1).fillTriangle(x - 5, y + 15, x + 6, y + 15, x, y - 17);
  }
}
