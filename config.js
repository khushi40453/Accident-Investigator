import Phaser from "phaser";
import BootScene from "./scenes/BootScene.js";
import LevelScene from "./scenes/LevelScene.js";
import AccidentScene from "./scenes/AccidentScene.js";
import CaseScene from "./scenes/CaseScene.js";
import ResultScene from "./scenes/ResultScene.js";
import Level2Scene from "./scenes/Level2.js";
import ResultScene2 from "./scenes/ResultScene2.js";
import Level3Scene from "./scenes/Level3.js";
import ResultScene3 from "./scenes/ResultScene3.js";
import Level4Scene from "./scenes/Level4.js";
import ResultScene4 from "./scenes/ResultScene4.js";
import Level5Scene from "./scenes/Level5.js";
import ResultScene5 from "./scenes/ResultScene5.js";

const config = {
  type: Phaser.AUTO,
  backgroundColor: "#000000",
  parent: "game-container",

  scale: {
    mode: Phaser.Scale.RESIZE,          // ✅ Dynamically adjusts to any window size
    autoCenter: Phaser.Scale.CENTER_BOTH, // ✅ Keeps everything centered
  },

  render: {
    pixelArt: false, // smoother scaling for images
    antialias: true,
    roundPixels: false,
  },

  physics: {
    default: "arcade",
    arcade: {
      debug: false,
    },
  },

  scene: [BootScene, LevelScene, AccidentScene, CaseScene, ResultScene, Level2Scene, ResultScene2, Level3Scene, ResultScene3, Level4Scene, ResultScene4, Level5Scene, ResultScene5],
};

export default config;
