import Phaser from "phaser";

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create() {
    const { width, height } = this.scale;

    // 🌌 Gradient Background
    const graphics = this.add.graphics();
    const colorTop = Phaser.Display.Color.HexStringToColor("#0b132b");
    const colorBottom = Phaser.Display.Color.HexStringToColor("#1c2541");
    graphics.fillGradientStyle(colorTop.color, colorTop.color, colorBottom.color, colorBottom.color);
    graphics.fillRect(0, 0, width, height);

    // Glow overlay
    const glowOverlay = this.add.rectangle(width / 2, height / 2, width, height, 0x00ffff, 0.05);
    this.tweens.add({
      targets: glowOverlay,
      alpha: { from: 0.05, to: 0.15 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
    });

    // Floating cute elements
    const elements = [];
    const colors = [0xff99cc, 0x99ffcc, 0x66ccff, 0xffff99, 0xffcc66];

    for (let i = 0; i < 25; i++) {
      const shapeType = Phaser.Math.Between(0, 2);
      const color = Phaser.Utils.Array.GetRandom(colors);
      let element;

      if (shapeType === 0) {
        element = this.add.star(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(0, height),
          5,
          2,
          Phaser.Math.Between(6, 12),
          color,
          0.8
        );
      } else if (shapeType === 1) {
        element = this.add.circle(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(0, height),
          Phaser.Math.Between(3, 8),
          color,
          0.6
        );
      } else {
        element = this.add.polygon(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(0, height),
          [0, 10, 8, 4, 10, 0, 4, -8, 0, -10, -4, -8, -10, 0, -8, 4],
          color,
          0.6
        );
      }

      element.setAlpha(Phaser.Math.FloatBetween(0.4, 0.9));
      element.speed = Phaser.Math.FloatBetween(0.15, 0.35);
      element.angleSpeed = Phaser.Math.FloatBetween(-0.3, 0.3);
      elements.push(element);
    }

    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 5000,
      repeat: -1,
      onUpdate: () => {
        elements.forEach((el) => {
          el.y -= el.speed;
          el.rotation += el.angleSpeed;
          if (el.y < -10) el.y = height + 10;
        });
      },
    });

    // Contrast overlay
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.25);

    // --- TITLE (Press Start 2P) — NO stroke, NO glow ---
    const title = this.add
      .text(width / 2, height / 2 - 100, "ACCIDENT INVESTIGATOR", {
        fontFamily: "'Press Start 2P', monospace",
        fontSize: `${Math.min(width * 0.045, 40)}px`,
        color: "#00FFF0", // solid clean text
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this.tweens.add({
      targets: title,
      alpha: 1,
      duration: 1200,
      ease: "Sine.easeInOut",
    });

    // Loading text
    const loadingText = this.add
      .text(width / 2, height / 2 + 60, "Loading... 0%", {
        fontFamily: "monospace",
        fontSize: `${Math.min(width * 0.03, 22)}px`,
        color: "#00FFAA",
      })
      .setOrigin(0.5);

    // Loading bar
    const barWidth = width * 0.45;
    const barHeight = 20;
    const barY = height / 2 + 20;

    const progressBox = this.add.rectangle(
      width / 2,
      barY,
      barWidth + 10,
      barHeight + 10,
      0x00ffff,
      0.1
    );
    progressBox.setStrokeStyle(2, 0x00ffff, 1);

    const progressBar = this.add
      .rectangle(width / 2 - barWidth / 2, barY, 0, barHeight, 0x00ffff)
      .setOrigin(0, 0.5);

    let fakeProgress = 0;

    this.time.addEvent({
      delay: 25,
      repeat: 100,
      callback: () => {
        fakeProgress++;
        const progress = fakeProgress / 100;

        progressBar.width = barWidth * progress;
        loadingText.setText(`Loading... ${Math.round(progress * 100)}%`);

        if (fakeProgress >= 99) {
          this.time.delayedCall(500, () => {
            this.cameras.main.fadeOut(800, 0, 0, 0);
            this.cameras.main.once("camerafadeoutcomplete", () => {
              this.scene.start("LevelScene");
            });
          });
        }
      },
    });

    // Title Pulse
    this.tweens.add({
      targets: title,
      scale: { from: 1, to: 1.03 },
      yoyo: true,
      repeat: -1,
      duration: 2000,
      ease: "Sine.easeInOut",
    });
  }
}



