const defaultState = () => ({
  fire: 100,
  deaths: 0,
  checkpoint: { id: "church", x: 360, y: 558 },
  shortcutOpen: false,
  bossDefeated: false,
  bossIntroSeen: false,
  reclaimableHusk: null,
  emberCorpses: [],
  sessionStarted: false,
});

const gameState = {
  ...defaultState(),

  beginJourney() {
    Object.assign(this, defaultState(), { sessionStarted: true });
  },

  restoreAtCheckpoint() {
    this.fire = 100;
  },

  recordDeath(position, retainedFire) {
    if (this.reclaimableHusk) {
      this.emberCorpses.push({
        ...this.reclaimableHusk,
        id: `ember-${Date.now()}-${this.deaths}`,
      });
    }
    this.deaths += 1;
    this.reclaimableHusk = {
      x: position.x,
      y: position.y,
      amount: Math.max(8, Math.min(35, Math.floor(retainedFire * 0.5))),
    };
    this.fire = 100;
  },

  claimHusk() {
    const reward = this.reclaimableHusk?.amount ?? 0;
    this.reclaimableHusk = null;
    return reward;
  },

  clearEmber(id) {
    this.emberCorpses = this.emberCorpses.filter((corpse) => corpse.id !== id);
  },
};

export default gameState;
