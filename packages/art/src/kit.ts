/**
 * A tiny isometric drawing kit that outputs SVG.
 *
 * World units: x runs to the lower right, y to the lower left, z up.
 * The ground plate spans -60..60 on x and y. Everything is original vector
 * art drawn from simple shapes, so it can be restyled in one place.
 */

export type P3 = readonly [number, number, number];

export const VIEW_W = 256;
export const VIEW_H = 196;
const OX = 128;
const OY = 126;

export function proj([x, y, z]: P3): [number, number] {
  return [OX + (x - y), OY + (x + y) / 2 - z];
}

const f = (n: number) => (Math.round(n * 10) / 10).toString();
const pts = (ps: P3[]) => ps.map((p) => proj(p).map(f).join(",")).join(" ");

// ---------- colour ----------

export const C = {
  grass: "#86a35a",
  grassDark: "#6f8a47",
  dirt: "#b89a6a",
  dirtDark: "#8f744c",
  path: "#cdb88f",
  canvas: "#eadfc4",
  leather: "#a8794a",
  timber: "#8b5a2e",
  timberLight: "#a8743f",
  plank: "#b0844f",
  thatch: "#c7a25a",
  stone: "#c6b597",
  stoneDark: "#a79676",
  stoneGrey: "#a9a59b",
  marble: "#f1ebdf",
  plaster: "#e7d7b8",
  brick: "#b4643f",
  roof: "#b4513a",
  roofDark: "#93402d",
  red: "#9e2320",
  gold: "#d6a83a",
  bronze: "#a7713a",
  iron: "#6c6a68",
  dark: "#3a2a1e",
  water: "#6aa3b8",
  leaf: "#5d7f3a",
  leafDark: "#47652b",
  clay: "#9b5b3a",
  ore: "#59544f",
  white: "#f7f3ea",
};

function clamp(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

/** f < 1 darkens, f > 1 mixes toward white. */
export function shade(hex: string, factor: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (factor <= 1) {
    r *= factor;
    g *= factor;
    b *= factor;
  } else {
    const t = factor - 1;
    r += (255 - r) * t;
    g += (255 - g) * t;
    b += (255 - b) * t;
  }
  return `#${((1 << 24) | (clamp(r) << 16) | (clamp(g) << 8) | clamp(b)).toString(16).slice(1)}`;
}

const outline = (c: string) => shade(c, 0.55);

// ---------- seeded randomness (stable art between builds) ----------

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

// ---------- drawing surface ----------

export class Draw {
  parts: string[] = [];
  constructor(private defs: Map<string, string>) {}

  raw(s: string) {
    this.parts.push(s);
  }

  poly(ps: P3[], fill: string, opts: { stroke?: string | null; width?: number; opacity?: number } = {}) {
    const stroke = opts.stroke === null ? "none" : (opts.stroke ?? outline(fill));
    const op = opts.opacity !== undefined ? ` fill-opacity="${opts.opacity}"` : "";
    this.parts.push(`<polygon points="${pts(ps)}" fill="${fill}" stroke="${stroke}" stroke-width="${opts.width ?? 0.6}" stroke-linejoin="round"${op}/>`);
  }

  line(a: P3, b: P3, color: string, width = 0.8) {
    const [x1, y1] = proj(a);
    const [x2, y2] = proj(b);
    this.parts.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`);
  }

  /** Vertical gradient (light left, dark right) for round things. */
  roundFill(color: string): string {
    const id = `g${color.slice(1)}`;
    if (!this.defs.has(id)) {
      this.defs.set(
        id,
        `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${shade(color, 1.12)}"/><stop offset="0.45" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, 0.7)}"/></linearGradient>`,
      );
    }
    return `url(#${id})`;
  }

  ellipse(c: P3, rx: number, ry: number, fill: string, opts: { stroke?: string | null; opacity?: number } = {}) {
    const [x, y] = proj(c);
    const stroke = opts.stroke === null ? "none" : (opts.stroke ?? outline(fill.startsWith("url") ? "#777777" : fill));
    const op = opts.opacity !== undefined ? ` opacity="${opts.opacity}"` : "";
    this.parts.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="0.6"${op}/>`);
  }

  path(d: string, fill: string, stroke: string | null = outline(fill), width = 0.6, extra = "") {
    this.parts.push(`<path d="${d}" fill="${fill}" stroke="${stroke ?? "none"}" stroke-width="${width}" stroke-linejoin="round" ${extra}/>`);
  }
}

// ---------- scene with painter's ordering ----------

export class Scene {
  private items: { depth: number; order: number; draw: Draw }[] = [];
  private defs = new Map<string, string>();
  private n = 0;

  /** Add an object; larger depth (x + y of its front) is drawn later. */
  add(depth: number, fn: (g: Draw) => void) {
    const d = new Draw(this.defs);
    fn(d);
    this.items.push({ depth, order: this.n++, draw: d });
  }

  toSvg(title: string): string {
    const body = [...this.items]
      .sort((a, b) => a.depth - b.depth || a.order - b.order)
      .map((i) => i.draw.parts.join(""))
      .join("\n");
    const defs = [...this.defs.values()].join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img" aria-label="${title}"><title>${title}</title><defs>${defs}</defs>\n${body}\n</svg>\n`;
  }
}

// ---------- primitives ----------

/** Ground plate with a little thickness. */
export function plate(g: Draw, top = C.grass, size = 60) {
  const s = size;
  const t = 6;
  g.poly([[s, -s, 0], [s, s, 0], [s, s, -t], [s, -s, -t]], shade(C.dirtDark, 0.8));
  g.poly([[-s, s, 0], [s, s, 0], [s, s, -t], [-s, s, -t]], C.dirtDark);
  g.poly([[-s, -s, 0], [s, -s, 0], [s, s, 0], [-s, s, 0]], top);
}

/** A flat patch on the ground. */
export function patch(g: Draw, x: number, y: number, w: number, d: number, color: string, z = 0.05, stroke?: string | null) {
  g.poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], color, { stroke: stroke === undefined ? shade(color, 0.8) : stroke });
}

export function box(g: Draw, x: number, y: number, z: number, w: number, d: number, h: number, color: string, top?: string) {
  const x1 = x + w;
  const y1 = y + d;
  const z1 = z + h;
  g.poly([[x1, y, z], [x1, y1, z], [x1, y1, z1], [x1, y, z1]], shade(color, 0.76));
  g.poly([[x, y1, z], [x1, y1, z], [x1, y1, z1], [x, y1, z1]], color);
  g.poly([[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]], top ?? shade(color, 1.1));
}

/** Rectangle drawn on a south face (y = const), e.g. a door. */
export function faceS(g: Draw, x: number, y: number, z: number, w: number, h: number, color: string) {
  g.poly([[x, y + 0.05, z], [x + w, y + 0.05, z], [x + w, y + 0.05, z + h], [x, y + 0.05, z + h]], color);
}

/** Rectangle drawn on an east face (x = const). */
export function faceE(g: Draw, x: number, y: number, z: number, d: number, h: number, color: string) {
  g.poly([[x + 0.05, y, z], [x + 0.05, y + d, z], [x + 0.05, y + d, z + h], [x + 0.05, y, z + h]], shade(color, 0.76));
}

/** Arched opening on a south face. */
export function archS(g: Draw, x: number, y: number, z: number, w: number, h: number, color = C.dark) {
  const n = 8;
  const ps: P3[] = [[x, y + 0.05, z]];
  const r = w / 2;
  const spring = h - r;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    ps.push([x + r + Math.cos(a) * r, y + 0.05, z + spring + Math.sin(a) * r]);
  }
  ps.push([x + w, y + 0.05, z]);
  g.poly(ps, color);
}

export function archE(g: Draw, x: number, y: number, z: number, d: number, h: number, color = C.dark) {
  const n = 8;
  const ps: P3[] = [[x + 0.05, y, z]];
  const r = d / 2;
  const spring = h - r;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    ps.push([x + 0.05, y + r + Math.cos(a) * r, z + spring + Math.sin(a) * r]);
  }
  ps.push([x + 0.05, y + d, z]);
  g.poly(ps, shade(color, 0.85));
}

/** Gable roof, ridge running along x. The east end shows a gable triangle. */
export function gableX(g: Draw, x: number, y: number, z: number, w: number, d: number, rh: number, roof: string, gable: string, overhang = 1.5) {
  const x0 = x - overhang;
  const x1 = x + w + overhang;
  const y0 = y - overhang;
  const y1 = y + d + overhang;
  const ym = y + d / 2;
  const zr = z + rh;
  g.poly([[x0, y0, z], [x1, y0, z], [x1, ym, zr], [x0, ym, zr]], shade(roof, 0.85));
  g.poly([[x + w, y, z], [x + w, y + d, z], [x + w, ym, zr - 0.5]], shade(gable, 0.76));
  g.poly([[x0, ym, zr], [x1, ym, zr], [x1, y1, z], [x0, y1, z]], roof);
  g.line([x0, ym, zr], [x1, ym, zr], shade(roof, 0.6), 1);
}

/** Gable roof, ridge running along y. The south end shows a gable (pediment). */
export function gableY(g: Draw, x: number, y: number, z: number, w: number, d: number, rh: number, roof: string, gable: string, overhang = 1.5) {
  const x0 = x - overhang;
  const x1 = x + w + overhang;
  const y0 = y - overhang;
  const y1 = y + d + overhang;
  const xm = x + w / 2;
  const zr = z + rh;
  g.poly([[x0, y0, z], [xm, y0, zr], [xm, y1, zr], [x0, y1, z]], shade(roof, 1.08));
  g.poly([[x, y + d, z], [x + w, y + d, z], [xm, y + d, zr - 0.5]], gable);
  g.poly([[xm, y0, zr], [x1, y0, z], [x1, y1, z], [xm, y1, zr]], shade(roof, 0.8));
  g.line([xm, y0, zr], [xm, y1, zr], shade(roof, 0.6), 1);
}

/** Hip roof (pyramid when square). */
export function hip(g: Draw, x: number, y: number, z: number, w: number, d: number, rh: number, roof: string, overhang = 1.5) {
  const x0 = x - overhang;
  const x1 = x + w + overhang;
  const y0 = y - overhang;
  const y1 = y + d + overhang;
  const W = x1 - x0;
  const D = y1 - y0;
  const zr = z + rh;
  let r1: P3;
  let r2: P3;
  if (W >= D) {
    r1 = [x0 + D / 2, (y0 + y1) / 2, zr];
    r2 = [x1 - D / 2, (y0 + y1) / 2, zr];
  } else {
    r1 = [(x0 + x1) / 2, y0 + W / 2, zr];
    r2 = [(x0 + x1) / 2, y1 - W / 2, zr];
  }
  if (W >= D) {
    g.poly([[x0, y0, z], [x1, y0, z], r2, r1], shade(roof, 0.9));
    g.poly([[x0, y0, z], r1, [x0, y1, z]], shade(roof, 1.05));
    g.poly([[x1, y0, z], [x1, y1, z], r2], shade(roof, 0.78));
    g.poly([[x0, y1, z], r1, r2, [x1, y1, z]], roof);
  } else {
    g.poly([[x0, y0, z], [x1, y0, z], r1], shade(roof, 0.9));
    g.poly([[x0, y0, z], r1, r2, [x0, y1, z]], shade(roof, 1.05));
    g.poly([[x1, y0, z], [x1, y1, z], r2, r1], shade(roof, 0.78));
    g.poly([[x0, y1, z], r2, [x1, y1, z]], roof);
  }
}

/** Upright cylinder. */
export function cylinder(g: Draw, cx: number, cy: number, z: number, r: number, h: number, color: string, top?: string) {
  const [sx, sy] = proj([cx, cy, z]);
  const rx = r * Math.SQRT2;
  const ry = rx / 2;
  const tyy = sy - h;
  g.path(
    `M${f(sx - rx)},${f(tyy)} L${f(sx - rx)},${f(sy)} A${f(rx)},${f(ry)} 0 0 0 ${f(sx + rx)},${f(sy)} L${f(sx + rx)},${f(tyy)} Z`,
    g.roundFill(color),
    outline(color),
  );
  g.path(`M${f(sx - rx)},${f(tyy)} A${f(rx)},${f(ry)} 0 1 0 ${f(sx + rx)},${f(tyy)} A${f(rx)},${f(ry)} 0 1 0 ${f(sx - rx)},${f(tyy)} Z`, top ?? shade(color, 1.12), outline(color));
}

export function cone(g: Draw, cx: number, cy: number, z: number, r: number, h: number, color: string) {
  const [sx, sy] = proj([cx, cy, z]);
  const rx = r * Math.SQRT2;
  const ry = rx / 2;
  g.path(`M${f(sx - rx)},${f(sy)} L${f(sx)},${f(sy - h)} L${f(sx + rx)},${f(sy)} A${f(rx)},${f(ry)} 0 0 1 ${f(sx - rx)},${f(sy)} Z`, g.roundFill(color), outline(color));
}

export function dome(g: Draw, cx: number, cy: number, z: number, r: number, color: string) {
  const [sx, sy] = proj([cx, cy, z]);
  const rx = r * Math.SQRT2;
  const ry = rx / 2;
  g.path(`M${f(sx - rx)},${f(sy)} A${f(rx)},${f(r * 1.05)} 0 0 1 ${f(sx + rx)},${f(sy)} A${f(rx)},${f(ry)} 0 0 1 ${f(sx - rx)},${f(sy)} Z`, g.roundFill(color), outline(color));
}

/** Roman column with base and capital. */
export function column(g: Draw, cx: number, cy: number, z: number, h: number, color = C.marble, r = 1.3) {
  box(g, cx - r * 1.3, cy - r * 1.3, z, r * 2.6, r * 2.6, 0.8, shade(color, 0.95));
  cylinder(g, cx, cy, z + 0.8, r, h - 1.8, color);
  box(g, cx - r * 1.4, cy - r * 1.4, z + h - 1, r * 2.8, r * 2.8, 1, shade(color, 0.95));
}

/** Pointed log, for palisades. */
export function stake(g: Draw, cx: number, cy: number, z: number, h: number, r = 1.4, color = C.timber) {
  cylinder(g, cx, cy, z, r, h, color);
  cone(g, cx, cy, z + h, r, 2.6, shade(color, 1.1));
}

export function tree(g: Draw, cx: number, cy: number, size = 1, kind: "round" | "cypress" | "pine" | "olive" = "round") {
  const [sx, sy] = proj([cx, cy, 0]);
  g.ellipse([cx, cy, 0], 5 * size, 2.5 * size, "#000000", { stroke: null, opacity: 0.12 });
  cylinder(g, cx, cy, 0, 0.9 * size, 5 * size, C.timber);
  if (kind === "cypress") {
    g.path(`M${f(sx)},${f(sy - 24 * size)} C${f(sx + 5 * size)},${f(sy - 16 * size)} ${f(sx + 4.5 * size)},${f(sy - 6 * size)} ${f(sx)},${f(sy - 3.5 * size)} C${f(sx - 4.5 * size)},${f(sy - 6 * size)} ${f(sx - 5 * size)},${f(sy - 16 * size)} ${f(sx)},${f(sy - 24 * size)} Z`, C.leafDark);
  } else if (kind === "pine") {
    for (let i = 0; i < 3; i++) {
      const w = (7 - i * 1.8) * size;
      const base = sy - (4 + i * 5) * size;
      g.path(`M${f(sx - w)},${f(base)} L${f(sx)},${f(base - 9 * size)} L${f(sx + w)},${f(base)} Z`, i % 2 ? C.leaf : C.leafDark);
    }
  } else {
    const col = kind === "olive" ? "#8a9a5b" : C.leaf;
    const rr = (kind === "olive" ? 4.5 : 5.5) * size;
    g.parts.push(`<circle cx="${f(sx - rr * 0.5)}" cy="${f(sy - 8 * size)}" r="${f(rr * 0.8)}" fill="${shade(col, 0.85)}" stroke="${outline(col)}" stroke-width="0.6"/>`);
    g.parts.push(`<circle cx="${f(sx + rr * 0.55)}" cy="${f(sy - 8.5 * size)}" r="${f(rr * 0.75)}" fill="${shade(col, 0.8)}" stroke="${outline(col)}" stroke-width="0.6"/>`);
    g.parts.push(`<circle cx="${f(sx)}" cy="${f(sy - 11 * size)}" r="${f(rr)}" fill="${col}" stroke="${outline(col)}" stroke-width="0.6"/>`);
  }
}

/** A pole with a hanging cloth banner (vexillum). */
export function banner(g: Draw, x: number, y: number, z: number, h: number, color = C.red, gold = true) {
  const [sx, sy] = proj([x, y, z]);
  const top = sy - h;
  g.raw(`<line x1="${f(sx)}" y1="${f(sy)}" x2="${f(sx)}" y2="${f(top)}" stroke="${C.dark}" stroke-width="1" stroke-linecap="round"/>`);
  g.raw(`<line x1="${f(sx - 4)}" y1="${f(top + 2)}" x2="${f(sx + 4)}" y2="${f(top + 2)}" stroke="${C.dark}" stroke-width="0.9"/>`);
  g.path(`M${f(sx - 3.5)},${f(top + 2)} L${f(sx + 3.5)},${f(top + 2)} L${f(sx + 3.5)},${f(top + 11)} L${f(sx)},${f(top + 9.5)} L${f(sx - 3.5)},${f(top + 11)} Z`, color);
  if (gold) g.raw(`<circle cx="${f(sx)}" cy="${f(top - 0.5)}" r="1.4" fill="${C.gold}" stroke="${outline(C.gold)}" stroke-width="0.4"/>`);
}

/** Legion eagle standard. */
export function eagle(g: Draw, x: number, y: number, z: number, h: number) {
  const [sx, sy] = proj([x, y, z]);
  const top = sy - h;
  g.raw(`<line x1="${f(sx)}" y1="${f(sy)}" x2="${f(sx)}" y2="${f(top)}" stroke="${shade(C.gold, 0.7)}" stroke-width="1.1"/>`);
  g.path(`M${f(sx - 5)},${f(top - 3)} Q${f(sx - 2)},${f(top + 1)} ${f(sx)},${f(top - 1)} Q${f(sx + 2)},${f(top + 1)} ${f(sx + 5)},${f(top - 3)} Q${f(sx + 3)},${f(top + 2.5)} ${f(sx)},${f(top + 2)} Q${f(sx - 3)},${f(top + 2.5)} ${f(sx - 5)},${f(top - 3)} Z`, C.gold);
  g.raw(`<circle cx="${f(sx)}" cy="${f(top - 2)}" r="1.2" fill="${C.gold}" stroke="${outline(C.gold)}" stroke-width="0.4"/>`);
  g.raw(`<circle cx="${f(sx)}" cy="${f(top + 6)}" r="2" fill="none" stroke="${C.gold}" stroke-width="0.9"/>`);
}

/** Simple pitched tent. */
export function tent(g: Draw, x: number, y: number, w: number, d: number, h: number, color = C.canvas) {
  const xm = x + w / 2;
  g.poly([[x, y, 0], [xm, y, h], [xm, y + d, h], [x, y + d, 0]], shade(color, 1.05));
  g.poly([[xm, y, h], [x + w, y, 0], [x + w, y + d, 0], [xm, y + d, h]], shade(color, 0.78));
  g.poly([[x, y + d, 0], [x + w, y + d, 0], [xm, y + d, h]], color);
  g.poly([[xm - w * 0.15, y + d + 0.05, 0], [xm + w * 0.15, y + d + 0.05, 0], [xm, y + d + 0.05, h * 0.6]], shade(color, 0.45));
  g.line([xm, y, h], [xm, y + d, h], shade(color, 0.5), 0.8);
}

/** Large square command tent with a pyramid roof. */
export function pavilion(g: Draw, x: number, y: number, s: number, wallH: number, roofH: number, color = C.canvas, trim = C.red) {
  box(g, x, y, 0, s, s, wallH, color);
  faceS(g, x, y + s, wallH - 1.6, s, 1.6, trim);
  faceE(g, x + s, y, wallH - 1.6, s, 1.6, trim);
  hip(g, x, y, wallH, s, s, roofH, shade(color, 0.97), 1);
  faceS(g, x + s * 0.38, y + s, 0, s * 0.24, wallH * 0.85, shade(color, 0.45));
}

export function crate(g: Draw, x: number, y: number, z: number, s = 4) {
  box(g, x, y, z, s, s, s, C.plank);
  g.line([x, y + s, z], [x + s, y + s, z + s], shade(C.plank, 0.6), 0.5);
}

export function sack(g: Draw, x: number, y: number, z: number) {
  const [sx, sy] = proj([x, y, z]);
  g.path(`M${f(sx - 3)},${f(sy)} Q${f(sx - 3.8)},${f(sy - 4)} ${f(sx - 1)},${f(sy - 5.5)} L${f(sx + 1)},${f(sy - 5.5)} Q${f(sx + 3.8)},${f(sy - 4)} ${f(sx + 3)},${f(sy)} Z`, "#d8c7a0");
}

export function amphora(g: Draw, x: number, y: number, z: number) {
  const [sx, sy] = proj([x, y, z]);
  g.path(`M${f(sx - 0.8)},${f(sy)} Q${f(sx - 3.2)},${f(sy - 4)} ${f(sx - 1)},${f(sy - 7)} L${f(sx - 0.7)},${f(sy - 8.5)} L${f(sx + 0.7)},${f(sy - 8.5)} L${f(sx + 1)},${f(sy - 7)} Q${f(sx + 3.2)},${f(sy - 4)} ${f(sx + 0.8)},${f(sy)} Z`, C.clay);
}

/** A log lying along x. */
export function logX(g: Draw, x: number, y: number, z: number, len: number, r: number, color = C.timberLight) {
  const a = proj([x, y, z + r]);
  const b = proj([x + len, y, z + r]);
  const rr = r * 1.15;
  g.path(`M${f(a[0])},${f(a[1] - rr)} L${f(b[0])},${f(b[1] - rr)} L${f(b[0])},${f(b[1] + rr)} L${f(a[0])},${f(a[1] + rr)} Z`, color);
  g.ellipse([x + len, y, z + r], rr * 0.75, rr, shade(color, 1.25));
  g.ellipse([x + len, y, z + r], rr * 0.3, rr * 0.4, shade(color, 0.85), { stroke: null });
}

/** A log lying along y. */
export function logY(g: Draw, x: number, y: number, z: number, len: number, r: number, color = C.timberLight) {
  const a = proj([x, y, z + r]);
  const b = proj([x, y + len, z + r]);
  const rr = r * 1.15;
  g.path(`M${f(a[0])},${f(a[1] - rr)} L${f(b[0])},${f(b[1] - rr)} L${f(b[0])},${f(b[1] + rr)} L${f(a[0])},${f(a[1] + rr)} Z`, color);
  g.ellipse([x, y + len, z + r], rr * 0.75, rr, shade(color, 1.25));
  g.ellipse([x, y + len, z + r], rr * 0.3, rr * 0.4, shade(color, 0.85), { stroke: null });
}

/** Crop field with furrows along x. */
export function field(g: Draw, x: number, y: number, w: number, d: number, color: string, rows = 5) {
  patch(g, x, y, w, d, color);
  for (let i = 1; i < rows; i++) {
    const yy = y + (d * i) / rows;
    g.line([x + 0.6, yy, 0.1], [x + w - 0.6, yy, 0.1], shade(color, 0.75), 0.7);
  }
}

/** Vine rows: small green bumps on posts. */
export function vines(g: Draw, x: number, y: number, w: number, d: number, rows = 4) {
  patch(g, x, y, w, d, C.dirt);
  for (let i = 0; i < rows; i++) {
    const yy = y + (d * (i + 0.5)) / rows;
    for (let xx = x + 2; xx < x + w - 1; xx += 3.2) {
      const [sx, sy] = proj([xx, yy, 0]);
      g.raw(`<circle cx="${f(sx)}" cy="${f(sy - 2)}" r="1.6" fill="${C.leaf}" stroke="${C.leafDark}" stroke-width="0.4"/>`);
    }
  }
}

/** Rocky hill. */
export function hill(g: Draw, cx: number, cy: number, r: number, h: number, color = C.stoneGrey, seed = 7) {
  const rand = rng(seed);
  const [sx, sy] = proj([cx, cy, 0]);
  const rx = r * Math.SQRT2;
  const ry = rx / 2;
  const n = 9;
  let d = `M${f(sx - rx)},${f(sy)} `;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const px = sx - rx + 2 * rx * t;
    const bump = Math.sin(Math.PI * t);
    const py = sy - h * Math.pow(bump, 0.8) * (0.85 + rand() * 0.3);
    d += `L${f(px)},${f(py)} `;
  }
  d += `L${f(sx + rx)},${f(sy)} A${f(rx)},${f(ry)} 0 0 1 ${f(sx - rx)},${f(sy)} Z`;
  g.path(d, g.roundFill(color), outline(color));
}

/** Rising smoke puffs from a screen point above a world point. */
export function smoke(g: Draw, x: number, y: number, z: number) {
  const [sx, sy] = proj([x, y, z]);
  [
    [0, -2, 2.4],
    [1.5, -6, 3],
    [-0.5, -11, 3.6],
    [2, -16, 4],
  ].forEach(([dx, dy, r], i) => g.raw(`<circle cx="${f(sx + dx!)}" cy="${f(sy + dy!)}" r="${r}" fill="#cfcac2" opacity="${0.85 - i * 0.17}"/>`));
}

/** A row of small blocks along the top edges of a box (battlements). */
export function crenels(g: Draw, x: number, y: number, z: number, w: number, d: number, color: string, step = 3.4, size = 1.7, h = 1.9) {
  // back edges first, front edges last
  for (let xx = x; xx <= x + w - size + 0.01; xx += step) box(g, xx, y, z, size, size, h, color);
  for (let yy = y + step; yy <= y + d - size + 0.01; yy += step) box(g, x, yy, z, size, size, h, color);
  for (let yy = y + step; yy <= y + d - size + 0.01; yy += step) box(g, x + w - size, yy, z, size, size, h, color);
  for (let xx = x; xx <= x + w - size + 0.01; xx += step) box(g, xx, y + d - size, z, size, size, h, color);
}

/** Striped market awning on four posts. */
export function stall(g: Draw, x: number, y: number, w: number, d: number, stripe: string) {
  const h = 7;
  [[x, y], [x + w, y], [x, y + d], [x + w, y + d]].forEach(([px, py]) => g.line([px!, py!, 0], [px!, py!, h], C.timber, 0.9));
  box(g, x + 0.5, y + 0.5, 0, w - 1, d - 1, 3, C.plank);
  const n = 4;
  for (let i = 0; i < n; i++) {
    const x0 = x + (w * i) / n;
    const x1 = x + (w * (i + 1)) / n;
    const col = i % 2 ? C.white : stripe;
    g.poly([[x0, y, h + 2], [x1, y, h + 2], [x1, y + d + 1, h - 0.5], [x0, y + d + 1, h - 0.5]], col, { stroke: shade(stripe, 0.6) });
  }
  sack(g, x + w * 0.3, y + d * 0.5, 3);
  amphora(g, x + w * 0.7, y + d * 0.6, 3);
}

/** Fence posts along a line. */
export function fence(g: Draw, a: [number, number], b: [number, number], h = 3, step = 3) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(len / step));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    g.line([x, y, 0], [x, y, h], C.timber, 1);
  }
  g.line([a[0], a[1], h * 0.8], [b[0], b[1], h * 0.8], C.timberLight, 0.8);
  g.line([a[0], a[1], h * 0.4], [b[0], b[1], h * 0.4], C.timberLight, 0.8);
}

/** Stone steps in front (south) of a building. */
export function steps(g: Draw, x: number, y: number, w: number, n: number, color = C.marble, stepD = 1.6, stepH = 1) {
  for (let i = 0; i < n; i++) {
    box(g, x, y + i * stepD, 0, w, (n - i) * stepD, (n - i) * stepH, shade(color, 1 - i * 0.015));
  }
}

/** Haystack. */
export function hay(g: Draw, x: number, y: number, s = 1) {
  dome(g, x, y, 0, 3.5 * s, C.thatch);
}

/** Wooden sign board hanging on a post. */
export function sign(g: Draw, x: number, y: number, color = C.plank) {
  g.line([x, y, 0], [x, y, 9], C.timber, 1);
  const [sx, sy] = proj([x, y, 8]);
  g.raw(`<rect x="${f(sx)}" y="${f(sy)}" width="6" height="4" fill="${color}" stroke="${outline(color)}" stroke-width="0.5"/>`);
}
