export default class CombatSystem {
  constructor(scene) {
    this.scene = scene;
  }

  playerStrike(kind) {
    const player = this.scene.player;
    const heavy = kind === "heavy";
    const cost = heavy ? 10 : 4;
    if (this.scene.isEnding || !player.canAttack() || !this.scene.fireSystem.canSpend(cost)) return;
    this.scene.fireSystem.spend(cost);
    player.beginAttack(heavy);
    this.scene.audio.attack(heavy);
    const windup = heavy ? 230 : 70;
    this.scene.time.delayedCall(windup, () => {
      if (!player.active || this.scene.isDying) return;
      const range = heavy ? 108 : 78;
      const damage = heavy ? 34 : 17;
      this.scene.showSlash(player.x + player.facing * range * 0.45, player.y - 10, heavy);
      this.scene.sparkBurst(player.x + player.facing * 46, player.y - 18, heavy ? 10 : 5);
      this.scene.damageEnemiesInRange(player.x, player.y, player.facing, range, damage);
    });
  }
}
