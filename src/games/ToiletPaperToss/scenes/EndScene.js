import Phaser from "phaser";

export default class EndScene extends Phaser.Scene {
  constructor() {
    super({ key: "EndScene" });
  }

  init(data) {
    this.score = data.score || 0;
  }

  create() {
    // --------------------
    // TITLE
    // --------------------
    this.add.text(100, 50, "🏆 Game Over!", {
      fontSize: "32px",
      fill: "#000",
    });

    this.add.text(100, 120, `Your Score: ${this.score}`, {
      fontSize: "28px",
      fill: "#000",
    });

    // --------------------
    // DAILY LEADERBOARD
    // --------------------
    const today = new Date().toISOString().split("T")[0]; // yyyy-mm-dd
    const leaderboardKey = `dailyLeaderboard-${today}`;

    let leaderboard = JSON.parse(localStorage.getItem(leaderboardKey)) || [];
    leaderboard.push(this.score);

    // Sort descending
    leaderboard.sort((a, b) => b - a);

    // Keep top 5 scores
    leaderboard = leaderboard.slice(0, 5);

    localStorage.setItem(leaderboardKey, JSON.stringify(leaderboard));

    this.add.text(100, 180, "Daily Leaderboard:", {
      fontSize: "24px",
      fill: "#000",
    });

    leaderboard.forEach((score, index) => {
      this.add.text(120, 220 + index * 30, `${index + 1}. ${score}`, {
        fontSize: "22px",
        fill: "#000",
      });
    });

    // --------------------
    // PLAY AGAIN BUTTON
    // --------------------
    const playAgain = this.add
      .text(100, 400, "🔄 Play Again", {
        fontSize: "28px",
        fill: "#00f",
        backgroundColor: "#fff",
        padding: { x: 10, y: 5 },
      })
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => {
        this.scene.start("StartScene"); // back to start screen
      });
  }
}
