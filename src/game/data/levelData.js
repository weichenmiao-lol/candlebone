export const WORLD = {
  width: 5720,
  height: 1040,
  spawn: { x: 360, y: 558 },
  zones: [
    { id: "church", name: "残灯教堂", from: 0, to: 1180, darkness: 0.34 },
    { id: "corridor", name: "断裂长廊", from: 1180, to: 2700, darkness: 0.44 },
    { id: "well", name: "地下灯井", from: 2700, to: 4180, darkness: 0.75 },
    { id: "chapel", name: "守灯修女礼拜堂", from: 4180, to: 5720, darkness: 0.62 },
  ],
  rests: [{ id: "church", x: 350, y: 578 }],
  shortcut: {
    church: { x: 205, y: 548 },
    well: { x: 3970, y: 670 },
  },
};

export const PLATFORM_LAYOUT = [
  { x: 0, y: 650, w: 1220, h: 72 },
  { x: 1180, y: 650, w: 1520, h: 72 },
  { x: 2700, y: 650, w: 190, h: 72 },
  { x: 2860, y: 720, w: 190, h: 50 },
  { x: 3010, y: 790, w: 210, h: 50 },
  { x: 3160, y: 890, w: 500, h: 72 },
  { x: 3560, y: 825, w: 220, h: 50 },
  { x: 3730, y: 755, w: 230, h: 50 },
  { x: 3900, y: 720, w: 320, h: 72 },
  { x: 4160, y: 650, w: 1560, h: 72 },
  { x: 1520, y: 535, w: 180, h: 25 },
  { x: 1980, y: 525, w: 210, h: 25 },
  { x: 3340, y: 745, w: 120, h: 18 },
];

export const ENEMY_SPAWNS = [
  { id: "acolyte-1", type: "acolyte", x: 1350, y: 578 },
  { id: "acolyte-2", type: "acolyte", x: 1760, y: 578 },
  { id: "infant-1", type: "infant", x: 2290, y: 580 },
  { id: "guard-1", type: "guard", x: 2570, y: 570 },
  { id: "infant-2", type: "infant", x: 3300, y: 825 },
  { id: "guard-2", type: "guard", x: 3860, y: 680 },
  { id: "acolyte-3", type: "acolyte", x: 4300, y: 578 },
];

export const BOSS_POSITION = { x: 5150, y: 542 };
