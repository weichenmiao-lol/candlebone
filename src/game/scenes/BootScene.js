import Phaser from "phaser";

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  create() {
    this.createTextures();
    this.scene.start("Menu");
  }

  createTextures() {
    const make = (key, width, height, draw) => {
      const graphics = this.make.graphics({ add: false });
      draw(graphics);
      graphics.generateTexture(key, width, height);
      graphics.destroy();
    };

    make("player", 64, 94, (g) => {
      g.fillStyle(0x2a2322, 1).fillEllipse(32, 88, 42, 8);
      g.fillStyle(0xe3c7a3, 1).fillRoundedRect(18, 22, 29, 62, 8);
      g.fillStyle(0xc4966d, 1).fillRect(19, 58, 28, 26);
      g.fillStyle(0xf4dfbf, 0.65).fillRect(22, 28, 5, 44);
      g.fillStyle(0x211b1b, 1).fillRect(29, 17, 5, 11);
      g.fillStyle(0xd2b18d, 1).fillCircle(23, 85, 4).fillCircle(43, 85, 4);
    });
    make("acolyte", 66, 84, (g) => {
      g.fillStyle(0x13151a, 1).fillRoundedRect(17, 25, 33, 55, 10);
      g.fillStyle(0x332a29, 1).fillCircle(33, 19, 15);
      g.lineStyle(4, 0x6e5141, 1).lineBetween(20, 37, 8, 58).lineBetween(46, 37, 56, 55);
      g.fillStyle(0xbd4d24, 0.9).fillCircle(32, 34, 4);
    });
    make("infant", 64, 74, (g) => {
      g.fillStyle(0x161519, 1).fillEllipse(31, 51, 43, 27);
      g.fillStyle(0x302827, 1).fillCircle(29, 27, 15);
      g.fillStyle(0xc45d2b, 1).fillCircle(45, 45, 8);
      g.fillStyle(0xffbb55, 0.8).fillCircle(45, 43, 3);
    });
    make("guard", 82, 102, (g) => {
      g.fillStyle(0x12151a, 1).fillRoundedRect(16, 20, 50, 78, 6);
      g.fillStyle(0x403a37, 1).fillCircle(41, 19, 18);
      g.lineStyle(5, 0x84634a, 1).strokeCircle(40, 53, 18);
      g.lineStyle(4, 0x826141, 1).lineBetween(64, 36, 76, 85);
    });
    make("ember", 68, 88, (g) => {
      g.fillStyle(0x161317, 1).fillRoundedRect(16, 24, 37, 60, 8);
      g.fillStyle(0x392423, 1).fillCircle(34, 20, 15);
      g.lineStyle(2, 0xd4582d, 0.85).lineBetween(22, 38, 42, 62).lineBetween(43, 33, 28, 72);
      g.fillStyle(0xe27335, 0.85).fillCircle(33, 29, 5);
    });
    make("boss", 120, 146, (g) => {
      g.fillStyle(0x171218, 1).fillTriangle(60, 4, 22, 130, 98, 130);
      g.fillStyle(0x30232a, 1).fillCircle(60, 29, 24);
      g.fillStyle(0x0d0c10, 1).fillCircle(60, 30, 13);
      g.lineStyle(5, 0x8b593d, 1).lineBetween(82, 49, 106, 126);
      g.lineStyle(3, 0xcd6b36, 1).strokeCircle(106, 126, 9);
      g.fillStyle(0x852d26, 1).fillRect(43, 66, 34, 4);
    });
    make("husk", 44, 45, (g) => {
      g.fillStyle(0x18161a, 1).fillEllipse(22, 39, 38, 8);
      g.fillStyle(0x554138, 1).fillRoundedRect(12, 13, 20, 26, 6);
      g.fillStyle(0x252022, 1).fillEllipse(22, 13, 17, 8);
      g.lineStyle(2, 0xb95832, 0.8).lineBetween(21, 15, 16, 32);
    });
    make("spark", 12, 12, (g) => {
      g.fillStyle(0xffcb70, 1).fillCircle(6, 6, 3);
      g.fillStyle(0xe55b29, 0.65).fillCircle(6, 6, 6);
    });
    make("ring", 80, 44, (g) => {
      g.lineStyle(5, 0xed632c, 0.95).strokeEllipse(40, 28, 70, 22);
      g.lineStyle(2, 0xffc56a, 0.95).strokeEllipse(40, 27, 54, 14);
    });
  }
}
