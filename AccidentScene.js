import Phaser from "phaser";
import cases from "../../data/cases.json";

export default class AccidentScene extends Phaser.Scene {
  constructor() {
    super("AccidentScene");
    this.scrollY = 0;
    this.scrollVelocity = 0;
  }

  create() {
    const { width, height } = this.scale;
    const currentCase = cases[0];
    const sceneHeight = height * 2.2;

    // 🌌 Neon Gradient Background
    const graphics = this.add.graphics();
    const colorTop = Phaser.Display.Color.HexStringToColor("#0b132b");
    const colorBottom = Phaser.Display.Color.HexStringToColor("#1c2541");
    graphics.fillGradientStyle(
      colorTop.color,
      colorTop.color,
      colorBottom.color,
      colorBottom.color
    );
    graphics.fillRect(0, 0, width, height);

    // 🎁 Scrollable container
    this.scrollContainer = this.add.container(0, 0);
    const scrollMask = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0);
    this.scrollContainer.mask = new Phaser.Display.Masks.GeometryMask(this, scrollMask);

    // ✨ Floating Background Elements
    const elements = [];
    const colors = [0xff99cc, 0x99ffcc, 0x66ccff, 0xffff99, 0xffcc66];

    for (let i = 0; i < 60; i++) {
      const color = Phaser.Utils.Array.GetRandom(colors);
      const shapeType = Phaser.Math.Between(0, 2);
      let el;

      if (shapeType === 0) {
        el = this.add.star(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(0, sceneHeight),
          5,
          2,
          Phaser.Math.Between(6, 14),
          color,
          0.8
        );
      } else if (shapeType === 1) {
        el = this.add.circle(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(0, sceneHeight),
          Phaser.Math.Between(3, 9),
          color,
          0.6
        );
      } else {
        el = this.add.polygon(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(0, sceneHeight),
          [0, 10, 8, 4, 10, 0, 4, -8, 0, -10, -4, -8, -10, 0, -8, 4],
          color,
          0.6
        );
      }

      el.setAlpha(Phaser.Math.FloatBetween(0.4, 0.9));
      el.speed = Phaser.Math.FloatBetween(0.1, 0.3);
      el.rotationSpeed = Phaser.Math.FloatBetween(-0.3, 0.3);
      this.scrollContainer.add(el);
      elements.push(el);
    }

    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 5000,
      repeat: -1,
      onUpdate: () => {
        elements.forEach((el) => {
          el.y -= el.speed;
          el.rotation += el.rotationSpeed;
          if (el.y < -10) el.y = sceneHeight + 10;
        });
      },
    });

    // 🧭 Top Bar Background
    const topBar = this.add
      .rectangle(width / 2, 40, width, 80, 0x001a33, 0.7)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(20);

    // 🔘 View Clues Button (Top-Right)
    const btn = this.add
      .rectangle(width - 140, 40, 220, 50, 0xffd700, 0.85)
      .setInteractive({ useHandCursor: true })
      .setStrokeStyle(3, 0xffff33)
      .setDepth(21);

    const btnText = this.add
      .text(width - 140, 40, "🔍 View Clues", {
        fontFamily: "Orbitron, sans-serif",
        fontSize: "20px",
        color: "#333300",
      })
      .setOrigin(0.5)
      .setDepth(22);

    btn.on("pointerover", () => {
      this.tweens.add({ targets: btn, scale: 1.05, duration: 100 });
    });

    btn.on("pointerout", () => {
      this.tweens.add({ targets: btn, scale: 1.0, duration: 100 });
    });

    btn.on("pointerdown", () => {
      this.scene.start("CaseScene");
    });

    // 🟦 Title: Case 1 (PRESS START FONT + NEON STYLE)
    const title = this.add
      .text(width / 2, 130, "CASE 1", {
        fontFamily: "'Press Start 2P', monospace",
        fontSize: "28px",
        color: "#00FFF0",
        stroke: "#003333",
        strokeThickness: 6,
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: "#00FFFF",
          blur: 20,
          fill: true,
        },
      })
      .setOrigin(0.5);

    this.scrollContainer.add(title);

    // 📜 Problem Statement Text (Updated)
    const explanationLines = [
      "A married couple, the Millers, were found dizzy and nauseous inside their home. A neighbor evacuated them and called an ambulance. Investigators must identify the source of the life-threatening hazard."
    ];

    const textBox = this.add.text(100, 220, "", {
      fontFamily: "Orbitron, monospace",
      fontSize: "20px",
      color: "#E0FFFF",
      wordWrap: { width: width - 200 },
    });

    this.scrollContainer.add(textBox);

    this.lineIndex = 0;
    this.showLine(explanationLines, textBox);

    // 🖱️ Smooth Wheel Scroll Setup
    this.maxScroll = -(sceneHeight - height);
    this.input.on("wheel", (_, __, ___, deltaY) => {
      this.scrollVelocity += deltaY * 0.8;
    });
  }

  update() {
    if (Math.abs(this.scrollVelocity) > 0.1) {
      this.scrollY -= this.scrollVelocity * 0.05;
      this.scrollVelocity *= 0.9;
    }

    this.scrollY = Phaser.Math.Clamp(this.scrollY, this.maxScroll, 0);
    this.scrollContainer.y = Phaser.Math.Linear(this.scrollContainer.y, this.scrollY, 0.2);
  }

  showLine(lines, textBox) {
    if (this.lineIndex >= lines.length) return;

    const line = lines[this.lineIndex];

    this.tweens.addCounter({
      from: 0,
      to: line.length,
      duration: 1200,
      onUpdate: (tween) => {
        const charCount = Math.floor(tween.getValue());
        textBox.setText(
          lines.slice(0, this.lineIndex).join("\n") +
            "\n" +
            line.substring(0, charCount)
        );
      },
      onComplete: () => {
        this.lineIndex++;
        this.time.delayedCall(800, () => this.showLine(lines, textBox));
      },
    });
  }
}
