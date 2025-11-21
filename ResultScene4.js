import Phaser from "phaser";

export default class ResultScene4 extends Phaser.Scene {
  constructor() {
    super("ResultScene4");
  }

  init(data) {
    this.finalScore = data.score || 0;
    this.resultText = data.result || "";
  }

  create() {
    const { width, height } = this.scale;

    // === Background ===
    this.cameras.main.setBackgroundColor("#0b132b");

    // === Title ===
    this.add.text(width / 2, 50, "🏆 Level 4 Score Board", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "40px",
      color: "#FFD700",
      fontStyle: "bold",
      stroke: "#222244",
      strokeThickness: 4,
      shadow: { blur: 8, color: "#ffcc00", fill: true },
    }).setOrigin(0.5);

    // === Result Message ===
    this.add.text(width / 2, 110, this.resultText ? `Result: ${this.resultText}` : "", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "28px",
      color: "#00FFFF",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // === Player Score ===
    this.add.text(width / 2, 160, `Your Score: ${this.finalScore}`, {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "32px",
      color: "#00FF00",
      fontStyle: "bold",
      stroke: "#004400",
      strokeThickness: 3,
      shadow: { blur: 8, color: "#00ff00", fill: true },
    }).setOrigin(0.5);

    // === Updated Leaderboard for Level 4 ===
    const leaderboard = [
      { name: "Khushiii", score: 120, league: "Gold" },
      { name: "Adityaa Rajilwad", score: 110, league: "Gold" },
      { name: "Beast Abhinav", score: 100, league: "Silver" },
      { name: "You", score: this.finalScore, league: "Bronze" },
      { name: "Player Z", score: 80, league: "Bronze" },
    ];

    leaderboard.sort((a, b) => b.score - a.score);

    const startY = 220;
    const rowHeight = 50;

    // === Table Headers ===
    this.add.text(width / 4, startY, "Name", { fontFamily: "Orbitron, sans-serif", fontSize: "24px", color: "#FFD700", fontStyle: "bold" }).setOrigin(0, 0.5);
    this.add.text(width / 2, startY, "Score", { fontFamily: "Orbitron, sans-serif", fontSize: "24px", color: "#FFD700", fontStyle: "bold" }).setOrigin(0.5, 0.5);
    this.add.text(width * 3 / 4, startY, "League", { fontFamily: "Orbitron, sans-serif", fontSize: "24px", color: "#FFD700", fontStyle: "bold" }).setOrigin(1, 0.5);

    // === Render Leaderboard ===
    leaderboard.forEach((player, i) => {
      const y = startY + (i + 1) * rowHeight;
      this.add.text(width / 4, y, player.name, { fontFamily: "Orbitron, sans-serif", fontSize: "22px", color: "#FFFFFF" }).setOrigin(0, 0.5);
      this.add.text(width / 2, y, player.score.toString(), { fontFamily: "Orbitron, sans-serif", fontSize: "22px", color: "#00FFFF" }).setOrigin(0.5, 0.5);
      this.add.text(width * 3 / 4, y, player.league, { fontFamily: "Orbitron, sans-serif", fontSize: "22px", color: "#FFD700" }).setOrigin(1, 0.5);
    });

    // === Finish Button ===
    const nextBtnY = height - 80;
    const nextBtn = this.add.rectangle(width / 2, nextBtnY, 240, 60, 0x1a65ac, 0.9)
      .setInteractive({ useHandCursor: true });
    const nextBtnText = this.add.text(width / 2, nextBtnY, "Finish Game 🎉", {
      fontFamily: "Orbitron, sans-serif",
      fontSize: "24px",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    nextBtn.on("pointerdown", () => {
      // Redirect to main menu or restart Level 1
      this.scene.start("Level5"); 
    });
  }
}
