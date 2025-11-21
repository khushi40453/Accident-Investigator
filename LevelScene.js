import Phaser from "phaser";

export default class LevelScene extends Phaser.Scene {
  constructor() {
    super({ key: "LevelScene" });
  }

  preload() {
    this.load.image("star", "assets/icons/star.png");
    this.load.image("gear", "assets/icons/gear.png");
    this.load.image("magnify", "assets/icons/magnify.png");
    this.load.image("cone", "assets/icons/cone.png");
    this.load.image("note", "assets/icons/note.png");
  }

  create() {
    const { width, height } = this.scale;

    // 🌌 Background gradient
    const graphics = this.add.graphics();
    const colorTop = Phaser.Display.Color.HexStringToColor("#0b132b");
    const colorBottom = Phaser.Display.Color.HexStringToColor("#1c2541");
    graphics.fillGradientStyle(colorTop.color, colorTop.color, colorBottom.color, colorBottom.color);
    graphics.fillRect(0, 0, width, height);

    // 🌟 Twinkling stars
    const stars = this.add.group();
    for (let i = 0; i < 60; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const size = Phaser.Math.FloatBetween(0.8, 2.5);
      const star = this.add.circle(x, y, size, 0x00ffff, Phaser.Math.FloatBetween(0.2, 0.9));
      stars.add(star);

      this.tweens.add({
        targets: star,
        alpha: { from: 0.2, to: 1 },
        duration: Phaser.Math.Between(2000, 5000),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000),
      });
    }

    // 🌈 Floating icons
    const icons = ["gear", "magnify", "note", "cone", "star"];
    for (let i = 0; i < 8; i++) {
      const key = Phaser.Utils.Array.GetRandom(icons);
      const icon = this.add.image(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height),
        key
      )
        .setAlpha(0.25)
        .setScale(Phaser.Math.FloatBetween(0.3, 0.6))
        .setDepth(-1)
        .setAngle(Phaser.Math.Between(0, 360));

      this.tweens.add({
        targets: icon,
        x: icon.x + Phaser.Math.Between(-100, 100),
        y: icon.y + Phaser.Math.Between(-60, 60),
        angle: icon.angle + Phaser.Math.Between(-15, 15),
        duration: Phaser.Math.Between(6000, 10000),
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    // ✨ Glow overlay
    const glowOverlay = this.add.rectangle(width / 2, height / 2, width, height, 0x00ffff, 0.05);
    this.tweens.add({
      targets: glowOverlay,
      alpha: { from: 0.05, to: 0.15 },
      duration: 3000,
      yoyo: true,
      repeat: -1,
    });

    // 🎯 TITLE — updated to Press Start 2P neon style
    const title = this.add
      .text(width / 2, 70, "SELECT A CASE TO INVESTIGATE", {
        fontFamily: "'Press Start 2P', monospace",
        fontSize: `${Math.min(width * 0.03, 28)}px`,
        color: "#00FFF0",
        stroke: "#003333",
        strokeThickness: 6,
        align: "center",
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#00FFFF",
          blur: 25,
          fill: true,
        },
      })
      .setOrigin(0.5);

    // 🔢 Level grid
    const totalLevels = 100;
    const levelsPerRow = 4;
    const buttonWidth = 110;
    const buttonHeight = 90;
    const spacingX = 160;
    const spacingY = 140;
    const offsetX = width / 2 - ((levelsPerRow - 1) * spacingX) / 2;
    const offsetY = 150;

    let unlockedLevel = parseInt(localStorage.getItem("unlockedLevel")) || 1;

    const scrollContainer = this.add.container(0, 0);
    const scrollMask = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0);
    scrollContainer.mask = new Phaser.Display.Masks.GeometryMask(this, scrollMask);

    // 🎮 Level buttons
    for (let i = 1; i <= totalLevels; i++) {
      const row = Math.floor((i - 1) / levelsPerRow);
      const col = (i - 1) % levelsPerRow;
      const x = offsetX + col * spacingX;
      const y = offsetY + row * spacingY;
      const isUnlocked = i <= unlockedLevel;

      const baseColor = isUnlocked ? 0x00ffff : 0x444444;
      const glowColor = isUnlocked ? 0x00ffff : 0x222222;

      const button = this.add
        .rectangle(x, y, buttonWidth, buttonHeight, baseColor, isUnlocked ? 0.15 : 0.1)
        .setStrokeStyle(3, glowColor)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: isUnlocked });

      if (isUnlocked) {
        this.tweens.add({
          targets: button,
          alpha: { from: 0.15, to: 0.3 },
          duration: 1800,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }

      const levelText = this.add
        .text(x, y, `${i}`, {
          fontFamily: "Orbitron, sans-serif",
          fontSize: "28px",
          color: isUnlocked ? "#00FFFF" : "#777777",
          stroke: "#000000",
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      scrollContainer.add([button, levelText]);

      if (i === unlockedLevel) {
        const sparkle = this.add.star(x, y - 40, 5, 2, 5, 0xffffcc).setAlpha(0);
        scrollContainer.add(sparkle);
        this.tweens.add({
          targets: sparkle,
          alpha: { from: 0, to: 1 },
          y: y - 50,
          duration: 1500,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }

      if (isUnlocked) {
        button.on("pointerover", () => {
          this.tweens.add({
            targets: [button, levelText],
            scale: 1.12,
            duration: 200,
            ease: "Back.Out",
          });
        });

        button.on("pointerout", () => {
          this.tweens.add({
            targets: [button, levelText],
            scale: 1,
            duration: 150,
            ease: "Sine.easeIn",
          });
        });

        button.on("pointerdown", () => {
          this.scene.start("AccidentScene", { levelId: i });
        });
      }
    }

    // 🖱️ Scroll wheel
    this.input.on("wheel", (_, __, ___, deltaY) => {
      scrollContainer.y -= deltaY * 0.4;
      const totalHeight = Math.ceil(totalLevels / levelsPerRow) * spacingY;
      const maxScroll = -(totalHeight - height + 200);
      scrollContainer.y = Phaser.Math.Clamp(scrollContainer.y, maxScroll, 0);
    });

    // 🔙 Back handler
    const backButton = this.add
      .text(90, height - 60, "← BACK", {
        fontFamily: "Orbitron, sans-serif",
        fontSize: "26px",
        color: "#FFCC00",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setInteractive({ useHandCursor: true })
      .setOrigin(0, 0.5);

    backButton.on("pointerover", () =>
      this.tweens.add({ targets: backButton, scale: 1.1, duration: 150 })
    );

    backButton.on("pointerout", () =>
      this.tweens.add({ targets: backButton, scale: 1, duration: 150 })
    );

    backButton.on("pointerdown", () => this.scene.start("BootScene"));
  }
}
