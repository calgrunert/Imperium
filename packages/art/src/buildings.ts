/**
 * Placeholder art for every building and visual stage.
 *
 * Each stage gets visibly bigger and uses better materials:
 * cloth and timber at stage 1, stone and terracotta in the middle,
 * marble, gold and banners at the top stage.
 */
import {
  C,
  Scene,
  amphora,
  archE,
  archS,
  banner,
  box,
  column,
  cone,
  crate,
  crenels,
  cylinder,
  dome,
  eagle,
  faceE,
  faceS,
  fence,
  field,
  gableX,
  gableY,
  hay,
  hill,
  hip,
  logX,
  logY,
  patch,
  pavilion,
  plate,
  rng,
  sack,
  shade,
  sign,
  smoke,
  stake,
  stall,
  steps,
  tent,
  tree,
  vines,
  type Draw,
} from "./kit";

type Painter = (s: Scene) => void;

function scene(paint: Painter, ground = C.grass): Scene {
  const s = new Scene();
  s.add(-1e6, (g) => plate(g, ground));
  paint(s);
  return s;
}

// ---------- shared building blocks ----------

/** Windows along a south face. */
function windowsS(g: Draw, x: number, y: number, z: number, w: number, n: number, color = C.dark, ww = 2, wh = 3) {
  const step = w / n;
  for (let i = 0; i < n; i++) faceS(g, x + step * i + (step - ww) / 2, y, z, ww, wh, color);
}

function windowsE(g: Draw, x: number, y: number, z: number, d: number, n: number, color = C.dark, ww = 2, wh = 3) {
  const step = d / n;
  for (let i = 0; i < n; i++) faceE(g, x, y + step * i + (step - ww) / 2, z, ww, wh, color);
}

/** Temple-style building: podium, cella, columns on the south and east sides, gable roof with pediment. */
function templeBlock(
  g: Draw,
  x: number,
  y: number,
  w: number,
  d: number,
  opts: { podium: number; colH: number; front: number; side: number; wall?: string; roof?: string; col?: string; gold?: boolean },
) {
  const wall = opts.wall ?? C.marble;
  const col = opts.col ?? C.marble;
  const roof = opts.roof ?? C.roof;
  const z = opts.podium;
  box(g, x, y, 0, w, d, z, shade(wall, 0.92));
  const inset = 4;
  box(g, x + inset, y + inset * 0.6, z, w - inset * 2, d - inset * 2.2, opts.colH, wall);
  faceS(g, x + w / 2 - 2.5, y + d - inset * 1.6, z, 5, opts.colH * 0.7, C.bronze);
  // east colonnade (back to front), then front row (left to right)
  for (let i = 0; i < opts.side; i++) {
    const yy = y + 1.8 + ((d - 3.6) * i) / Math.max(1, opts.side - 1);
    column(g, x + w - 1.8, yy, z, opts.colH, col);
  }
  for (let i = 0; i < opts.front; i++) {
    const xx = x + 1.8 + ((w - 3.6) * i) / Math.max(1, opts.front - 1);
    column(g, xx, y + d - 1.8, z, opts.colH, col);
  }
  const ez = z + opts.colH;
  box(g, x - 0.5, y - 0.5, ez, w + 1, d + 1, 2.2, shade(wall, 0.97));
  gableY(g, x - 0.5, y - 0.5, ez + 2.2, w + 1, d + 1, w * 0.28, roof, shade(wall, 0.95), 0.8);
  // tympanum detail
  const xm = x + w / 2;
  g.poly([[x + 2, y + d + 0.6, ez + 2.8], [x + w - 2, y + d + 0.6, ez + 2.8], [xm, y + d + 0.6, ez + 2.2 + w * 0.28 - 1.6]], shade(wall, 0.85));
  if (opts.gold) {
    const [px, py] = [xm, y + d + 0.6];
    g.ellipse([px, py, ez + 2.2 + w * 0.28 + 0.6], 1.6, 1.6, C.gold);
    g.ellipse([x - 0.5, y + d + 0.5, ez + 3], 1.2, 1.2, C.gold);
    g.ellipse([x + w + 0.5, y + d + 0.5, ez + 3], 1.2, 1.2, C.gold);
  }
}

/** Plain building with a gable roof. */
function house(
  g: Draw,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  wall: string,
  roof: string,
  axis: "x" | "y" = "x",
  rh = Math.min(w, d) * 0.4,
  door = true,
) {
  box(g, x, y, 0, w, d, h, wall);
  if (door) faceS(g, x + w / 2 - 1.8, y + d, 0, 3.6, Math.min(6, h * 0.7), C.dark);
  if (axis === "x") gableX(g, x, y, h, w, d, rh, roof, wall);
  else gableY(g, x, y, h, w, d, rh, roof, wall);
}

/** Square tower with optional battlements or roof. */
function tower(g: Draw, x: number, y: number, s: number, h: number, wall: string, top: "crenels" | "roof" | "flat" = "crenels", roof = C.roof) {
  box(g, x, y, 0, s, s, h, wall);
  windowsS(g, x, y + s, h * 0.6, s, 1, C.dark, 1.6, 3);
  windowsE(g, x + s, y, h * 0.6, s, 1, C.dark, 1.6, 3);
  if (top === "crenels") crenels(g, x, y, h, s, s, shade(wall, 1.02));
  if (top === "roof") hip(g, x, y, h, s, s, s * 0.7, roof, 1.2);
}

/** Wall segment running along x with battlements on the front edge. */
function stoneWallX(g: Draw, x0: number, x1: number, y: number, t: number, h: number, color: string, crenel = true) {
  box(g, x0, y, 0, x1 - x0, t, h, color);
  if (crenel) {
    for (let xx = x0; xx <= x1 - 1.7; xx += 3.4) box(g, xx, y + t - 1.7, h, 1.7, 1.7, 2, shade(color, 1.03));
  }
}

function stoneWallY(g: Draw, y0: number, y1: number, x: number, t: number, h: number, color: string, crenel = true) {
  box(g, x, y0, 0, t, y1 - y0, h, color);
  if (crenel) {
    for (let yy = y0; yy <= y1 - 1.7; yy += 3.4) box(g, x + t - 1.7, yy, h, 1.7, 1.7, 2, shade(color, 1.03));
  }
}

function people(s: Scene, spots: Array<[number, number]>, color = C.red) {
  for (const [x, y] of spots) {
    s.add(x + y, (g) => {
      cylinder(g, x, y, 0, 0.9, 3.2, color);
      g.ellipse([x, y, 4.2], 1, 1, "#e0b48a");
    });
  }
}

function scatterTrees(s: Scene, spots: Array<[number, number, number?, ("round" | "cypress" | "pine" | "olive")?]>) {
  for (const [x, y, size, kind] of spots) s.add(x + y + 2, (g) => tree(g, x, y, size ?? 1, kind ?? "round"));
}

// ---------- the buildings ----------

const praetorium: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -26, -26, 52, 52, C.dirt));
    s.add(-60, (g) => tent(g, -44, -42, 12, 16, 9, C.leather));
    s.add(-50, (g) => tent(g, -26, -46, 12, 16, 9, C.leather));
    s.add(0, (g) => pavilion(g, -14, -14, 28, 10, 15));
    s.add(30, (g) => banner(g, 20, 12, 0, 26));
    s.add(28, (g) => { crate(g, 16, 18, 0); crate(g, 20, 20, 0, 3.4); });
    people(s, [[6, 22], [-4, 24]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -30, -26, 60, 56, C.dirt));
    s.add(0, (g) => {
      house(g, -22, -16, 44, 28, 16, C.timberLight, C.thatch, "x", 13);
      windowsS(g, -22, 12, 7, 44, 5, C.dark);
      windowsE(g, 22, -16, 7, 28, 3, C.dark);
      for (let xx = -22; xx <= 22; xx += 7.3) g.line([xx, 12.05, 0], [xx, 12.05, 16], shade(C.timber, 0.8), 0.6);
    });
    s.add(40, (g) => fence(g, [-30, 30], [10, 30]));
    s.add(42, (g) => fence(g, [30, -26], [30, 14]));
    s.add(30, (g) => banner(g, 18, 20, 0, 30));
    s.add(26, (g) => { crate(g, -26, 18, 0); sack(g, -20, 22, 0); });
    people(s, [[0, 22], [6, 24]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -34, -30, 68, 66, C.path));
    s.add(0, (g) => {
      house(g, -24, -22, 48, 32, 20, C.stone, C.roof, "x", 13, false);
      windowsS(g, -24, 10, 10, 48, 6, C.dark, 2, 4);
      windowsE(g, 24, -22, 10, 32, 4, C.dark, 2, 4);
    });
    s.add(12, (g) => {
      for (let i = 0; i < 4; i++) column(g, -9 + i * 6, 18, 0, 15, C.plaster);
      box(g, -11, 9, 15, 22, 11, 2, C.plaster);
      gableY(g, -11, 9, 17, 22, 11, 7, C.roof, C.plaster, 0.8);
      faceS(g, -2.5, 10.05, 0, 5, 9, C.bronze);
    });
    s.add(30, (g) => steps(g, -12, 21, 24, 3, C.stone));
    s.add(50, (g) => { banner(g, -20, 24, 0, 28); banner(g, 20, 24, 0, 28); });
    scatterTrees(s, [[-40, 20, 1, "cypress"], [38, -20, 1, "cypress"]]);
    people(s, [[-4, 32], [8, 34]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -50, -44, 100, 96, C.path));
    s.add(-400, (g) => patch(g, -46, 30, 92, 18, shade(C.marble, 0.92)));
    s.add(-60, (g) => {
      house(g, -48, -30, 26, 36, 18, C.plaster, C.roof, "y", 9, false);
      windowsS(g, -48, 6, 8, 26, 3, C.dark, 2, 4);
    });
    s.add(-20, (g) => {
      house(g, 22, -40, 26, 36, 18, C.plaster, C.roof, "y", 9, false);
      windowsE(g, 48, -40, 8, 36, 4, C.dark, 2, 4);
      windowsS(g, 22, -4, 8, 26, 3, C.dark, 2, 4);
    });
    s.add(10, (g) => templeBlock(g, -18, -36, 36, 54, { podium: 4, colH: 22, front: 6, side: 7, gold: true }));
    s.add(34, (g) => steps(g, -14, 18, 28, 4, C.marble));
    s.add(60, (g) => { banner(g, -26, 34, 0, 34); banner(g, 26, 34, 0, 34); banner(g, -40, 30, 0, 30); banner(g, 40, 30, 0, 30); });
    s.add(45, (g) => { cylinder(g, 0, 40, 0, 2.6, 6, C.marble); });
    s.add(46, (g) => eagle(g, 0, 40, 6, 12));
    scatterTrees(s, [[-46, 20, 1.1, "cypress"], [46, 12, 1.1, "cypress"], [-52, -44, 1, "cypress"]]);
    people(s, [[-10, 44], [12, 46], [20, 40]]);
  },
];

const campusMartius: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -30, -30, 60, 60, C.dirt));
    s.add(0, (g) => banner(g, 0, 0, 0, 26));
    for (const [x, y] of [[-20, -20], [20, -20], [-20, 20], [20, 20]] as const) s.add(x + y, (g) => stake(g, x, y, 0, 4, 0.8));
    people(s, [[-8, 10], [-4, 12], [0, 14], [4, 16]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -36, -36, 72, 72, C.dirt));
    s.add(-100, (g) => { fence(g, [-38, -38], [38, -38]); fence(g, [-38, -38], [-38, 38]); });
    s.add(100, (g) => { fence(g, [-38, 38], [38, 38]); fence(g, [38, -38], [38, 38]); });
    for (let i = 0; i < 4; i++) s.add(-20 + i * 10, (g) => stake(g, -24 + i * 9, -20, 0, 7, 1));
    s.add(-10, (g) => { cylinder(g, 18, -18, 0, 2.2, 7, C.thatch); g.ellipse([18, -18, 8.5], 1.5, 1.5, C.thatch); });
    s.add(0, (g) => banner(g, 0, 0, 0, 28));
    people(s, [[-12, 14], [-6, 14], [0, 14], [-12, 20], [-6, 20], [0, 20]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -44, -44, 88, 88, C.path));
    s.add(-490, (g) => patch(g, -38, -38, 76, 76, C.dirt));
    s.add(-30, (g) => {
      box(g, -14, -36, 0, 28, 14, 5, C.stone);
      steps(g, -5, -22, 10, 3, C.stone, 1.4, 1.4);
    });
    s.add(-25, (g) => eagle(g, 0, -30, 5, 16));
    s.add(-24, (g) => { banner(g, -10, -28, 5, 22); banner(g, 10, -28, 5, 22); });
    const ranks: Array<[number, number]> = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) ranks.push([-16 + c * 6, 4 + r * 7]);
    people(s, ranks);
    s.add(60, (g) => { banner(g, -40, 40, 0, 24); banner(g, 40, 40, 0, 24); });
  },
  (s) => {
    s.add(-500, (g) => patch(g, -54, -54, 108, 108, C.path));
    s.add(-490, (g) => patch(g, -46, -40, 92, 84, C.dirt));
    s.add(-60, (g) => {
      box(g, -20, -50, 0, 40, 16, 7, C.marble);
      for (let i = 0; i < 4; i++) column(g, -14 + i * 9.3, -38, 7, 14, C.marble);
      box(g, -20, -50, 21, 40, 16, 2, C.marble);
      gableX(g, -20, -50, 23, 40, 16, 7, C.roof, C.marble, 0.8);
      steps(g, -6, -34, 12, 4, C.marble, 1.4, 1.6);
    });
    s.add(-40, (g) => eagle(g, 0, -42, 7, 14));
    s.add(-10, (g) => { cylinder(g, 36, -30, 0, 3, 16, C.marble); });
    s.add(-9, (g) => {
      const [x, y] = [36, -30];
      cylinder(g, x, y, 16, 1.2, 4, C.bronze);
      g.ellipse([x, y, 21.5], 1.4, 1.4, C.bronze);
    });
    const ranks: Array<[number, number]> = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) ranks.push([-24 + c * 6.5, -6 + r * 7]);
    people(s, ranks);
    for (let i = 0; i < 5; i++) s.add(80 + i, (g) => banner(g, -40 + i * 20, 46, 0, 26));
  },
];

const castra: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -32, -32, 64, 64, C.dirt));
    const spots: Array<[number, number]> = [[-28, -24], [-10, -28], [8, -24], [-28, 2], [-10, -2]];
    for (const [x, y] of spots) s.add(x + y, (g) => tent(g, x, y, 12, 14, 9, C.leather));
    s.add(30, (g) => { for (let i = 0; i < 4; i++) g.line([14 + i * 2, 18, 0], [14 + i * 2, 18, 8], C.iron, 0.7); g.line([13, 18, 6], [21, 18, 6], C.timber, 1); });
    s.add(32, (g) => banner(g, 22, 4, 0, 22));
    people(s, [[4, 22], [10, 24]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -36, -36, 72, 72, C.dirt));
    s.add(-40, (g) => {
      house(g, -30, -28, 44, 16, 11, C.timberLight, C.thatch, "x", 7);
      windowsS(g, -30, -12, 5, 44, 6);
    });
    s.add(0, (g) => {
      house(g, -30, 0, 44, 16, 11, C.timberLight, C.thatch, "x", 7);
      windowsS(g, -30, 16, 5, 44, 6);
    });
    s.add(10, (g) => tent(g, 22, -10, 12, 14, 9, C.leather));
    for (let i = 0; i < 9; i++) s.add(100 + i, (g) => stake(g, -38 + i * 3, 38, 0, 6, 1.1));
    s.add(40, (g) => banner(g, 28, 20, 0, 26));
    people(s, [[20, 26], [26, 28], [14, 30]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -44, -44, 88, 88, C.path));
    s.add(-50, (g) => {
      house(g, -40, -36, 54, 16, 13, C.stone, C.roof, "x", 7, false);
      windowsS(g, -40, -20, 5, 54, 8, C.dark, 2, 4);
    });
    s.add(-10, (g) => {
      house(g, -40, -8, 54, 16, 13, C.stone, C.roof, "x", 7, false);
      windowsS(g, -40, 8, 5, 54, 8, C.dark, 2, 4);
    });
    s.add(20, (g) => {
      house(g, 20, -30, 18, 40, 12, C.timberLight, C.roof, "y", 7, false);
      for (let i = 0; i < 4; i++) faceE(g, 38, -26 + i * 9, 0, 6, 7, C.dark);
    });
    s.add(40, (g) => { banner(g, -10, 26, 0, 28); banner(g, 10, 26, 0, 28); });
    people(s, [[-20, 26], [-14, 28], [0, 30], [20, 22]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -56, -56, 112, 112, C.dirt));
    const W = C.stone;
    const h = 14;
    s.add(-210, (g) => tower(g, -54, -54, 12, 20, W));
    s.add(-200, (g) => stoneWallX(g, -44, 44, -52, 5, h, W));
    s.add(-199, (g) => stoneWallY(g, -44, 44, -52, 5, h, W));
    s.add(-60, (g) => house(g, -38, -40, 30, 12, 10, C.stone, C.roof, "x", 6, false));
    s.add(-30, (g) => house(g, 2, -40, 34, 12, 10, C.stone, C.roof, "x", 6, false));
    s.add(-10, (g) => house(g, -38, -18, 30, 12, 10, C.stone, C.roof, "x", 6, false));
    s.add(15, (g) => {
      box(g, 4, -18, 0, 30, 24, 14, C.plaster);
      gableY(g, 4, -18, 14, 30, 24, 9, C.roof, C.plaster);
      faceS(g, 16, 6, 0, 6, 8, C.dark);
    });
    s.add(16, (g) => eagle(g, 20, 14, 0, 22));
    s.add(-5, (g) => house(g, -38, 4, 30, 12, 10, C.stone, C.roof, "x", 6, false));
    s.add(150, (g) => stoneWallY(g, -44, 44, 47, 5, h, W));
    s.add(160, (g) => {
      stoneWallX(g, -44, 44, 47, 5, h, W);
      archS(g, -5, 52, 0, 10, 11);
    });
    s.add(170, (g) => tower(g, 42, -54, 12, 20, W));
    s.add(171, (g) => tower(g, -54, 42, 12, 20, W));
    s.add(175, (g) => { tower(g, -14, 44, 9, 22, W); tower(g, 5, 44, 9, 22, W); });
    s.add(300, (g) => tower(g, 42, 42, 12, 20, W));
    s.add(310, (g) => { banner(g, -10, 53, 22, 18); banner(g, 9, 53, 22, 18); });
  },
];

const bibliotheca: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -32, -32, 64, 64, C.path));
    s.add(0, (g) => templeBlock(g, -18, -24, 36, 40, { podium: 3, colH: 16, front: 4, side: 0, wall: C.plaster, col: C.marble }));
    s.add(20, (g) => steps(g, -12, 16, 24, 3, C.stone));
    scatterTrees(s, [[-30, 20, 1, "cypress"], [30, -10, 1, "cypress"]]);
    s.add(40, (g) => { sack(g, 18, 26, 0); });
    people(s, [[0, 28]], "#5a6b8a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -48, -48, 96, 96, C.path));
    s.add(-60, (g) => {
      box(g, -40, -40, 0, 80, 22, 14, C.plaster);
      windowsS(g, -40, -18, 6, 80, 10, C.dark, 2, 4);
      hip(g, -40, -40, 14, 80, 22, 7, C.roof);
    });
    s.add(0, (g) => {
      box(g, -20, -18, 0, 40, 36, 20, C.marble);
      windowsE(g, 20, -18, 10, 36, 4, C.dark, 2, 5);
      box(g, -20, -18, 20, 40, 36, 2, shade(C.marble, 0.95));
      cylinder(g, 0, 0, 22, 13, 4, C.marble);
      dome(g, 0, 0, 26, 13, shade(C.bronze, 1.25));
      cylinder(g, 0, 0, 38, 2.2, 3, C.marble);
    });
    s.add(30, (g) => {
      for (let i = 0; i < 6; i++) column(g, -17 + i * 6.8, 22, 0, 16, C.marble);
      box(g, -20, 18, 16, 40, 6, 2, C.marble);
      gableX(g, -20, 18, 18, 40, 6, 3, C.roof, C.marble, 0.6);
    });
    s.add(40, (g) => steps(g, -16, 24, 32, 3, C.marble));
    scatterTrees(s, [[-42, 30, 1.1, "cypress"], [42, 28, 1.1, "cypress"], [40, -20, 1, "cypress"]]);
    people(s, [[-8, 36], [6, 38], [14, 34]], "#5a6b8a");
  },
];

const infirmary: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -26, -26, 52, 52, C.dirt));
    s.add(0, (g) => tent(g, -14, -14, 22, 26, 12, C.white));
    s.add(20, (g) => { box(g, 12, 6, 0, 10, 4, 2, C.canvas); box(g, 12, 13, 0, 10, 4, 2, C.canvas); });
    s.add(25, (g) => banner(g, -18, 16, 0, 22, "#3c6b4a"));
    people(s, [[4, 20]], C.white);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -34, -34, 68, 68, C.dirt));
    s.add(-10, (g) => {
      house(g, -26, -24, 30, 24, 12, C.timberLight, C.thatch, "x", 9);
      windowsS(g, -26, 0, 5, 30, 3);
    });
    s.add(10, (g) => tent(g, 10, -8, 18, 22, 11, C.white));
    s.add(30, (g) => { box(g, -20, 14, 0, 10, 4, 2, C.canvas); box(g, -6, 14, 0, 10, 4, 2, C.canvas); });
    s.add(35, (g) => banner(g, -30, 22, 0, 24, "#3c6b4a"));
    people(s, [[0, 24], [8, 22]], C.white);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -44, -44, 88, 88, C.path));
    s.add(-60, (g) => { box(g, -38, -38, 0, 76, 14, 12, C.plaster); windowsS(g, -38, -24, 5, 76, 9); gableX(g, -38, -38, 12, 76, 14, 6, C.roof, C.plaster); });
    s.add(-30, (g) => { box(g, -38, -24, 0, 14, 50, 12, C.plaster); gableY(g, -38, -24, 12, 14, 50, 6, C.roof, C.plaster); });
    s.add(-10, (g) => { patch(g, -20, -18, 36, 30, C.grassDark); for (let i = 0; i < 4; i++) field(g, -16 + i * 8, -14, 6, 22, "#7a9a50", 4); });
    s.add(20, (g) => { box(g, 24, -24, 0, 14, 50, 12, C.plaster); windowsE(g, 38, -24, 5, 50, 6); gableY(g, 24, -24, 12, 14, 50, 6, C.roof, C.plaster); });
    s.add(40, (g) => banner(g, 0, 32, 0, 24, "#3c6b4a"));
    people(s, [[-6, 34], [10, 36]], C.white);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -54, -54, 108, 108, C.path));
    s.add(-80, (g) => { box(g, -50, -50, 0, 100, 16, 16, C.marble); windowsS(g, -50, -34, 7, 100, 12, C.dark, 2, 4); gableX(g, -50, -50, 16, 100, 16, 7, C.roof, C.marble); });
    s.add(-60, (g) => { box(g, -50, -34, 0, 16, 74, 16, C.marble); gableY(g, -50, -34, 16, 16, 74, 7, C.roof, C.marble); });
    s.add(-20, (g) => {
      patch(g, -32, -32, 62, 60, C.grassDark);
      for (let i = 0; i < 6; i++) field(g, -28 + i * 9.5, -10, 7, 26, i % 2 ? "#7a9a50" : "#8fae5c", 4);
      cylinder(g, 0, -22, 0, 4, 2, C.marble, C.water);
      cylinder(g, 0, -22, 2, 0.9, 6, C.marble);
    });
    s.add(-18, (g) => { for (let i = 0; i < 7; i++) column(g, -28 + i * 9, -30, 0, 12, C.marble); });
    s.add(30, (g) => { box(g, 34, -34, 0, 16, 74, 16, C.marble); windowsE(g, 50, -34, 7, 74, 8, C.dark, 2, 4); gableY(g, 34, -34, 16, 16, 74, 7, C.roof, C.marble); });
    s.add(50, (g) => { banner(g, -10, 44, 0, 28, "#3c6b4a"); banner(g, 10, 44, 0, 28, "#3c6b4a"); });
    people(s, [[-20, 44], [20, 46], [0, 50]], C.white);
    scatterTrees(s, [[-56, 48, 1, "cypress"]]);
  },
];

const wall: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -60, 4, 120, 10, C.dirtDark));
    s.add(0, (g) => {
      for (let x = -58; x <= 58; x += 2.6) {
        if (Math.abs(x) < 5) continue;
        stake(g, x, 0, 0, 10 + (Math.abs(Math.round(x * 3)) % 3), 1.4);
      }
      stake(g, -5.5, 0, 0, 14, 2);
      stake(g, 5.5, 0, 0, 14, 2);
    });
    people(s, [[0, 20]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -60, 6, 120, 10, C.dirtDark));
    s.add(-10, (g) => {
      box(g, -60, -4, 0, 52, 5, 13, C.plank);
      box(g, 8, -4, 0, 52, 5, 13, C.plank);
      for (let x = -60; x <= 60; x += 3) if (Math.abs(x) > 8) g.line([x, 1.05, 0], [x, 1.05, 13], shade(C.plank, 0.7), 0.5);
    });
    s.add(0, (g) => {
      box(g, -8, -8, 0, 16, 14, 22, C.timberLight);
      archS(g, -4, 6, 0, 8, 10, C.dark);
      faceS(g, -6, 6, 15, 12, 1.2, C.timber);
      hip(g, -8, -8, 22, 16, 14, 9, C.thatch);
    });
    s.add(20, (g) => banner(g, 10, 8, 0, 30));
    people(s, [[-2, 18], [20, 16]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -60, 8, 120, 10, C.dirtDark));
    s.add(-20, (g) => { stoneWallX(g, -60, -10, -5, 6, 15, C.stone); });
    s.add(-19, (g) => { stoneWallX(g, 10, 60, -5, 6, 15, C.stone); });
    s.add(-5, (g) => {
      tower(g, -12, -9, 24, 24, C.stone);
      archS(g, -4, 15, 0, 8, 12, C.dark);
      faceS(g, -4, 15, 0, 8, 7, C.timber);
    });
    s.add(10, (g) => tower(g, -44, -8, 12, 22, C.stone));
    s.add(30, (g) => tower(g, 32, -8, 12, 22, C.stone));
    s.add(40, (g) => banner(g, 0, 15, 24, 18));
    people(s, [[-6, 24], [6, 26]]);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -60, 12, 120, 14, C.dirtDark));
    s.add(-30, (g) => stoneWallX(g, -60, -14, -8, 9, 22, C.stoneGrey));
    s.add(-29, (g) => stoneWallX(g, 14, 60, -8, 9, 22, C.stoneGrey));
    s.add(-10, (g) => {
      box(g, -10, -10, 0, 20, 14, 24, C.stoneGrey);
      archS(g, -5, 4, 0, 10, 15, C.dark);
      faceS(g, -5, 4, 0, 10, 9, C.timber);
      for (let i = -4; i <= 4; i += 2) g.line([i, 4.06, 0], [i, 4.06, 9], C.iron, 0.4);
      crenels(g, -10, -10, 24, 20, 14, C.stoneGrey);
    });
    s.add(0, (g) => tower(g, -24, -12, 15, 34, C.stoneGrey, "roof"));
    s.add(10, (g) => tower(g, 9, -12, 15, 34, C.stoneGrey, "roof"));
    s.add(-40, (g) => tower(g, -58, -14, 16, 30, C.stoneGrey, "roof"));
    s.add(40, (g) => tower(g, 42, -14, 16, 30, C.stoneGrey, "roof"));
    s.add(60, (g) => { banner(g, -16, 3, 34, 18); banner(g, 16, 3, 34, 18); });
    s.add(80, (g) => { for (let x = -56; x <= 56; x += 5) if (Math.abs(x) > 10) { g.line([x, 22, 0], [x + 1.5, 19, 5], C.timber, 1.1); } });
    people(s, [[-4, 30], [4, 32], [12, 30]]);
  },
];

const forum: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -28, -28, 56, 56, C.path));
    s.add(-10, (g) => stall(g, -20, -18, 14, 10, C.red));
    s.add(10, (g) => stall(g, 4, -2, 14, 10, "#3f6aa0"));
    s.add(20, (g) => { crate(g, -14, 10, 0); sack(g, -8, 14, 0); amphora(g, -4, 16, 0); });
    people(s, [[-6, 6], [16, 18], [0, 22]], "#6b4a8a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -38, -38, 76, 76, C.path));
    s.add(-60, (g) => stall(g, -32, -32, 14, 10, C.red));
    s.add(-40, (g) => stall(g, -12, -32, 14, 10, "#3f6aa0"));
    s.add(-20, (g) => stall(g, 8, -32, 14, 10, C.gold));
    s.add(-30, (g) => stall(g, -32, -12, 14, 10, "#3c6b4a"));
    s.add(10, (g) => { cylinder(g, 4, 4, 0, 5, 3.5, C.stone, C.water); g.line([0, 4, 3.5], [0, 4, 10], C.timber, 1); g.line([8, 4, 3.5], [8, 4, 10], C.timber, 1); g.line([0, 4, 10], [8, 4, 10], C.timber, 1); });
    s.add(30, (g) => stall(g, 18, 8, 14, 10, C.red));
    s.add(32, (g) => { crate(g, -20, 18, 0); crate(g, -16, 22, 0, 3); amphora(g, -10, 24, 0); amphora(g, -8, 26, 0); });
    people(s, [[-10, 6], [14, -6], [-2, 22], [20, 26], [-24, 26]], "#6b4a8a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -48, -48, 96, 96, shade(C.marble, 0.9)));
    s.add(-80, (g) => {
      box(g, -46, -46, 0, 92, 10, 12, C.plaster);
      for (let i = 0; i < 10; i++) column(g, -42 + i * 9.4, -33, 0, 12, C.marble);
      box(g, -46, -36, 12, 92, 6, 1.6, C.marble);
      gableX(g, -46, -46, 12, 92, 16, 5, C.roof, C.plaster, 0.8);
    });
    s.add(-60, (g) => {
      box(g, -46, -30, 0, 10, 74, 12, C.plaster);
      for (let i = 0; i < 8; i++) column(g, -33, -28 + i * 9.6, 0, 12, C.marble);
      gableY(g, -46, -30, 12, 16, 74, 5, C.roof, C.plaster, 0.8);
    });
    s.add(0, (g) => stall(g, -16, -16, 14, 10, C.red));
    s.add(10, (g) => stall(g, 6, -16, 14, 10, "#3f6aa0"));
    s.add(20, (g) => stall(g, -16, 6, 14, 10, C.gold));
    s.add(30, (g) => { cylinder(g, 18, 14, 0, 3, 5, C.marble); cylinder(g, 18, 14, 5, 1, 6, C.bronze); g.ellipse([18, 14, 12], 1.3, 1.3, C.bronze); });
    people(s, [[0, 30], [24, 0], [-28, 30], [30, 30], [8, 40]], "#6b4a8a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -56, -56, 112, 112, shade(C.marble, 0.9)));
    s.add(-120, (g) => {
      box(g, -54, -54, 0, 108, 22, 22, C.marble);
      windowsS(g, -54, -32, 12, 108, 12, C.dark, 2, 6);
      for (let i = 0; i < 12; i++) column(g, -50 + i * 9.1, -30, 0, 18, C.marble);
      box(g, -54, -32, 18, 108, 4, 2, C.marble);
      gableX(g, -54, -54, 22, 108, 22, 9, C.roof, C.marble);
    });
    s.add(-70, (g) => {
      box(g, -54, -26, 0, 10, 78, 12, C.plaster);
      for (let i = 0; i < 8; i++) column(g, -41, -24 + i * 10, 0, 12, C.marble);
      gableY(g, -54, -26, 12, 16, 78, 5, C.roof, C.plaster, 0.8);
    });
    s.add(-40, (g) => {
      box(g, 44, -26, 0, 10, 78, 12, C.plaster);
      gableY(g, 38, -26, 12, 16, 78, 5, C.roof, C.plaster, 0.8);
    });
    s.add(-41, (g) => { for (let i = 0; i < 8; i++) column(g, 41, -24 + i * 10, 0, 12, C.marble); });
    s.add(0, (g) => stall(g, -20, -14, 14, 10, C.red));
    s.add(8, (g) => stall(g, 4, -14, 14, 10, "#3f6aa0"));
    s.add(16, (g) => stall(g, -20, 8, 14, 10, C.gold));
    s.add(24, (g) => { box(g, 10, 10, 0, 10, 10, 6, C.marble); cylinder(g, 15, 15, 6, 1.4, 8, C.gold); g.ellipse([15, 15, 15.5], 1.8, 1.8, C.gold); });
    s.add(60, (g) => { banner(g, -30, 48, 0, 26); banner(g, 30, 48, 0, 26); });
    people(s, [[0, 36], [24, 30], [-28, 32], [32, 40], [8, 46], [-12, 44]], "#6b4a8a");
  },
];

const speculatorium: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -24, -24, 48, 48, C.dirt));
    s.add(0, (g) => { house(g, -12, -12, 22, 18, 10, C.timberLight, C.thatch, "x", 8); windowsS(g, -12, 6, 5, 22, 2); });
    s.add(20, (g) => sign(g, 14, 10));
    s.add(22, (g) => { amphora(g, 16, 2, 0); amphora(g, 18, 4, 0); });
    people(s, [[4, 20]], "#4a4a4a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -32, -32, 64, 64, C.path));
    s.add(0, (g) => {
      house(g, -22, -16, 36, 24, 13, C.plaster, C.roof, "x", 9);
      windowsS(g, -22, 8, 6, 36, 4);
      g.poly([[-22, 8, 9], [14, 8, 9], [14, 14, 6.5], [-22, 14, 6.5]], C.red);
    });
    s.add(20, (g) => { box(g, 0, 16, 0, 8, 4, 3, C.plank); box(g, -14, 16, 0, 8, 4, 3, C.plank); });
    s.add(30, (g) => sign(g, 20, 12));
    people(s, [[-10, 24], [6, 26]], "#4a4a4a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -38, -38, 76, 76, C.path));
    s.add(0, (g) => {
      box(g, -26, -20, 0, 44, 30, 12, C.plaster);
      windowsS(g, -26, 10, 4, 44, 5);
      box(g, -26, -20, 12, 44, 30, 10, shade(C.plaster, 0.96));
      windowsS(g, -26, 10, 15, 44, 6);
      windowsE(g, 18, -20, 15, 30, 4);
      gableX(g, -26, -20, 22, 44, 30, 11, C.roof, C.plaster);
      g.poly([[-26, 10, 11], [18, 10, 11], [18, 16, 8], [-26, 16, 8]], C.red);
    });
    s.add(30, (g) => sign(g, 24, 18));
    s.add(28, (g) => { amphora(g, -30, 16, 0); amphora(g, -28, 18, 0); crate(g, -34, 10, 0); });
    people(s, [[-10, 26], [4, 28], [12, 24]], "#4a4a4a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -48, -48, 96, 96, C.path));
    s.add(-20, (g) => {
      box(g, -34, -26, 0, 54, 34, 13, C.stone);
      windowsS(g, -34, 8, 5, 54, 6);
      box(g, -34, -26, 13, 54, 34, 11, C.plaster);
      windowsS(g, -34, 8, 16, 54, 7);
      windowsE(g, 20, -26, 16, 34, 4);
      gableX(g, -34, -26, 24, 54, 34, 12, C.roof, C.plaster);
      g.poly([[-34, 8, 12], [20, 8, 12], [20, 14, 9], [-34, 14, 9]], "#3f3a52");
    });
    s.add(30, (g) => tower(g, 24, -20, 14, 40, C.stone, "roof", C.roofDark));
    s.add(32, (g) => banner(g, 31, -13, 49.8, 14, "#3f3a52"));
    s.add(40, (g) => sign(g, -38, 18, "#3f3a52"));
    people(s, [[-14, 28], [0, 30], [16, 26], [-26, 30]], "#3f3a52");
    scatterTrees(s, [[40, 30, 1, "cypress"]]);
  },
];

const curia: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -40, -40, 80, 80, shade(C.marble, 0.9)));
    s.add(0, (g) => {
      box(g, -22, -30, 0, 44, 50, 4, C.marble);
      box(g, -20, -28, 4, 40, 44, 34, C.brick);
      faceS(g, -20, 16, 4, 40, 34, C.plaster);
      windowsS(g, -20, 16, 26, 40, 3, C.dark, 3, 6);
      faceS(g, -5, 16, 4, 10, 16, C.bronze);
      windowsE(g, 20, -28, 20, 44, 4, C.dark, 2.5, 7);
      box(g, -21, -29, 38, 42, 46, 2, C.plaster);
      gableY(g, -21, -29, 40, 42, 46, 11, C.roof, C.plaster, 0.8);
    });
    s.add(40, (g) => steps(g, -10, 20, 20, 4, C.marble));
    s.add(50, (g) => { banner(g, -20, 30, 0, 30); banner(g, 20, 30, 0, 30); });
    scatterTrees(s, [[-36, 26, 1.1, "cypress"], [34, -30, 1.1, "cypress"]]);
    people(s, [[-6, 34], [6, 36]], C.white);
  },
];

function trunks(s: Scene, spots: Array<[number, number]>, seed: number) {
  const rand = rng(seed);
  for (const [x, y] of spots) s.add(x + y + 2, (g) => tree(g, x, y, 0.9 + rand() * 0.4, rand() > 0.5 ? "pine" : "round"));
}

const timberworks: Painter[] = [
  (s) => {
    trunks(s, [[-40, -36], [-26, -44], [-44, -16], [-12, -40], [30, -40]], 3);
    s.add(-500, (g) => patch(g, -20, -10, 40, 34, C.dirt));
    s.add(0, (g) => { cylinder(g, 0, 4, 0, 2.6, 2.5, C.timberLight, "#e2c48f"); });
    s.add(10, (g) => { logX(g, -14, 12, 0, 16, 1.8); logX(g, -12, 16, 0, 16, 1.8); logX(g, -13, 14, 3.4, 14, 1.8); });
    people(s, [[8, 10]], "#6b5a3a");
  },
  (s) => {
    trunks(s, [[-46, -44], [-30, -50], [-48, -24], [-14, -48], [40, -46], [48, -28]], 5);
    s.add(-500, (g) => patch(g, -30, -24, 64, 60, C.dirt));
    s.add(-10, (g) => house(g, -24, -18, 20, 16, 9, C.timberLight, C.thatch, "x", 6));
    for (const [x, y] of [[4, -10], [10, -2]] as const) s.add(x + y, (g) => cylinder(g, x, y, 0, 2.6, 2.5, C.timberLight, "#e2c48f"));
    s.add(20, (g) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) logY(g, -18 + i * 4 + r * 2, 10, r * 3.2, 18, 1.8); });
    s.add(25, (g) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 3 - r; i++) logY(g, 10 + i * 4 + r * 2, 12, r * 3.2, 16, 1.8); });
    people(s, [[2, 6], [16, 4]], "#6b5a3a");
  },
  (s) => {
    trunks(s, [[-50, -48], [-34, -54], [-52, -30], [42, -50], [52, -34]], 8);
    s.add(-500, (g) => patch(g, -40, -36, 84, 80, C.dirt));
    s.add(-20, (g) => {
      box(g, -32, -28, 0, 36, 22, 12, C.timberLight);
      faceS(g, -26, -6, 0, 10, 9, C.dark);
      gableX(g, -32, -28, 12, 36, 22, 8, C.roof, C.timberLight);
    });
    s.add(0, (g) => {
      for (const [x, y] of [[10, -24], [24, -24], [10, -10], [24, -10]] as const) g.line([x, y, 0], [x, y, 12], C.timber, 1.2);
      g.poly([[8, -26, 13], [26, -26, 13], [26, -8, 13], [8, -8, 13]], C.thatch);
      logX(g, 10, -17, 3, 16, 2.2);
      g.line([16, -17, 3], [16, -17, 12], C.iron, 0.8);
    });
    s.add(30, (g) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) logX(g, -30, 12 + i * 4 + r * 2, r * 3.2, 22, 1.8); });
    s.add(40, (g) => { for (let r = 0; r < 4; r++) box(g, 8, 14, r * 2, 20, 12, 2, shade(C.plank, 1 - r * 0.04)); });
    people(s, [[0, 6], [18, 4], [-6, 36]], "#6b5a3a");
  },
  (s) => {
    trunks(s, [[-54, -52], [-40, -56], [50, -54], [56, -40]], 11);
    s.add(-500, (g) => patch(g, -50, -46, 104, 100, C.dirt));
    s.add(-60, (g) => { box(g, -46, -40, 0, 46, 22, 14, C.stone); faceS(g, -40, -18, 0, 12, 10, C.dark); faceS(g, -22, -18, 0, 12, 10, C.dark); gableX(g, -46, -40, 14, 46, 22, 8, C.roof, C.stone); });
    s.add(-30, (g) => { box(g, 6, -40, 0, 22, 34, 14, C.timberLight); gableY(g, 6, -40, 14, 22, 34, 8, C.roof, C.timberLight); faceS(g, 12, -6, 0, 10, 10, C.dark); });
    s.add(0, (g) => {
      g.line([40, -30, 0], [40, -30, 34], C.timber, 1.6);
      g.line([40, -30, 34], [22, -12, 30], C.timber, 1.4);
      g.line([22, -12, 30], [22, -12, 16], "#5a4a3a", 0.5);
      logY(g, 20, -16, 12, 10, 1.8);
    });
    s.add(30, (g) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) logX(g, -44, 6 + i * 4 + r * 2, r * 3.2, 26, 1.8); });
    s.add(40, (g) => { for (let r = 0; r < 5; r++) box(g, 0, 8, r * 2, 20, 14, 2, shade(C.plank, 1 - r * 0.03)); });
    s.add(50, (g) => { for (let r = 0; r < 4; r++) box(g, 26, 10, r * 2, 18, 12, 2, shade(C.plank, 1 - r * 0.03)); });
    s.add(60, (g) => { box(g, -10, 34, 0, 14, 8, 4, C.timber); g.ellipse([-8, 42.2, 2], 2, 2, C.dark); g.ellipse([2, 42.2, 2], 2, 2, C.dark); logX(g, -9, 37, 4, 12, 1.4); });
    people(s, [[-14, 30], [24, 2], [36, 30], [-30, 40]], "#6b5a3a");
  },
];

function pit(g: Draw, x: number, y: number, w: number, d: number) {
  patch(g, x - 2, y - 2, w + 4, d + 4, shade(C.clay, 1.15));
  g.poly([[x, y, 0.1], [x + w, y, 0.1], [x + w, y + d, 0.1], [x, y + d, 0.1]], shade(C.clay, 0.65));
  g.poly([[x, y, 0.1], [x + w, y, 0.1], [x + w - 1.5, y + 1.5, -3], [x + 1.5, y + 1.5, -3]], shade(C.clay, 0.5), { stroke: null });
  g.poly([[x, y, 0.1], [x + 1.5, y + 1.5, -3], [x + 1.5, y + d - 1.5, -3], [x, y + d, 0.1]], shade(C.clay, 0.55), { stroke: null });
}

function bricks(g: Draw, x: number, y: number, layers: number, w = 10, d = 6) {
  for (let r = 0; r < layers; r++) box(g, x, y, r * 1.6, w, d, 1.6, shade(C.brick, 1 - r * 0.03));
}

function kiln(g: Draw, x: number, y: number, r: number, smoking = false) {
  cylinder(g, x, y, 0, r, r * 0.7, C.brick);
  dome(g, x, y, r * 0.7, r, C.brick);
  archS(g, x - r * 0.35, y + r * 0.95, 0, r * 0.7, r * 0.8, "#2a1a10");
  if (smoking) smoke(g, x, y, r * 0.7 + r * 1.05);
}

const brickworks: Painter[] = [
  (s) => {
    s.add(-400, (g) => pit(g, -18, -18, 26, 20));
    s.add(10, (g) => bricks(g, 12, 8, 2));
    s.add(12, (g) => { box(g, -6, 10, 0, 6, 4, 2, C.timber); g.ellipse([-3, 14.1, 1], 1.4, 1.4, C.dark); });
    people(s, [[4, 14]], "#7a4a2a");
  },
  (s) => {
    s.add(-400, (g) => pit(g, -34, -30, 30, 22));
    s.add(0, (g) => kiln(g, 16, -8, 11, true));
    s.add(20, (g) => { bricks(g, -20, 10, 3); bricks(g, -6, 12, 2); });
    s.add(22, (g) => { for (let i = 0; i < 3; i++) box(g, 14 + i * 5, 14, 0, 3, 10, 1, C.clay); });
    people(s, [[0, 6], [6, 22]], "#7a4a2a");
  },
  (s) => {
    s.add(-400, (g) => pit(g, -44, -40, 32, 22));
    s.add(-20, (g) => kiln(g, 8, -24, 11, true));
    s.add(0, (g) => kiln(g, 32, -8, 11, true));
    s.add(-10, (g) => { house(g, -40, -10, 26, 18, 10, C.timberLight, C.roof, "x", 6); });
    s.add(30, (g) => { bricks(g, -10, 16, 4); bricks(g, 4, 18, 3); bricks(g, -24, 22, 3); });
    s.add(32, (g) => { for (let i = 0; i < 2; i++) { g.line([18 + i * 10, 20, 0], [18 + i * 10, 20, 7], C.timber, 1); g.line([18 + i * 10, 30, 0], [18 + i * 10, 30, 7], C.timber, 1); } g.poly([[17, 19, 7], [29, 19, 7], [29, 31, 7], [17, 31, 7]], C.thatch); });
    people(s, [[-4, 10], [14, 12], [0, 36]], "#7a4a2a");
  },
  (s) => {
    s.add(-400, (g) => pit(g, -50, -50, 34, 24));
    s.add(-40, (g) => { box(g, 0, -50, 0, 50, 20, 14, C.brick); faceS(g, 6, -30, 0, 10, 10, C.dark); faceS(g, 22, -30, 0, 10, 10, C.dark); gableX(g, 0, -50, 14, 50, 20, 8, C.roof, C.brick); });
    s.add(-20, (g) => kiln(g, -30, -12, 12, true));
    s.add(0, (g) => kiln(g, -4, -8, 12, true));
    s.add(10, (g) => { box(g, 30, -16, 0, 10, 10, 30, C.brick); smoke(g, 35, -11, 32); });
    s.add(40, (g) => { bricks(g, -40, 16, 5); bricks(g, -26, 18, 4); bricks(g, -12, 22, 5); bricks(g, 6, 24, 3); bricks(g, -32, 30, 4); });
    s.add(42, (g) => { for (let i = 0; i < 3; i++) { g.line([24 + i * 9, 18, 0], [24 + i * 9, 18, 7], C.timber, 1); g.line([24 + i * 9, 34, 0], [24 + i * 9, 34, 7], C.timber, 1); } g.poly([[23, 17, 7], [43, 17, 7], [43, 35, 7], [23, 35, 7]], C.roof); });
    s.add(60, (g) => { banner(g, 46, -16, 0, 22, C.brick); });
    people(s, [[-14, 8], [12, 12], [-4, 40], [20, 42]], "#7a4a2a");
  },
];

function mineEntrance(g: Draw, x: number, y: number, z: number, w = 8, h = 8) {
  faceS(g, x, y, z, w, h, "#1e1610");
  g.line([x, y + 0.2, z], [x, y + 0.2, z + h], C.timber, 1.6);
  g.line([x + w, y + 0.2, z], [x + w, y + 0.2, z + h], C.timber, 1.6);
  g.line([x - 1, y + 0.2, z + h], [x + w + 1, y + 0.2, z + h], C.timber, 1.8);
}

function orePile(g: Draw, x: number, y: number, s = 1) {
  dome(g, x, y, 0, 4 * s, C.ore);
  const [rx, ry] = [x, y];
  g.ellipse([rx + 1, ry + 1, 2 * s], 0.8, 0.6, "#c0c0c8", { stroke: null });
}

function cart(g: Draw, x: number, y: number) {
  box(g, x, y, 1.5, 7, 4, 3, C.timber);
  g.ellipse([x + 1.5, y + 4.1, 1.5], 1.3, 1.3, C.dark);
  g.ellipse([x + 5.5, y + 4.1, 1.5], 1.3, 1.3, C.dark);
  dome(g, x + 3.5, y + 2, 4.5, 2.2, C.ore);
}

const mineworks: Painter[] = [
  (s) => {
    s.add(-100, (g) => hill(g, -10, -10, 26, 26, C.stoneGrey, 3));
    s.add(-90, (g) => mineEntrance(g, -8, 10, 0));
    s.add(10, (g) => orePile(g, 14, 12));
    people(s, [[6, 18]], "#5a5a5a");
  },
  (s) => {
    s.add(-100, (g) => hill(g, -14, -14, 34, 34, C.stoneGrey, 5));
    s.add(-90, (g) => mineEntrance(g, -14, 12, 0, 9, 9));
    s.add(0, (g) => { g.line([-10, 21, 0.2], [20, 21, 0.2], C.iron, 0.8); g.line([-10, 24, 0.2], [20, 24, 0.2], C.iron, 0.8); });
    s.add(10, (g) => cart(g, 4, 20));
    s.add(20, (g) => { orePile(g, 26, 10); orePile(g, 30, 2, 0.8); });
    s.add(15, (g) => house(g, 18, -20, 14, 12, 8, C.timberLight, C.thatch, "x", 5));
    people(s, [[0, 30], [24, 20]], "#5a5a5a");
  },
  (s) => {
    s.add(-100, (g) => hill(g, -18, -18, 40, 42, C.stoneGrey, 9));
    s.add(-90, (g) => { mineEntrance(g, -22, 16, 0, 10, 10); mineEntrance(g, 4, 2, 10, 7, 7); });
    s.add(10, (g) => {
      g.line([26, -6, 0], [30, -2, 26], C.timber, 1.6);
      g.line([34, -6, 0], [30, -2, 26], C.timber, 1.6);
      g.line([30, 6, 0], [30, -2, 26], C.timber, 1.4);
      g.ellipse([30, -2, 26], 3, 3, "none");
      g.line([30, -2, 23], [30, -2, 10], "#3a3a3a", 0.5);
    });
    s.add(0, (g) => { g.line([-16, 27, 0.2], [24, 27, 0.2], C.iron, 0.8); g.line([-16, 30, 0.2], [24, 30, 0.2], C.iron, 0.8); });
    s.add(20, (g) => cart(g, 2, 26));
    s.add(30, (g) => { orePile(g, 34, 16, 1.2); orePile(g, 38, 6); });
    s.add(-20, (g) => house(g, 22, -40, 18, 14, 10, C.stone, C.roof, "x", 6));
    people(s, [[-4, 36], [26, 30], [16, 14]], "#5a5a5a");
  },
  (s) => {
    s.add(-100, (g) => hill(g, -20, -22, 46, 50, C.stoneGrey, 13));
    s.add(-90, (g) => { mineEntrance(g, -30, 18, 0, 11, 11); mineEntrance(g, -2, 4, 14, 8, 8); mineEntrance(g, -46, -4, 8, 7, 7); });
    s.add(0, (g) => { g.line([-24, 30, 0.2], [30, 30, 0.2], C.iron, 0.8); g.line([-24, 33, 0.2], [30, 33, 0.2], C.iron, 0.8); });
    s.add(20, (g) => { cart(g, -6, 29); cart(g, 12, 29); });
    s.add(-10, (g) => {
      box(g, 28, -36, 0, 22, 20, 14, C.stone);
      gableX(g, 28, -36, 14, 22, 20, 7, C.roof, C.stone);
      box(g, 42, -32, 0, 7, 7, 34, C.brick);
      smoke(g, 45.5, -28.5, 36);
      faceS(g, 32, -16, 0, 8, 8, "#d8762a");
    });
    s.add(15, (g) => {
      g.line([30, 4, 0], [34, 8, 30], C.timber, 1.8);
      g.line([38, 4, 0], [34, 8, 30], C.timber, 1.8);
      g.line([34, 16, 0], [34, 8, 30], C.timber, 1.6);
      g.line([34, 8, 27], [34, 8, 12], "#3a3a3a", 0.5);
    });
    s.add(40, (g) => { orePile(g, 42, 24, 1.3); orePile(g, 48, 14); orePile(g, 36, 34, 0.9); });
    s.add(45, (g) => { bricks(g, 14, 40, 2, 8, 5); });
    s.add(60, (g) => banner(g, 50, 40, 0, 22, C.iron));
    people(s, [[-10, 44], [24, 42], [20, 18], [4, 46]], "#5a5a5a");
  },
];

const farm: Painter[] = [
  (s) => {
    s.add(-450, (g) => { field(g, -50, 4, 30, 40, "#c9b35a"); field(g, -16, 14, 24, 30, "#9cb35a"); });
    s.add(-10, (g) => house(g, 4, -24, 20, 16, 9, C.timberLight, C.thatch, "x", 7));
    s.add(10, (g) => hay(g, 30, -2));
    s.add(12, (g) => fence(g, [-52, 2], [-14, 2]));
    people(s, [[-10, 0]], "#7a6a3a");
  },
  (s) => {
    s.add(-450, (g) => { field(g, -56, 0, 32, 50, "#c9b35a"); field(g, -20, 10, 30, 42, "#9cb35a", 6); field(g, 16, 22, 34, 30, "#b8a45a", 5); });
    s.add(-20, (g) => { house(g, -6, -36, 28, 20, 11, C.plaster, C.thatch, "x", 8); windowsS(g, -6, -16, 5, 28, 3); });
    s.add(-10, (g) => house(g, 28, -30, 16, 22, 10, C.timberLight, C.thatch, "y", 7));
    s.add(10, (g) => { hay(g, -30, -20); hay(g, -22, -14, 0.8); });
    s.add(12, (g) => fence(g, [-58, -2], [12, -2]));
    scatterTrees(s, [[-48, -40], [50, -48]]);
    people(s, [[-12, 4], [24, 14]], "#7a6a3a");
  },
  (s) => {
    s.add(-450, (g) => { field(g, -58, 6, 30, 50, "#c9b35a"); field(g, -24, 18, 30, 38, "#9cb35a", 6); vines(g, 12, 24, 44, 30, 5); });
    s.add(-40, (g) => {
      box(g, -24, -48, 0, 46, 12, 11, C.plaster);
      gableX(g, -24, -48, 11, 46, 12, 5, C.roof, C.plaster);
      box(g, -24, -36, 0, 12, 26, 11, C.plaster);
      gableY(g, -24, -36, 11, 12, 26, 5, C.roof, C.plaster);
    });
    s.add(-20, (g) => { box(g, 10, -36, 0, 12, 26, 11, C.plaster); windowsE(g, 22, -36, 5, 26, 3); gableY(g, 10, -36, 11, 12, 26, 5, C.roof, C.plaster); });
    s.add(-5, (g) => { box(g, 30, -20, 1.5, 14, 14, 10, C.timberLight); for (const [x, y] of [[30, -20], [44, -20], [30, -6], [44, -6]] as const) g.line([x, y, 0], [x, y, 1.5], C.timber, 1.4); hip(g, 30, -20, 11.5, 14, 14, 6, C.roof); });
    s.add(10, (g) => { hay(g, -40, -14); hay(g, -32, -8, 0.8); });
    scatterTrees(s, [[-52, -44, 1, "olive"], [-44, -50, 0.9, "olive"], [50, -48, 1, "olive"]]);
    people(s, [[-14, 8], [26, 20], [40, 36]], "#7a6a3a");
  },
  (s) => {
    s.add(-450, (g) => { field(g, -58, 18, 26, 40, "#c9b35a"); field(g, -30, 26, 26, 32, "#9cb35a", 6); vines(g, -2, 30, 30, 28, 5); vines(g, 30, 30, 28, 28, 5); });
    s.add(-60, (g) => {
      box(g, -34, -56, 0, 66, 14, 14, C.marble);
      windowsS(g, -34, -42, 7, 66, 8, C.dark, 2, 4);
      gableX(g, -34, -56, 14, 66, 14, 6, C.roof, C.marble);
    });
    s.add(-40, (g) => { box(g, -34, -42, 0, 14, 36, 13, C.marble); gableY(g, -34, -42, 13, 14, 36, 6, C.roof, C.marble); });
    s.add(-22, (g) => { patch(g, -18, -40, 34, 30, C.grassDark); cylinder(g, 0, -26, 0, 4, 1.8, C.marble, C.water); });
    s.add(-20, (g) => { for (let i = 0; i < 5; i++) column(g, -16 + i * 8, -12, 0, 11, C.marble); });
    s.add(-10, (g) => { box(g, 18, -42, 0, 14, 36, 13, C.marble); windowsE(g, 32, -42, 6, 36, 4); gableY(g, 18, -42, 13, 14, 36, 6, C.roof, C.marble); });
    s.add(0, (g) => { box(g, 38, -26, 0, 18, 32, 12, C.stone); gableY(g, 38, -26, 12, 18, 32, 6, C.roof, C.stone); faceS(g, 43, 6, 0, 8, 8, C.dark); });
    s.add(10, (g) => { hay(g, -46, -8); hay(g, -38, -2, 0.8); hay(g, -50, 4, 0.9); });
    scatterTrees(s, [[-54, -48, 1, "olive"], [-48, -32, 0.9, "olive"], [52, -48, 1, "cypress"], [-56, 10, 0.9, "olive"]]);
    people(s, [[-14, 14], [10, 20], [36, 16], [-40, 20]], "#7a6a3a");
  },
];

const warehouse: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -22, -22, 44, 44, C.dirt));
    s.add(0, (g) => house(g, -12, -12, 20, 16, 9, C.plank, C.thatch, "x", 6));
    s.add(20, (g) => { crate(g, 12, 6, 0); crate(g, 12, 11, 0); crate(g, 12, 8, 4); sack(g, -6, 12, 0); });
    people(s, [[2, 18]], "#6b5a3a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -30, -30, 60, 60, C.dirt));
    s.add(0, (g) => {
      for (const [x, y] of [[-18, -16], [8, -16], [-18, 10], [8, 10], [-5, -16], [-5, 10]] as const) box(g, x, y, 0, 3, 3, 4, C.stone);
      box(g, -20, -18, 4, 32, 32, 12, C.plank);
      faceS(g, -8, 14, 6, 8, 8, C.dark);
      for (let xx = -20; xx <= 12; xx += 4) g.line([xx, 14.05, 4], [xx, 14.05, 16], shade(C.plank, 0.7), 0.5);
      hip(g, -20, -18, 16, 32, 32, 12, C.thatch);
    });
    s.add(20, (g) => { box(g, -6, 14, 0, 4, 6, 4, C.timber); });
    s.add(30, (g) => { sack(g, 18, 10, 0); sack(g, 21, 12, 0); crate(g, 16, 18, 0); amphora(g, 24, 16, 0); });
    people(s, [[8, 24], [-12, 24]], "#6b5a3a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -40, -40, 80, 80, C.path));
    s.add(0, (g) => {
      box(g, -30, -26, 0, 60, 34, 16, C.stone);
      for (let i = 0; i < 6; i++) box(g, -28 + i * 11, 8, 0, 3, 2, 14, shade(C.stone, 0.9));
      faceS(g, -4, 8, 0, 8, 11, C.dark);
      windowsE(g, 30, -26, 10, 34, 4, C.dark, 1.5, 3);
      gableX(g, -30, -26, 16, 60, 34, 10, C.roof, C.stone);
    });
    s.add(30, (g) => { for (let i = 0; i < 4; i++) amphora(g, 14 + i * 3, 16, 0); crate(g, -22, 16, 0); crate(g, -17, 16, 0); crate(g, -20, 16, 4); });
    s.add(35, (g) => cart(g, -4, 20));
    people(s, [[10, 28], [-12, 28]], "#6b5a3a");
  },
  (s) => {
    s.add(-500, (g) => patch(g, -54, -54, 108, 108, C.path));
    s.add(-60, (g) => {
      box(g, -50, -50, 0, 100, 26, 18, C.stone);
      for (let i = 0; i < 9; i++) box(g, -48 + i * 12, -24, 0, 3, 2, 16, shade(C.stone, 0.9));
      windowsS(g, -50, -24, 14, 100, 10, C.dark, 1.6, 2.5);
      gableX(g, -50, -50, 18, 100, 26, 10, C.roof, C.stone);
    });
    s.add(-10, (g) => { patch(g, -34, -18, 68, 26, shade(C.marble, 0.88)); cylinder(g, 0, -6, 0, 4, 2, C.marble, C.water); });
    s.add(30, (g) => {
      box(g, -50, 12, 0, 100, 26, 18, C.stone);
      for (let i = 0; i < 9; i++) box(g, -48 + i * 12, 38, 0, 3, 2, 16, shade(C.stone, 0.9));
      archS(g, -6, 38, 0, 12, 13, C.dark);
      windowsE(g, 50, 12, 10, 26, 3, C.dark, 1.6, 3);
      gableX(g, -50, 12, 18, 100, 26, 10, C.roof, C.stone);
    });
    s.add(20, (g) => { for (let i = 0; i < 6; i++) amphora(g, -30 + i * 3, 4, 0); crate(g, 20, -2, 0); crate(g, 25, -2, 0); crate(g, 22, -2, 4); sack(g, 32, 2, 0); });
    s.add(-5, (g) => cart(g, -14, -12));
    s.add(80, (g) => { banner(g, -20, 46, 0, 24); banner(g, 20, 46, 0, 24); });
    people(s, [[-6, 4], [10, 8], [0, 48]], "#6b5a3a");
  },
];

const shrine: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -24, -24, 48, 48, C.path));
    s.add(0, (g) => {
      box(g, -10, -12, 0, 20, 16, 5, C.stone);
      box(g, -6, -11, 5, 12, 8, 12, C.marble);
      column(g, -7, 2, 5, 12, C.marble);
      column(g, 7, 2, 5, 12, C.marble);
      box(g, -9, -12, 17, 18, 16, 1.8, C.marble);
      gableY(g, -9, -12, 18.8, 18, 16, 6, C.roof, C.marble, 0.6);
    });
    s.add(20, (g) => { box(g, -3, 10, 0, 6, 5, 4, C.marble); smoke(g, 0, 12.5, 4); });
    scatterTrees(s, [[-20, 12, 0.9, "cypress"], [18, -14, 0.9, "cypress"]]);
    people(s, [[8, 16]], C.white);
  },
];

const temple: Painter[] = [
  (s) => {
    s.add(-500, (g) => patch(g, -30, -36, 60, 72, C.path));
    s.add(0, (g) => templeBlock(g, -14, -28, 28, 40, { podium: 5, colH: 16, front: 4, side: 5 }));
    s.add(20, (g) => steps(g, -10, 12, 20, 4, C.marble, 1.4, 1.25));
    s.add(30, (g) => { box(g, -3, 22, 0, 6, 5, 4, C.marble); smoke(g, 0, 24.5, 4); });
    scatterTrees(s, [[-26, 20, 1, "cypress"], [24, -26, 1, "cypress"]]);
    people(s, [[10, 26]], C.white);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -40, -46, 80, 92, shade(C.marble, 0.9)));
    s.add(0, (g) => templeBlock(g, -18, -36, 36, 52, { podium: 7, colH: 20, front: 6, side: 7 }));
    s.add(20, (g) => steps(g, -14, 16, 28, 5, C.marble, 1.4, 1.4));
    s.add(30, (g) => { box(g, -4, 30, 0, 8, 6, 5, C.marble); smoke(g, 0, 33, 5); });
    s.add(35, (g) => { banner(g, -24, 30, 0, 26); banner(g, 24, 30, 0, 26); });
    scatterTrees(s, [[-34, 24, 1.1, "cypress"], [32, -34, 1.1, "cypress"], [-36, -30, 1, "cypress"]]);
    people(s, [[-10, 38], [12, 40]], C.white);
  },
  (s) => {
    s.add(-500, (g) => patch(g, -54, -56, 108, 112, shade(C.marble, 0.88)));
    s.add(-100, (g) => { for (let i = 0; i < 9; i++) column(g, -50 + i * 12.4, -52, 0, 12, C.marble); box(g, -52, -54, 12, 104, 4, 1.4, C.marble); });
    s.add(0, (g) => templeBlock(g, -22, -42, 44, 64, { podium: 9, colH: 24, front: 8, side: 9, roof: shade(C.gold, 0.85), gold: true }));
    s.add(20, (g) => steps(g, -16, 22, 32, 6, C.marble, 1.4, 1.5));
    s.add(40, (g) => { box(g, -5, 38, 0, 10, 7, 5, C.marble); smoke(g, 0, 41.5, 5); });
    s.add(42, (g) => { box(g, -40, 30, 0, 8, 8, 6, C.marble); cylinder(g, -36, 34, 6, 1.4, 9, C.gold); g.ellipse([-36, 34, 16.5], 1.8, 1.8, C.gold); });
    s.add(44, (g) => { box(g, 32, 30, 0, 8, 8, 6, C.marble); cylinder(g, 36, 34, 6, 1.4, 9, C.gold); g.ellipse([36, 34, 16.5], 1.8, 1.8, C.gold); });
    s.add(60, (g) => { banner(g, -24, 46, 0, 30); banner(g, 24, 46, 0, 30); });
    scatterTrees(s, [[-48, 14, 1.2, "cypress"], [48, 8, 1.2, "cypress"]]);
    people(s, [[-12, 48], [10, 50], [0, 54]], C.white);
  },
];

export const PAINTERS: Record<string, Painter[]> = {
  praetorium,
  campus_martius: campusMartius,
  castra,
  bibliotheca,
  infirmary,
  wall,
  forum,
  speculatorium,
  curia,
  timberworks,
  brickworks,
  mineworks,
  farm,
  warehouse,
  shrine,
  temple,
};

export function renderStage(id: string, stage: number, title: string): string {
  const painters = PAINTERS[id];
  if (!painters) throw new Error(`No art for building "${id}"`);
  const p = painters[stage - 1];
  if (!p) throw new Error(`No art for ${id} stage ${stage}`);
  return scene(p).toSvg(title);
}

// keep these referenced for future stages
void cone;
void archE;
