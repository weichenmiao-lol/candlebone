import Phaser from "phaser";

export default class EndingScene extends Phaser.Scene {
  constructor() {
    super("Ending");
  }

  init(data) {
    this.litAll = Boolean(data.litAll);
  }

  create() {
    this.cameras.main.setBackgroundColor("#07070b");
    const g = this.add.graphics();
    g.fillStyle(0x090a0f, 1).fillRect(0, 0, 1280, 720);
    g.lineStyle(2, 0x211c22, 1).strokeCircle(640, 230, 150).strokeCircle(640, 230, 190);
    for (let i = 0; i < (this.litAll ? 3 : 1); i += 1) {
      const x = 570 + i * 70;
      g.fillStyle(0x554036, 1).fillRect(x - 10, 236, 20, 52);
      g.fillStyle(0xee7135, 1).fillTriangle(x - 10, 235, x + 10, 235, x, 202);
      g.fillStyle(0xffc46b, 0.9).fillCircle(x, 222, 6);
    }
    this.add
      .text(640, 100, "余 烬", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "47px",
        color: "#dfc9a5",
        letterSpacing: 12,
      })
      .setOrigin(0.5);
    const line = this.litAll
      ? "“原来……我守的不是灯。\n是有人回来时，还能认得路。”"
      : "“你走得很快。\n快到没有听见任何人告别。”";
    this.add
      .text(640, 372, line, {
        fontFamily: '"Noto Serif SC", serif',
        align: "center",
        fontSize: "27px",
        lineSpacing: 20,
        color: "#d8c9b5",
      })
      .setOrigin(0.5);
    const restart = this.add
      .rectangle(640, 570, 244, 62, 0x161317)
      .setStrokeStyle(1, 0x896242)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(640, 570, "重新点燃", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "22px",
        color: "#e8cc99",
        letterSpacing: 5,
      })
      .setOrigin(0.5);
    restart.on("pointerdown", () => this.scene.start("Menu"));
  }
}
