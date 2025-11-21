import Phaser from "phaser";
import LifelineManager from "../objects/LifelineManager.js";
import AnswerManager from "../objects/AnswerManager.js";

export default class Level2Scene extends Phaser.Scene {
  constructor() {
    super("Level2");
    this.scrollY = 0;
    this.scrollVelocity = 0;
  }

  create() {
    const { width, height } = this.scale;

    // === CASE DATA for Level 2 ===
    const currentCase = {
      description: "Two cars collide at low speed in a four-way stop intersection. Drivers are safe, but cars are damaged. Investigators must determine fault.",
      clues: [
        { text: "Four-way stop intersection.", false: false },
        { text: "Blue car arrived first and stopped completely.", false: false },
        { text: "Red car arrived second and rolled through without fully stopping.", false: false },
        { text: "Blue car: damage on passenger door.", false: false },
        { text: "Red car: damage on front bumper.", false: false },
      ],
      extraClues: [
        "At a 4-way stop, the first vehicle to fully stop gets right-of-way."
      ],
      causes: [
        "The blue car failed to stop.",
        "The red car failed to yield the right-of-way",
        "Stop signs were hidden by trees.",
        "Both cars arrived at the same time."
      ],
      correctCause: "The red car failed to yield the right-of-way"
    };

    this.score = 0;

    this.lifelines = [
      { id: "eliminate", name: "Eliminate Wrong Clue", used: false },
      { id: "newclue", name: "Get New Clue", used: false }
    ];

    // === Background Gradient ===
    const graphics = this.add.graphics();
    const colorTop = Phaser.Display.Color.HexStringToColor("#0b132b");
    const colorBottom = Phaser.Display.Color.HexStringToColor("#1c2541");
    for (let i = 0; i < height; i++) {
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(colorTop, colorBottom, height, i);
      graphics.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b), 1);
      graphics.fillRect(0, i, width, 1);
    }

    // === Scrollable Container ===
    this.scrollContainer = this.add.container(0, 0);
    const scrollMask = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0);
    this.scrollContainer.mask = new Phaser.Display.Masks.GeometryMask(this, scrollMask);

    // === Stars & Floating Circles ===
    for (let i = 0; i < 70; i++) {
      const star = this.add.circle(Phaser.Math.Between(0, width), Phaser.Math.Between(0, height * 2), Phaser.Math.Between(1, 2), 0xffffcc);
      this.tweens.add({
        targets: star,
        alpha: { from: 1, to: 0.2 },
        duration: Phaser.Math.Between(1000, 3000),
        yoyo: true,
        repeat: -1,
      });
      this.scrollContainer.add(star);
    }

    const colors = [0xffcc00, 0xff6699, 0x66ffcc, 0x99ccff];
    for (let i = 0; i < 25; i++) {
      const size = Phaser.Math.Between(6, 14);
      const circle = this.add.circle(Phaser.Math.Between(0, width), Phaser.Math.Between(0, height * 2), size / 2, Phaser.Utils.Array.GetRandom(colors));
      this.tweens.add({
        targets: circle,
        y: `+=${Phaser.Math.Between(-30, 30)}`,
        x: `+=${Phaser.Math.Between(-20, 20)}`,
        duration: Phaser.Math.Between(2000, 4000),
        yoyo: true,
        repeat: -1,
      });
      this.scrollContainer.add(circle);
    }

    // === Title ===
    const title = this.add.text(width / 2, 80, "🔍 Level 2: Intersection Collision", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "36px",
      color: "#00FFFF",
      fontStyle: "bold",
      stroke: "#222244",
      strokeThickness: 4,
      shadow: { blur: 8, color: "#00e6e6", fill: true },
    }).setOrigin(0.5);
    this.scrollContainer.add(title);

    // === Case Description ===
    const caseDesc = this.add.text(width / 2, 150, currentCase.description, {
      fontFamily: "monospace",
      fontSize: "18px",
      color: "#FFD700",
      wordWrap: { width: width - 80 },
      align: "center"
    }).setOrigin(0.5);
    this.scrollContainer.add(caseDesc);

    // === Score & Lifeline UI ===
    this.scoreBox = this.add.rectangle(width - 100, 50, 150, 40, 0x1a0033, 0.9).setStrokeStyle(2, 0xb060ff).setScrollFactor(0);
    this.scoreText = this.add.text(this.scoreBox.x, this.scoreBox.y, `Score: ${this.score}`, {
      fontFamily: "monospace",
      fontSize: "18px",
      color: "#00FFFF",
    }).setOrigin(0.5).setScrollFactor(0);

    this.lifelineBox = this.add.rectangle(width - 100, 100, 150, 40, 0x1a0033, 0.9)
      .setStrokeStyle(2, 0xb060ff)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0)
      .on("pointerdown", () => this.lifelineManager.open());

    this.lifelineText = this.add.text(this.lifelineBox.x, this.lifelineBox.y, "💡 Lifelines", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "18px",
      color: "#00FFFF",
    }).setOrigin(0.5).setScrollFactor(0);

    // === Managers ===
    this.answerManager = new AnswerManager(
      this,
      [...currentCase.causes],
      currentCase.correctCause,
      (result, pts) => this.handleResult(result, pts)
    );

    this.lifelineManager = new LifelineManager(this, this.lifelines, (id) => this.useLifeline(id));

    // === CLUES SECTION ===
    const cluesTitle = this.add.text(width / 2, 220, "CLUES", {  
      fontFamily: "Orbitron, sans-serif",
      fontSize: "26px",
      color: "#FFD700",
      fontStyle: "bold",
      shadow: { blur: 10, color: "#ffcc00", fill: true },
    }).setOrigin(0.5);
    this.scrollContainer.add(cluesTitle);

    this.clueCards = [];

    // ⬆⬆⬆ Increased spacing below title
    this.clueStartY = 300;           // was 260 before
    this.clueSpacingY = 110;

    this.allClues = currentCase.clues;
    this.activeClues = this.allClues.slice(0, 3);
    this.renderClues();

    // === CULPRITS SECTION ===
    const culpritHeadingY = this.clueStartY + this.activeClues.length * this.clueSpacingY + 80;
    const culpritHeading = this.add.text(width / 2, culpritHeadingY, "MOST PROBABLE FAULT?", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "26px",
      color: "#FFD700",
      fontStyle: "bold",
      shadow: { blur: 10, color: "#ffcc00", fill: true },
    }).setOrigin(0.5);
    this.scrollContainer.add(culpritHeading);

    let culpritStartY = culpritHeadingY + 70;
    const culpritSpacingY = 100;
    this.culpritBoxes = [];

    currentCase.causes.forEach((cause, i) => {
      const culpritCard = this.createCard(width / 2, culpritStartY + i * culpritSpacingY, 440, 60, 0x3355ff, cause, true);
      this.scrollContainer.add(culpritCard);

      const cardBg = culpritCard.list[0];
      cardBg.on("pointerdown", () => {
        if (!cardBg.input.enabled) return;

        if (cause === currentCase.correctCause) {
          this.culpritBoxes.forEach(c => c.list[0].disableInteractive());

          const correctText = this.add.text(this.scale.width / 2, 40, "✅ Correct!", {
            fontFamily: "Orbitron, sans-serif",
            fontSize: "32px",
            color: "#00ff00",
            fontStyle: "bold",
            stroke: "#004400",
            strokeThickness: 4,
            shadow: { blur: 10, color: "#00ff00", fill: true }
          }).setOrigin(0.5);

          this.tweens.add({
            targets: correctText,
            y: 80,
            alpha: 0,
            duration: 1000,
            ease: "Power1",
            onComplete: () => correctText.destroy()
          });

          this.time.delayedCall(1000, () => this.handleResult(cause, 10));
        } else {
          cardBg.setFillStyle(0xff3333, 0.9);
          cardBg.disableInteractive();
        }
      });

      this.culpritBoxes.push(culpritCard);
    });

    // === SCROLL SETUP ===
    this.sceneHeight = culpritStartY + currentCase.causes.length * culpritSpacingY + 200;
    this.maxScroll = -(this.sceneHeight - height);

    this.input.on("wheel", (_, __, ___, deltaY) => { this.scrollVelocity += deltaY * 0.5; });
    this.input.on("pointermove", (pointer) => { if (pointer.isDown) this.scrollY += pointer.velocity.y * 0.05; });
  }

  renderClues() {
    const { width } = this.scale;
    this.clueCards.forEach(c => c.destroy());
    this.clueCards = [];

    this.activeClues.forEach((clue, i) => {
      const card = this.createCard(width / 2, this.clueStartY + i * this.clueSpacingY, 420, 70, 0x003366, clue.text);
      this.scrollContainer.add(card);
      this.clueCards.push(card);
    });
  }

  update() {
    this.scrollY -= this.scrollVelocity * 0.05;
    this.scrollVelocity *= 0.9;
    this.scrollY = Phaser.Math.Clamp(this.scrollY, this.maxScroll, 0);
    this.scrollContainer.y = Phaser.Math.Linear(this.scrollContainer.y, this.scrollY, 0.3);
  }

  createCard(x, y, width, height, color, text, interactive = false) {
    const card = this.add.container(x, y);
    const cardBg = this.add.graphics();
    cardBg.fillStyle(color, 0.95);
    cardBg.fillRoundedRect(-width / 2, -height / 2, width, height, 15);
    cardBg.lineStyle(3, 0xb060ff);
    cardBg.strokeRoundedRect(-width / 2, -height / 2, width, height, 15);

    const txt = this.add.text(0, 0, text, { fontFamily: "monospace", fontSize: "18px", color: "#FFFFFF", wordWrap: { width: width - 40 }, align: "center", lineSpacing: 6 }).setOrigin(0.5);
    card.add([cardBg, txt]);

    if (interactive) {
      cardBg.setInteractive(new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height), Phaser.Geom.Rectangle.Contains);
      cardBg.on("pointerover", () => this.tweens.add({ targets: card, scale: 1.05, duration: 150 }));
      cardBg.on("pointerout", () => this.tweens.add({ targets: card, scale: 1.0, duration: 150 }));
    }

    return card;
  }

  useLifeline(id) {
    const life = this.lifelines.find(l => l.id === id);
    if (!life || life.used) return;
    life.used = true;
    this.score -= 3;
    this.scoreText.setText(`Score: ${this.score}`);
    this.lifelineManager.close();

    if (id === "newclue" && this.activeClues.length < this.allClues.length) {
      this.activeClues.push(this.allClues[this.activeClues.length]);
      this.renderClues();
    }

    if (id === "eliminate") {
      const falses = this.activeClues.filter(c => c.false);
      if (falses.length > 0) {
        const removeOne = Phaser.Utils.Array.GetRandom(falses);
        this.activeClues = this.activeClues.filter(c => c !== removeOne);
        this.renderClues();
      }
    }
  }

  handleResult(result, pts) {
    if (pts) {
      this.score += pts;
      this.scoreText.setText(`Score: ${this.score}`);
    }
    this.scene.start("ResultScene2", { result, score: this.score });
  }
}

