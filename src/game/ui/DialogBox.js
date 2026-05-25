export default class DialogBox {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.panel = scene.add.graphics().setScrollFactor(0).setDepth(1010).setVisible(false);
    this.title = scene.add
      .text(160, 562, "", { fontFamily: '"Noto Serif SC", serif', fontSize: "19px", color: "#e5c894" })
      .setScrollFactor(0)
      .setDepth(1011)
      .setVisible(false);
    this.text = scene.add
      .text(160, 600, "", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "18px",
        color: "#d6ccbd",
        lineSpacing: 9,
        wordWrap: { width: 950 },
      })
      .setScrollFactor(0)
      .setDepth(1011)
      .setVisible(false);
    this.hint = scene.add
      .text(1118, 660, "E 关闭", { fontFamily: '"Noto Serif SC", serif', fontSize: "14px", color: "#92785d" })
      .setScrollFactor(0)
      .setDepth(1011)
      .setVisible(false);
  }

  show(title, text) {
    this.active = true;
    this.panel
      .clear()
      .fillStyle(0x09090c, 0.95)
      .fillRoundedRect(126, 538, 1028, 145, 5)
      .lineStyle(1, 0x564436, 1)
      .strokeRoundedRect(126, 538, 1028, 145, 5)
      .setVisible(true);
    this.title.setText(title).setVisible(true);
    this.text.setText(text).setVisible(true);
    this.hint.setVisible(true);
  }

  close() {
    this.active = false;
    this.panel.setVisible(false);
    this.title.setVisible(false);
    this.text.setVisible(false);
    this.hint.setVisible(false);
  }
}
