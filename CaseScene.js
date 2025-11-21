import Phaser from "phaser";
import LifelineManager from "../objects/LifelineManager.js";
import AnswerManager from "../objects/AnswerManager.js";

export default class CaseScene extends Phaser.Scene {
  constructor() {
    super("CaseScene");
    this.scrollY = 0;
    this.scrollVelocity = 0;
  }

  create() {
    const { width, height } = this.scale;

    // === CASE DATA ===
    this.currentCase = {
      clues: [
        { text: "Severe headache, nausea, weakness — classic carbon monoxide symptoms.", false: true },
        { text: "Ambulance report shows high carboxyhemoglobin levels.", false: false },
        { text: "Neighbor saw Mr. Miller pull his car into the garage 30 minutes earlier.", false: false },
        { text: "CO detector near garage was alarming.", false: true },
      ],
      causes: [
        "Faulty Furnace",
        "Natural Gas Leak",
        "Carbon Monoxide Fumes from Vehicle",
        "Food Poisoning"
      ],
      correctCause: "Carbon Monoxide Fumes from Vehicle"
    };

    this.score = 0;

    // === LIFELINES ===
    this.lifelines = [
      { id: "eliminateAnswer", name: "Eliminate Wrong Answer", used: false },
      { id: "eliminateClue", name: "Eliminate Wrong Clue", used: false },
      { id: "newclue", name: "Get New Clue", used: false },
    ];

    // === BACKGROUND GRADIENT ===
    const graphics = this.add.graphics();
    const colorTop = Phaser.Display.Color.HexStringToColor("#0b132b");
    const colorBottom = Phaser.Display.Color.HexStringToColor("#1c2541");
    for (let i = 0; i < height; i++) {
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(colorTop, colorBottom, height, i);
      graphics.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b), 1);
      graphics.fillRect(0, i, width, 1);
    }

    // === SCROLLABLE CONTAINER ===
    this.scrollContainer = this.add.container(0, 0);
    const scrollMask = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0);
    this.scrollContainer.mask = new Phaser.Display.Masks.GeometryMask(this, scrollMask);

    // === STARS ===
    for (let i = 0; i < 70; i++) {
      const star = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height * 2),
        Phaser.Math.Between(1, 2),
        0xffffcc
      );
      this.tweens.add({
        targets: star,
        alpha: { from: 1, to: 0.2 },
        duration: Phaser.Math.Between(1000, 3000),
        yoyo: true,
        repeat: -1,
      });
      this.scrollContainer.add(star);
    }

    // === FLOATING CIRCLES ===
    const colors = [0xffcc00, 0xff6699, 0x66ffcc, 0x99ccff];
    for (let i = 0; i < 25; i++) {
      const size = Phaser.Math.Between(6, 14);
      const circle = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height * 2),
        size / 2,
        Phaser.Utils.Array.GetRandom(colors)
      );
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

    // === TITLE ===
    const title = this.add.text(width / 2, 80, "🔍 Clues & Culprits", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "36px",
      color: "#00FFFF",
      fontStyle: "bold",
      stroke: "#222244",
      strokeThickness: 4,
      shadow: { blur: 8, color: "#00e6e6", fill: true },
    }).setOrigin(0.5);
    this.scrollContainer.add(title);

    // === SCORE & LIFELINES ===
    this.scoreBox = this.add.rectangle(width - 100, 50, 150, 40, 0x1a0033, 0.9)
      .setStrokeStyle(2, 0xb060ff)
      .setScrollFactor(0);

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

    // === MANAGERS ===
    this.answerManager = new AnswerManager(
      this,
      [...this.currentCase.causes],
      this.currentCase.correctCause,
      (result, pts) => this.handleResult(result, pts)
    );

    this.lifelineManager = new LifelineManager(this, this.lifelines, (id) => this.useLifeline(id));

    // === CLUES ===
    this.clueCards = [];
    this.clueStartY = 220;
    this.clueSpacingY = 100;
    this.allClues = this.currentCase.clues;
    this.activeClues = this.allClues.slice(0, 3);
    this.renderClues();

    // === CULPRITS ===
    const culpritHeadingY = this.clueStartY + this.activeClues.length * this.clueSpacingY + 60;
    const culpritHeading = this.add.text(width / 2, culpritHeadingY, "WHO IS AT FAULT?", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "26px",
      color: "#FFD700",
      fontStyle: "bold",
      shadow: { blur: 10, color: "#ffcc00", fill: true },
    }).setOrigin(0.5);
    this.scrollContainer.add(culpritHeading);

    let culpritStartY = culpritHeadingY + 60;
    const culpritSpacingY = 80;

    this.culpritBoxes = [];

    this.currentCase.causes.forEach((cause, i) => {
      const card = this.createCard(width / 2, culpritStartY + i * culpritSpacingY, 440, 60, 0x3355ff, cause, true);
      this.scrollContainer.add(card);

      const cardBg = card.list[0];

      cardBg.on("pointerdown", () => {
        if (!cardBg.input.enabled) return;

        if (cause === this.currentCase.correctCause) {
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

          this.time.delayedCall(1000, () => this.handleResult(cause, 5));
        } else {
          cardBg.setFillStyle(0xff3333, 0.9);
          cardBg.disableInteractive();
        }
      });

      this.culpritBoxes.push(card);
    });

    // === BACK BUTTON ===
    const backBtn = this.add.rectangle(80, 50, 120, 40, 0x1a65ac, 0.8)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0);

    this.add.text(80, 50, "← Back", {
      fontFamily: "monospace",
      fontSize: "18px",
      color: "#FFFFFF"
    }).setOrigin(0.5).setScrollFactor(0);

    backBtn.on("pointerdown", () => this.scene.start("AccidentScene"));

    // === SCROLL ===
    this.sceneHeight = culpritStartY + this.currentCase.causes.length * culpritSpacingY + 200;
    this.maxScroll = -(this.sceneHeight - height);

    this.input.on("wheel", (_, __, ___, deltaY) => {
      this.scrollVelocity += deltaY * 0.5;
    });

    this.input.on("pointermove", (pointer) => {
      if (pointer.isDown) this.scrollY += pointer.velocity.y * 0.05;
    });
  }

  renderClues() {
    const { width } = this.scale;
    this.clueCards.forEach(c => c.destroy());
    this.clueCards = [];

    this.activeClues.forEach((clue, i) => {
      const card = this.createCard(
        width / 2,
        this.clueStartY + i * this.clueSpacingY,
        420,
        70,
        0x003366,
        clue.text
      );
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

    const txt = this.add.text(0, 0, text, {
      fontFamily: "monospace",
      fontSize: "18px",
      color: "#FFFFFF",
      wordWrap: { width: width - 40 },
      align: "center",
      lineSpacing: 6
    }).setOrigin(0.5);

    card.add([cardBg, txt]);

    if (interactive) {
      cardBg.setInteractive(
        new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
        Phaser.Geom.Rectangle.Contains
      );

      cardBg.on("pointerover", () => {
        this.tweens.add({ targets: card, scale: 1.05, duration: 150 });
      });

      cardBg.on("pointerout", () => {
        this.tweens.add({ targets: card, scale: 1.0, duration: 150 });
      });
    }

    return card;
  }

  // === LIFELINE LOGIC ===
  useLifeline(id) {
    const life = this.lifelines.find(l => l.id === id);
    if (!life || life.used) return;
    life.used = true;

    this.score -= 3;
    this.scoreText.setText(`Score: ${this.score}`);
    this.lifelineManager.close();

    // === ADD NEW CLUE ===
    if (id === "newclue" && !this.activeClues.includes(this.allClues[3])) {
      this.activeClues.push(this.allClues[3]);
      this.renderClues();
    }

    // === REMOVE 1 WRONG ANSWER ===
    if (id === "eliminateAnswer") {
      const wrongOptions = this.culpritBoxes.filter(c => {
        const text = c.list[1].text;
        const bg = c.list[0];
        return text !== this.currentCase.correctCause && bg.input.enabled;
      });

      if (wrongOptions.length > 0) {
        const chosen = Phaser.Utils.Array.GetRandom(wrongOptions);
        const bg = chosen.list[0];

        bg.disableInteractive();
        bg.setFillStyle(0x555555, 0.8);
      }
    }

    // === REMOVE 1 WRONG CLUE ===
    if (id === "eliminateClue") {
      const falseClues = this.activeClues.filter(c => c.false);
      if (falseClues.length > 0) {
        const toRemove = Phaser.Utils.Array.GetRandom(falseClues);
        this.activeClues = this.activeClues.filter(c => c !== toRemove);
        this.renderClues();
      }
    }
  }

  handleResult(result, pts) {
    if (pts) {
      this.score += pts;
      this.scoreText.setText(`Score: ${this.score}`);
    }
    this.scene.start("ResultScene", { result, score: this.score });
  }
}
