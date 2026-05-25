import Phaser from "phaser";
import "./styles.css";
import BootScene from "./game/scenes/BootScene.js";
import MenuScene from "./game/scenes/MenuScene.js";
import LevelScene from "./game/scenes/LevelScene.js";
import EndingScene from "./game/scenes/EndingScene.js";

const config = {
  type: Phaser.AUTO,
  parent: "game-container",
  backgroundColor: "#08080b",
  width: 1280,
  height: 720,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 1150 },
      debug: false,
    },
  },
  render: {
    antialias: true,
    pixelArt: false,
  },
  scene: [BootScene, MenuScene, LevelScene, EndingScene],
};

new Phaser.Game(config);
