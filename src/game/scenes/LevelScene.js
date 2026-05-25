import Phaser from "phaser";
import Player from "../entities/Player.js";
import Enemy from "../entities/Enemy.js";
import BossNun from "../entities/BossNun.js";
import Husk from "../entities/Husk.js";
import FireSystem from "../systems/FireSystem.js";
import CombatSystem from "../systems/CombatSystem.js";
import AudioManager from "../systems/AudioManager.js";
import FireBar from "../ui/FireBar.js";
import DialogBox from "../ui/DialogBox.js";
import gameState from "../state/gameState.js";
import { ITEMS } from "../data/itemData.js";
import { BOSS_POSITION, ENEMY_SPAWNS, PLATFORM_LAYOUT, WORLD } from "../data/levelData.js";

export default class LevelScene extends Phaser.Scene {
  constructor() {
    super("Level");
  }

  create() {
    this.isDying = false;
    this.isEnding = false;
    this.phaseTwo = false;
    this.pendingBossStart = false;
    this.currentZone = null;
    this.lanternRaised = false;
    this.physics.world.setBounds(0, 0, WORLD.width, WORLD.height);
    this.cameras.main.setBounds(0, 0, WORLD.width, WORLD.height);
    this.cameras.main.setBackgroundColor("#090a0f");

    this.drawWorld();
    this.createPlatforms();
    this.createProps();

    this.audio = new AudioManager(this);
    this.fireBar = new FireBar(this);
    this.dialog = new DialogBox(this);
    this.fireSystem = new FireSystem(this, (value) => this.fireBar.update(value));
    this.combat = new CombatSystem(this);

    this.deathText = this.add
      .text(640, 322, "火已熄灭", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "52px",
        color: "#d9c4a1",
        letterSpacing: 13,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1200)
      .setAlpha(0);
    this.zoneText = this.add
      .text(640, 112, "", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "25px",
        color: "#bda88b",
        letterSpacing: 8,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1003)
      .setAlpha(0);
    this.deathCount = this.add
      .text(1228, 28, `死亡 ${gameState.deaths}`, {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "16px",
        color: "#a89680",
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(1003);
    this.promptText = this.add
      .text(640, 684, "", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "17px",
        color: "#d1b58c",
        backgroundColor: "#09090dcc",
        padding: { x: 20, y: 8 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1005);

    const spawn = gameState.checkpoint ?? WORLD.spawn;
    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.add.collider(this.player, this.solids);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08, 0, 60);

    this.sparkEmitter = this.add
      .particles(0, 0, "spark", {
        lifespan: { min: 250, max: 620 },
        speed: { min: 52, max: 175 },
        angle: { min: 190, max: 350 },
        gravityY: 350,
        scale: { start: 0.95, end: 0 },
        emitting: false,
      })
      .setDepth(88);
    this.fireRings = this.physics.add.group({ allowGravity: false });
    this.physics.add.overlap(this.player, this.fireRings, (_, ring) => {
      if (!this.player.isInvulnerable()) {
        ring.destroy();
        this.damagePlayer(18);
      }
    });

    this.spawnEnemies();
    if (!gameState.bossDefeated) this.spawnBoss();
    if (gameState.reclaimableHusk) this.husk = new Husk(this, gameState.reclaimableHusk);

    this.darkness = this.add.renderTexture(0, 0, 1280, 720).setScrollFactor(0).setDepth(800);
    this.lightBrush = this.make.graphics({ add: false });

    this.keys = this.input.keyboard.addKeys({
      left: "A",
      right: "D",
      jump: "SPACE",
      light: "J",
      heavy: "K",
      roll: "L",
      interact: "E",
      lantern: "F",
      rest: "R",
    });
    this.cursors = this.input.keyboard.createCursorKeys();
    this.input.keyboard.once("keydown", () => {
      this.audio.unlock();
      this.audio.beginHum();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.audio.destroy());
  }

  drawWorld() {
    const g = this.add.graphics().setDepth(-20);
    g.fillGradientStyle(0x101117, 0x101117, 0x07080c, 0x07080c, 1);
    g.fillRect(0, 0, WORLD.width, WORLD.height);
    g.fillStyle(0x151319, 1).fillRect(0, 0, 1180, 650);
    g.fillStyle(0x121318, 1).fillRect(1180, 0, 1520, 650);
    g.fillStyle(0x080b10, 1).fillRect(2700, 0, 1480, 910);
    g.fillStyle(0x160d12, 1).fillRect(4180, 0, 1540, 650);
    g.fillStyle(0x23161a, 0.8).fillRect(4450, 84, 2, 510).fillRect(5380, 84, 2, 510);
    for (let x = 60; x < 1150; x += 184) this.drawArch(g, x, 122, 130, 416, 0x292229);
    for (let x = 1270; x < 2650; x += 260) this.drawArch(g, x, 176, 172, 370, 0x211d23);
    for (let x = 4320; x < 5650; x += 230) this.drawArch(g, x, 115, 166, 440, 0x321d25);
    g.lineStyle(2, 0x1b1920, 0.8);
    for (let y = 190; y < 880; y += 130) g.lineBetween(2740, y, 4160, y + 42);
    g.fillStyle(0x05070a, 1).fillRect(2700, 905, 1480, 140);
  }

  drawArch(g, x, y, width, height, color) {
    g.lineStyle(5, color, 1);
    g.strokeRect(x, y + width / 2, width, height - width / 2);
    g.strokeEllipse(x + width / 2, y + width / 2, width, width);
  }

  createPlatforms() {
    this.solids = this.physics.add.staticGroup();
    PLATFORM_LAYOUT.forEach(({ x, y, w, h }) => {
      const floor = this.add.rectangle(x + w / 2, y, w, h, 0x19171b).setDepth(12);
      floor.setStrokeStyle(2, y > 700 ? 0x36272a : 0x3a2d2a, 1);
      this.physics.add.existing(floor, true);
      this.solids.add(floor);
    });
  }

  createProps() {
    this.restLamp = this.drawLamp(350, 596, true, 1.1);
    this.itemProps = ITEMS.map((item) => ({ ...item, visual: this.drawRelic(item) }));
    this.shortcutGraphics = this.add.graphics().setDepth(18);
    this.drawShortcut();
    this.bossLights = [4565, 4755, 4945].map((x, index) => ({
      index,
      x,
      y: 589,
      lit: false,
      visible: false,
      graphic: this.add.graphics().setDepth(25).setVisible(false),
    }));
  }

  drawLamp(x, y, lit, scale = 1) {
    const holder = this.add.graphics().setDepth(28);
    holder.fillStyle(0x514136, 1).fillRect(x - 14 * scale, y - 36 * scale, 28 * scale, 36 * scale);
    holder.fillStyle(0x271e1d, 1).fillRect(x - 22 * scale, y, 44 * scale, 6 * scale);
    if (lit) {
      holder.fillStyle(0xe8662d, 1).fillTriangle(x - 12 * scale, y - 39 * scale, x + 12 * scale, y - 39 * scale, x, y - 79 * scale);
      holder.fillStyle(0xffc35e, 1).fillTriangle(x - 5 * scale, y - 39 * scale, x + 6 * scale, y - 39 * scale, x, y - 61 * scale);
    }
    return holder;
  }

  drawRelic(item) {
    const g = this.add.graphics().setDepth(27);
    g.lineStyle(2, item.cost ? 0x745c46 : 0xb19470, 1).strokeCircle(item.x, item.y, 10);
    g.fillStyle(item.cost ? 0x4a342d : 0x9b7553, 1).fillCircle(item.x, item.y, 4);
    return g;
  }

  drawShortcut() {
    const g = this.shortcutGraphics.clear();
    const open = gameState.shortcutOpen;
    [
      { x: 205, y: 610 },
      { x: 3970, y: 681 },
    ].forEach(({ x, y }) => {
      g.lineStyle(4, open ? 0x8b6445 : 0x342b2a, 1).strokeRect(x - 35, y - 100, 70, 100);
      g.lineStyle(3, open ? 0xbd7542 : 0x443536, 1).strokeCircle(x, y - 99, 35);
      if (!open) g.lineBetween(x - 28, y - 78, x + 28, y - 12);
    });
  }

  spawnEnemies() {
    this.enemies?.forEach((enemy) => enemy.destroy());
    this.enemies = [];
    const spawns = [
      ...ENEMY_SPAWNS,
      ...gameState.emberCorpses.map((corpse) => ({
        type: "ember",
        x: corpse.x,
        y: corpse.y,
        corpseId: corpse.id,
      })),
    ];
    spawns.forEach((spawn) => {
      const enemy = new Enemy(this, spawn);
      this.physics.add.collider(enemy, this.solids);
      this.enemies.push(enemy);
    });
  }

  spawnBoss() {
    this.boss = new BossNun(this, BOSS_POSITION.x, BOSS_POSITION.y);
    this.physics.add.collider(this.boss, this.solids);
    this.bossHud = this.add.graphics().setScrollFactor(0).setDepth(1002).setVisible(false);
    this.bossLabel = this.add
      .text(640, 42, "守灯修女 · 伊芙", {
        fontFamily: '"Noto Serif SC", serif',
        fontSize: "18px",
        color: "#c8a57e",
        letterSpacing: 4,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1003)
      .setVisible(false);
  }

  update(time, delta) {
    if (!this.player) return;
    const zone = WORLD.zones.find((entry) => this.player.x >= entry.from && this.player.x < entry.to) ?? WORLD.zones[0];
    this.showZone(zone);
    if (!this.isDying) {
      this.lanternRaised = this.keys.lantern.isDown && !this.dialog.active && this.fireSystem.fire > 1;
      this.handleInput();
      this.fireSystem.update(delta, this.lanternRaised);
      this.enemies.forEach((enemy) => enemy.update(time, this.player));
      this.boss?.update(time, this.player);
      this.activateBossIfNeeded();
      if (this.player.y > 980) this.triggerDeath(this.fireSystem.fire);
    }
    this.player.updateVisual(this.fireSystem.fire, this.lanternRaised);
    this.audio.setHum(this.fireSystem.fire / 100);
    this.updateDarkness(zone);
    this.animateProps(time);
  }

  handleInput() {
    if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      if (this.dialog.active) {
        this.dialog.close();
        if (this.pendingBossStart) {
          this.pendingBossStart = false;
          this.boss?.beginFight();
          this.showBossBar();
          this.audio.bossPulse();
        }
        return;
      }
      const target = this.nearestInteraction();
      if (target) target.run();
    }
    const nearLamp = Phaser.Math.Distance.Between(this.player.x, this.player.y, 350, 575) < 86;
    if (nearLamp && Phaser.Input.Keyboard.JustDown(this.keys.rest) && !this.dialog.active) this.restAtLamp();
    this.updatePrompt(nearLamp);
    if (this.dialog.active) {
      this.player.setVelocityX(0);
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.light)) this.combat.playerStrike("light");
    if (Phaser.Input.Keyboard.JustDown(this.keys.heavy)) this.combat.playerStrike("heavy");
    if (Phaser.Input.Keyboard.JustDown(this.keys.roll)) this.player.roll();
    if (!this.player.canMove() || this.time.now < this.player.rollUntil) return;
    const left = this.keys.left.isDown || this.cursors.left.isDown;
    const right = this.keys.right.isDown || this.cursors.right.isDown;
    const speed = this.fireSystem.fire < 10 ? 86 : 184;
    if (left !== right) {
      this.player.facing = left ? -1 : 1;
      this.player.setFlipX(left);
      this.player.setVelocityX(this.player.facing * speed);
    } else {
      this.player.setVelocityX(0);
    }
    if ((Phaser.Input.Keyboard.JustDown(this.keys.jump) || Phaser.Input.Keyboard.JustDown(this.cursors.up)) && this.player.body.blocked.down) {
      this.player.setVelocityY(-472);
    }
  }

  nearestInteraction() {
    const candidates = [];
    this.itemProps.forEach((item) => {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y) < 74) {
        candidates.push({
          label: `E 阅读：${item.title}${item.cost ? "（消耗 5 FIRE）" : ""}`,
          run: () => this.readItem(item),
        });
      }
    });
    if (this.husk?.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.husk.x, this.husk.y) < 82) {
      candidates.push({ label: "E 回收熄壳", run: () => this.recoverHusk() });
    }
    const churchNear = Phaser.Math.Distance.Between(this.player.x, this.player.y, 205, 560) < 86;
    const wellNear = Phaser.Math.Distance.Between(this.player.x, this.player.y, 3970, 630) < 104;
    if (churchNear || wellNear) {
      if (gameState.shortcutOpen) {
        candidates.push({ label: "E 穿过已开启的捷径", run: () => this.useShortcut(churchNear) });
      } else if (wellNear) {
        candidates.push({ label: "E 从背面打开捷径门", run: () => this.openShortcut() });
      } else {
        candidates.push({ label: "E 检查封死的捷径门", run: () => this.dialog.show("锁死的铁门", "机关在门的另一侧。地下深处，或许有路回来。") });
      }
    }
    if (this.phaseTwo) {
      this.bossLights.forEach((lamp) => {
        if (lamp.visible && !lamp.lit && Phaser.Math.Distance.Between(this.player.x, this.player.y, lamp.x, lamp.y) < 74) {
          candidates.push({ label: "E 点亮小灯（消耗 4 FIRE）", run: () => this.lightBossLamp(lamp) });
        }
      });
    }
    return candidates[0] ?? null;
  }

  updatePrompt(nearLamp) {
    if (this.dialog.active || this.isDying) {
      this.promptText.setText("");
      return;
    }
    const target = this.nearestInteraction();
    if (target) this.promptText.setText(target.label);
    else if (nearLamp) this.promptText.setText("R 在残灯处休息");
    else this.promptText.setText("");
  }

  readItem(item) {
    if (item.cost && !this.fireSystem.canSpend(item.cost)) {
      this.dialog.show(item.title, "你的火太微弱，已无法辨认碑文。");
      return;
    }
    if (item.cost) this.fireSystem.spend(item.cost);
    this.dialog.show(item.title, item.text);
  }

  restAtLamp() {
    gameState.checkpoint = { id: "church", x: 360, y: 558 };
    this.fireSystem.refill();
    this.spawnEnemies();
    this.sparkBurst(350, 536, 20);
    this.audio.rest();
    this.dialog.show("残灯", "火焰重新汇入烛身。游荡者们也在黑暗中再次起身。");
  }

  recoverHusk() {
    const recovered = gameState.claimHusk();
    this.fireSystem.restore(recovered);
    this.husk.claim();
    this.husk = null;
    this.dialog.show("熄壳", `你拾回了还未冷透的火。恢复 ${recovered} FIRE。`);
  }

  openShortcut() {
    gameState.shortcutOpen = true;
    this.drawShortcut();
    this.audio.rest();
    this.dialog.show("回环已开启", "锈蚀的门轴发出低鸣。残灯教堂的火光，再次出现在路的尽头。");
  }

  useShortcut(fromChurch) {
    const target = fromChurch ? { x: 3925, y: 620 } : { x: 260, y: 545 };
    this.player.setPosition(target.x, target.y).setVelocity(0, 0);
    this.cameras.main.flash(260, 90, 64, 38, false);
  }

  activateBossIfNeeded() {
    if (!this.boss || this.boss.activeFight || this.pendingBossStart || this.player.x < 4540) return;
    this.pendingBossStart = true;
    gameState.bossIntroSeen = true;
    this.dialog.show("守灯修女 · 伊芙", "“小火苗，别往前走。你会看见我们为什么熄灭。”");
  }

  showBossBar() {
    this.bossLabel?.setVisible(true);
    this.bossHud?.setVisible(true);
    this.updateBossBar(100);
  }

  updateBossBar(hp) {
    if (!this.bossHud) return;
    this.bossHud.clear();
    this.bossHud.fillStyle(0x120e13, 0.92).fillRect(394, 70, 492, 14);
    this.bossHud.lineStyle(1, 0x543437, 1).strokeRect(394, 70, 492, 14);
    this.bossHud.fillStyle(0x8d322c, 1).fillRect(396, 72, 488 * (hp / 100), 10);
  }

  beginBossPhaseTwo() {
    this.phaseTwo = true;
    this.audio.bossPulse();
    this.cameras.main.shake(460, 0.008);
    this.bossLights.forEach((lamp) => {
      lamp.visible = true;
      lamp.graphic.setVisible(true);
      this.redrawBossLamp(lamp);
    });
    this.dialog.show("伊芙 · 熄灯祷词", "黑暗骤然沉下。三盏未燃的小灯，仍在等一簇愿意分出的火。");
  }

  redrawBossLamp(lamp) {
    const g = lamp.graphic.clear();
    g.fillStyle(0x423335, 1).fillRect(lamp.x - 13, lamp.y - 34, 26, 35);
    g.fillStyle(0x1c161a, 1).fillRect(lamp.x - 21, lamp.y, 42, 5);
    if (lamp.lit) {
      g.fillStyle(0xe95f2b, 1).fillTriangle(lamp.x - 10, lamp.y - 36, lamp.x + 10, lamp.y - 36, lamp.x, lamp.y - 70);
      g.fillStyle(0xffc467, 1).fillCircle(lamp.x, lamp.y - 43, 5);
    }
  }

  lightBossLamp(lamp) {
    if (!this.fireSystem.canSpend(4)) return;
    this.fireSystem.spend(4);
    lamp.lit = true;
    this.redrawBossLamp(lamp);
    this.sparkBurst(lamp.x, lamp.y - 44, 12);
    this.audio.rest();
    if (this.bossLights.every((light) => light.lit)) {
      this.boss.kneel();
      this.dialog.show("三灯共燃", "伊芙跪倒在灯前。她的守势崩解了。");
    }
  }

  damageEnemiesInRange(x, y, facing, range, damage) {
    this.enemies.forEach((enemy) => {
      const ahead = (enemy.x - x) * facing;
      if (enemy.active && ahead > 0 && ahead < range && Math.abs(enemy.y - y) < 96) enemy.takeDamage(damage, facing);
    });
    if (this.boss?.active) {
      const ahead = (this.boss.x - x) * facing;
      if (ahead > 0 && ahead < range + 18 && Math.abs(this.boss.y - y) < 120) this.boss.takeDamage(damage);
    }
  }

  damagePlayer(amount) {
    if (this.player.isInvulnerable() || this.isDying) return;
    this.player.markHurt();
    this.player.setVelocityX(-this.player.facing * 138);
    this.fireSystem.hurt(amount);
    this.audio.hurt();
    this.sparkBurst(this.player.x, this.player.y - 18, 15);
    this.cameras.main.shake(170, 0.006);
  }

  showSlash(x, y, heavy) {
    const slash = this.add.graphics().setDepth(55);
    slash.lineStyle(heavy ? 8 : 5, heavy ? 0xffa843 : 0xf3c375, 0.92);
    slash.beginPath();
    slash.arc(x, y, heavy ? 58 : 42, -0.85, 0.9);
    slash.strokePath();
    this.tweens.add({ targets: slash, alpha: 0, scale: 1.25, duration: 170, onComplete: () => slash.destroy() });
  }

  showEnemyStrike(x, y, type) {
    const strike = this.add.graphics().setDepth(54);
    const color = type === "boss" ? 0xc13d30 : 0x875148;
    strike.lineStyle(type === "boss" ? 9 : 5, color, 0.92).strokeCircle(x, y, type === "guard" ? 66 : type === "boss" ? 76 : 39);
    this.tweens.add({ targets: strike, alpha: 0, scale: 1.2, duration: 210, onComplete: () => strike.destroy() });
  }

  sparkBurst(x, y, count) {
    this.sparkEmitter?.explode(count, x, y);
  }

  spawnFireRing(x, direction) {
    const ring = this.fireRings.create(x + direction * 70, 584, "ring");
    ring.body.setAllowGravity(false);
    ring.setVelocityX(direction * 235).setDepth(52);
    ring.body.setSize(66, 24).setOffset(7, 16);
    this.time.delayedCall(3300, () => ring.active && ring.destroy());
  }

  clearEmberCorpse(id) {
    gameState.clearEmber(id);
  }

  triggerDeath(retainedFire) {
    if (this.isDying || this.isEnding) return;
    this.isDying = true;
    this.player.setVelocity(0, 0).setTint(0x413737);
    gameState.recordDeath({ x: this.player.x, y: this.player.y }, retainedFire);
    this.deathCount.setText(`死亡 ${gameState.deaths}`);
    this.promptText.setText("");
    this.darkness.setAlpha(1);
    this.tweens.add({ targets: this.deathText, alpha: 1, duration: 480 });
    this.time.delayedCall(1450, () => this.scene.restart());
  }

  defeatBoss() {
    if (this.isEnding) return;
    this.isEnding = true;
    gameState.bossDefeated = true;
    const litAll = this.bossLights.every((lamp) => lamp.lit);
    this.sparkBurst(this.boss.x, this.boss.y - 35, 30);
    this.cameras.main.shake(750, 0.009);
    this.time.delayedCall(1100, () => this.scene.start("Ending", { litAll }));
  }

  showZone(zone) {
    if (zone.id === this.currentZone) return;
    this.currentZone = zone.id;
    this.zoneText.setText(zone.name).setAlpha(0);
    this.tweens.add({ targets: this.zoneText, alpha: 1, duration: 500, yoyo: true, hold: 1250 });
  }

  updateDarkness(zone) {
    const lowFire = this.fireSystem.fire < 30 ? (30 - this.fireSystem.fire) / 30 : 0;
    const phaseShade = this.phaseTwo ? 0.14 : 0;
    const alpha = Phaser.Math.Clamp(zone.darkness + lowFire * 0.28 + phaseShade, 0.2, 0.92);
    this.darkness.clear();
    this.darkness.fill(0x020307, alpha, 0, 0, 1280, 720);
    const sx = this.player.x - this.cameras.main.scrollX;
    const sy = this.player.y - this.cameras.main.scrollY - 26;
    const ratio = this.fireSystem.fire / 100;
    const radius = (this.lanternRaised ? 250 : 94 + ratio * 76) * (zone.id === "well" && !this.lanternRaised ? 0.8 : 1);
    this.lightBrush.clear();
    this.lightBrush.fillStyle(0xffffff, 0.34).fillCircle(sx, sy, radius * 1.18);
    this.lightBrush.fillStyle(0xffffff, 0.55).fillCircle(sx, sy, radius * 0.84);
    this.lightBrush.fillStyle(0xffffff, 1).fillCircle(sx, sy, radius * 0.48);
    this.darkness.erase(this.lightBrush);
  }

  animateProps(time) {
    const flicker = 1 + Math.sin(time * 0.012) * 0.04;
    this.restLamp.setScale(flicker);
    this.bossLights.forEach((lamp) => {
      if (lamp.lit) lamp.graphic.setAlpha(0.84 + Math.sin(time * 0.01 + lamp.index) * 0.16);
    });
  }
}
