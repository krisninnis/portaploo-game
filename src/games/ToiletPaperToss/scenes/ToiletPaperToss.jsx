import React, { useEffect, useRef } from "react";
import Phaser from "phaser";

// Import scenes (we'll create them next)
import StartScene from "./scenes/StartScene";
import GameScene from "./scenes/GameScene";
import LeaderboardScene from "./scenes/LeaderboardScene";

const ToiletPaperToss = () => {
  const gameRef = useRef(null);

  useEffect(() => {
    if (gameRef.current) return;

    const config = {
      type: Phaser.AUTO,
      width: 400,
      height: 600,
      backgroundColor: "#87CEEB",
      physics: {
        default: "arcade",
        arcade: { gravity: { y: 300 }, debug: false },
      },
      parent: "phaser-game",
      scene: [StartScene, GameScene, LeaderboardScene],
    };

    gameRef.current = new Phaser.Game(config);
  }, []);

  return <div id="phaser-game"></div>;
};

export default ToiletPaperToss;
