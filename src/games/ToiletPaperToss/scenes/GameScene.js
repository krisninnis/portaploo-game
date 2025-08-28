import Phaser from "phaser";

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameScene" });
    this.hasHitFloor = false; // track if toilet roll has hit the bottom
  }

  init(data) {
    this.binSpeed = data.binSpeed || 60;
    this.flickMultiplier = data.velocityMultiplier || 3;
    this.playerName = data.playerName || "Player";
    this.isMuted = data.isMuted || false;
  }

  preload() {
    this.load.image("toiletPaper", "/assets/toilet-paper.png");
    this.load.image("bin", "/assets/bin.png");
    this.load.audio("flush", "/assets/flush.mp3");
    this.load.image("particle", "/assets/particle.png");
  }

  create() {
    this.sound.mute = this.isMuted;

    // --------------------
    // BIN SETUP
    // --------------------
    this.bin = this.physics.add.staticImage(200, 220, "bin").setScale(0.12);

    this.binTopZone = this.add.zone(this.bin.x, this.bin.y - 12, 30, 12);
    this.physics.world.enable(this.binTopZone);
    this.binTopZone.body.setAllowGravity(false);
    this.binTopZone.body.setImmovable(true);

    this.binBodyZone = this.add.zone(this.bin.x, this.bin.y, 40, 20);
    this.physics.world.enable(this.binBodyZone);
    this.binBodyZone.body.setAllowGravity(false);
    this.binBodyZone.body.setImmovable(true);

    // --------------------
    // TOILET PAPER
    // --------------------
    this.toiletPaper = this.physics.add
      .image(200, 550, "toiletPaper")
      .setScale(0.08)
      .setBounce(0.6)
      .setCollideWorldBounds(true);

    this.toiletPaper.body.onWorldBounds = true;

    // --------------------
    // SCORE + MESSAGE
    // --------------------
    this.score = 0;
    this.scoreText = this.add.text(20, 20, `Score: ${this.score}`, {
      fontSize: "24px",
      fill: "#000",
    });
    this.message = this.add.text(50, 300, "", {
      fontSize: "24px",
      fill: "#000",
    });

    // --------------------
    // SOUND
    // --------------------
    this.flushSound = this.sound.add("flush");

    // --------------------
    // TIMER
    // --------------------
    this.timeLeft = 60;
    this.timerText = this.add.text(280, 20, `Time: ${this.timeLeft}`, {
      fontSize: "24px",
      fill: "#000",
    });
    this.time.addEvent({
      delay: 1000,
      callback: () => {
        this.timeLeft--;
        this.timerText.setText(`Time: ${this.timeLeft}`);
        if (this.timeLeft <= 0) this.endGame();
      },
      loop: true,
    });

    // --------------------
    // PARTICLES
    // --------------------
    this.hitLock = false;
    if (this.textures.exists("particle")) {
      this.particles = this.add.particles("particle");
      this.emitter = this.particles.createEmitter({
        x: 0,
        y: 0,
        speed: { min: -100, max: 100 },
        angle: { min: 0, max: 360 },
        lifespan: 500,
        quantity: 10,
        scale: { start: 0.1, end: 0 },
        blendMode: "ADD",
        on: false,
      });
    }

    // --------------------
    // COLLISIONS
    // --------------------
    const handleBinHit = (points, messageText, particleQty) => {
      if (!this.toiletPaper.active || this.hitLock) return;
      this.hitLock = true;

      this.score += points;
      this.scoreText.setText(`Score: ${this.score}`);
      this.message.setText(messageText);

      if (this.flushSound && !this.isMuted) this.flushSound.play();
      if (this.emitter)
        this.emitter.explode(particleQty, this.bin.x, this.bin.y);

      this.resetToiletPaperAfterHit();
    };

    this.physics.add.overlap(this.toiletPaper, this.binTopZone, () =>
      handleBinHit(5, "🏆 Jackpot!", 10)
    );
    this.physics.add.overlap(this.toiletPaper, this.binBodyZone, () =>
      handleBinHit(1, "🎯 Nice!", 5)
    );

    // --------------------
    // FLICK
    // --------------------
    this.input.on("pointerdown", (pointer) => {
      if (this.toiletPaper.active && this.toiletPaper.y >= 545) {
        this.hasHitFloor = false; // reset floor hit flag on flick
        const deltaX = pointer.x - this.toiletPaper.x;
        const deltaY = pointer.y - this.toiletPaper.y;
        let velocityX = Phaser.Math.Clamp(
          deltaX * this.flickMultiplier,
          -400,
          400
        );
        let velocityY = Phaser.Math.Clamp(
          deltaY * this.flickMultiplier,
          -1000,
          -800
        );

        this.toiletPaper.setVelocity(velocityX, velocityY);
        this.toiletPaper.setAngularVelocity(400);
        this.toiletPaper.setBounce(0.6); // restore bounce for first hit
        this.message.setText("");
      }
    });

    // --------------------
    // FLOOR COLLISION HANDLING WITH SLOW "PLOP"
    // --------------------
    this.physics.world.on("worldbounds", (body, up, down) => {
      if (body.gameObject === this.toiletPaper && down) {
        if (!this.hasHitFloor) {
          this.hasHitFloor = true; // allow first bounce
        } else {
          // Stick and squash toilet paper
          this.toiletPaper.setVelocity(0, 0);
          this.toiletPaper.setAngularVelocity(0);
          this.toiletPaper.setBounce(0);
          this.toiletPaper.y = 550;

          // Slower, eased squash tween
          this.tweens.add({
            targets: this.toiletPaper,
            scaleY: 0.05,
            scaleX: 0.1,
            duration: 300, // slower than before
            yoyo: true,
            ease: "Quad.easeInOut",
          });
        }
      }
    });
  }

  update(time, delta) {
    this.bin.x += (this.binSpeed * delta) / 1000;
    if (this.bin.x >= 370) this.binSpeed = -Math.abs(this.binSpeed);
    else if (this.bin.x <= 30) this.binSpeed = Math.abs(this.binSpeed);

    this.binTopZone.x = this.bin.x;
    this.binTopZone.y = this.bin.y - 12;
    this.binBodyZone.x = this.bin.x;
    this.binBodyZone.y = this.bin.y;

    if (
      this.toiletPaper.active &&
      this.toiletPaper.y > 600 &&
      !this.hasHitFloor
    ) {
      this.message.setText("❌ Miss! Try Again");
      this.stopSpin();
      this.resetToiletPaper();
    }
  }

  resetToiletPaper() {
    this.toiletPaper.setPosition(200, 550);
    this.toiletPaper.setVelocity(0, 0);
    this.toiletPaper.setRotation(0);
    this.toiletPaper.setBounce(0.6);
    this.toiletPaper.setScale(0.08);
    this.hasHitFloor = false;
  }

  resetToiletPaperAfterHit() {
    this.toiletPaper.disableBody(true, true);
    this.time.delayedCall(800, () => {
      this.toiletPaper.enableBody(true, 200, 550, true, true);
      this.toiletPaper.setVelocity(0, 0);
      this.toiletPaper.setRotation(0);
      this.hitLock = false;
      this.hasHitFloor = false;
      this.toiletPaper.setBounce(0.6); // restore bounce
      this.toiletPaper.setScale(0.08);
    });
  }

  stopSpin() {
    this.toiletPaper.setAngularVelocity(0);
  }

  endGame() {
    this.input.enabled = false;
    this.message.setText(
      `⏱ Time's up! ${this.playerName}'s Score: ${this.score}`
    );

    const now = Date.now();
    let leaderboard = JSON.parse(
      localStorage.getItem("portaplooLeaderboard") || "[]"
    );
    leaderboard = leaderboard.filter(
      (entry) => now - entry.timestamp < 24 * 60 * 60 * 1000
    );
    leaderboard.push({
      name: this.playerName,
      score: this.score,
      timestamp: now,
    });
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 5);
    localStorage.setItem("portaplooLeaderboard", JSON.stringify(leaderboard));

    this.add
      .text(200, 350, "🏆 Leaderboard (24h) 🏆", {
        fontSize: "20px",
        color: "#000",
      })
      .setOrigin(0.5);
    leaderboard.forEach((entry, i) => {
      this.add
        .text(200, 380 + i * 30, `${i + 1}. ${entry.name}: ${entry.score}`, {
          fontSize: "18px",
          color: "#000",
        })
        .setOrigin(0.5);
    });

    this.time.delayedCall(5000, () => {
      this.scene.start("StartScene");
    });
  }
}
