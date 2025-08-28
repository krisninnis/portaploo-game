import Phaser from "phaser";

// Correct paths to match your folder structure
import StartScene from "./games/ToiletPaperToss/scenes/StartScene";
import GameScene from "./games/ToiletPaperToss/scenes/GameScene";

const config = {
  type: Phaser.AUTO,
  width: 400,
  height: 600,
  backgroundColor: "#87CEEB",
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 300 },
      debug: false,
    },
  },
  scene: [StartScene, GameScene],
  parent: "game-container", // Make sure this div exists in index.html
};

new Phaser.Game(config);
