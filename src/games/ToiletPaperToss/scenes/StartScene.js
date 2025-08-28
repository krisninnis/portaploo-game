import Phaser from "phaser";

export default class StartScene extends Phaser.Scene {
  constructor() {
    super("StartScene");
    this.isMuted = false; // Sound toggle state
  }

  preload() {
    this.load.image("startBG", "/assets/start-bg.png"); // optional
  }

  create() {
    const { width, height } = this.sys.game.canvas;

    // --------------------
    // BACKGROUND
    // --------------------
    this.add.rectangle(width / 2, height / 2, width, height, 0x87ceeb);

    // --------------------
    // TITLE & INSTRUCTIONS
    // --------------------
    this.add
      .text(width / 2, 100, "🎉 Portaploo Toss", {
        fontSize: "32px",
        color: "#000",
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 180, "Pick your skill level!", {
        fontSize: "20px",
        color: "#000",
      })
      .setOrigin(0.5);

    // --------------------
    // PLAYER NAME INPUT
    // --------------------
    this.add
      .text(width / 2, 230, "Enter your name (3 letters):", {
        fontSize: "18px",
        color: "#000",
      })
      .setOrigin(0.5);

    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 3;
    input.style.position = "absolute";
    input.style.top = "250px";
    input.style.left = "50%";
    input.style.transform = "translateX(-50%)";
    input.style.fontSize = "18px";
    input.style.textAlign = "center";
    input.id = "playerNameInput";
    document.body.appendChild(input);

    // --------------------
    // DIFFICULTY BUTTONS
    // --------------------
    const difficulties = [
      { name: "Campground Rookie", binSpeed: 40, velocityMultiplier: 2.5 },
      { name: "Festival Flusher", binSpeed: 60, velocityMultiplier: 3 },
      { name: "Mosh Pit Master", binSpeed: 80, velocityMultiplier: 3.5 },
    ];

    difficulties.forEach((diff, i) => {
      const btn = this.add
        .text(width / 2, 300 + i * 60, diff.name, {
          fontSize: "24px",
          backgroundColor: "#fff",
          color: "#000",
          padding: { x: 20, y: 10 },
          align: "center",
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      btn.on("pointerdown", () => {
        const playerName = input.value.toUpperCase() || "P1";
        input.remove();

        this.scene.start("GameScene", {
          binSpeed: diff.binSpeed,
          flickMultiplier: diff.velocityMultiplier,
          playerName: playerName,
          isMuted: this.isMuted, // pass mute state
        });
      });
    });

    // --------------------
    // MUTE / UNMUTE BUTTON
    // --------------------
    const createMuteButton = () => {
      // Destroy previous if exists
      if (this.muteCircle) this.muteCircle.destroy();
      if (this.muteButton) this.muteButton.destroy();

      this.muteCircle = this.add.circle(width - 40, 40, 24, 0xffffff, 0.5);
      this.muteCircle.setStrokeStyle(2, 0x000000);

      this.muteButton = this.add
        .text(width - 40, 40, this.isMuted ? "🔇" : "🔊", {
          fontSize: "28px",
          color: "#000",
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      this.muteButton.on("pointerdown", () => {
        this.isMuted = !this.isMuted;
        this.sound.mute = this.isMuted;
        this.muteButton.setText(this.isMuted ? "🔇" : "🔊");
      });
    };

    createMuteButton();

    // Update mute button on resize
    this.scale.on("resize", (gameSize) => {
      const { width: newWidth } = gameSize;
      this.muteCircle.setPosition(newWidth - 40, 40);
      this.muteButton.setPosition(newWidth - 40, 40);
    });
  }
}
