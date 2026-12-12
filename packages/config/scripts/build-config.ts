/**
 * Reads the design spreadsheets in /design and writes typed JSON to
 * packages/config/generated. Run with `pnpm config:build`.
 *
 * Each building sheet has a header row whose first cell is "Level"; the rows
 * below it are read until the first row whose first cell is not a level number.
 */
import ExcelJS from "exceljs";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stageRanges } from "@imperium/rules";
import { CATALOG, type CatalogEntry } from "../src/catalog";
import { BuildingsFileSchema, type Building, type BuildingLevel } from "../src/schema";

const here = dirname(fileURLToPath(import.meta.url));
const designDir = resolve(here, "../../../design");
const outDir = resolve(here, "../generated");

// Header spellings differ between sheets; first match wins.
const COLUMNS = {
  wood: ["Wood"],
  brick: ["Brick", "Clay"],
  iron: ["Iron"],
  pop: ["Pop", "Pop added"],
  build: ["Build time", "Time"],
  hitPoints: ["Hit points", "HP"],
  points: ["Points at level", "Points"],
} as const;

type Cell = ExcelJS.CellValue;

/** Unwrap formula cells to their cached result. */
function raw(v: Cell): unknown {
  if (v && typeof v === "object" && !(v instanceof Date)) {
    if ("result" in v) return (v as { result: unknown }).result;
    if ("richText" in v) return (v as { richText: { text: string }[] }).richText.map((t) => t.text).join("");
  }
  return v;
}

function num(v: Cell, where: string, allowText = false): number | null {
  const r = raw(v);
  if (r === null || r === undefined || r === "") return null;
  if (typeof r === "number") return r;
  if (allowText && typeof r === "string") return null;
  throw new Error(`${where}: expected a number, found ${JSON.stringify(r)}`);
}

const EXCEL_EPOCH = Date.UTC(1899, 11, 30);

/** Durations are stored as fractions of a day; exceljs may hand them back as Dates. */
function seconds(v: Cell, where: string): number {
  const r = raw(v);
  if (r instanceof Date) return Math.round((r.getTime() - EXCEL_EPOCH) / 1000);
  if (typeof r === "number") return Math.round(r * 86_400);
  throw new Error(`${where}: expected a duration, found ${JSON.stringify(r)}`);
}

function findColumn(headers: Map<string, number>, names: readonly string[], where: string): number {
  for (const n of names) {
    const c = headers.get(n);
    if (c !== undefined) return c;
  }
  throw new Error(`${where}: no column named ${names.join(" or ")}`);
}

async function readBuilding(entry: CatalogEntry, cache: Map<string, ExcelJS.Workbook>): Promise<Building> {
  const { file, sheet, extras = {} } = entry.source;
  let wb = cache.get(file);
  if (!wb) {
    const path = join(designDir, file);
    if (!existsSync(path)) throw new Error(`Missing ${path}. Copy the design spreadsheets into /design first.`);
    wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path);
    cache.set(file, wb);
  }
  const ws = wb.getWorksheet(sheet);
  if (!ws) throw new Error(`${file}: no sheet named "${sheet}"`);
  const where = `${file} › ${sheet}`;

  let headerRow = 0;
  for (let r = 1; r <= Math.min(15, ws.rowCount); r++) {
    if (raw(ws.getRow(r).getCell(1).value) === "Level") {
      headerRow = r;
      break;
    }
  }
  if (!headerRow) throw new Error(`${where}: no header row starting with "Level"`);

  const headers = new Map<string, number>();
  ws.getRow(headerRow).eachCell((cell, col) => {
    const h = raw(cell.value);
    // Keep the first column with a given name (some sheets repeat headers).
    if (typeof h === "string" && !headers.has(h.trim())) headers.set(h.trim(), col);
  });

  const col = {
    wood: findColumn(headers, COLUMNS.wood, where),
    brick: findColumn(headers, COLUMNS.brick, where),
    iron: findColumn(headers, COLUMNS.iron, where),
    pop: findColumn(headers, COLUMNS.pop, where),
    build: findColumn(headers, COLUMNS.build, where),
    hitPoints: findColumn(headers, COLUMNS.hitPoints, where),
    points: findColumn(headers, COLUMNS.points, where),
  };
  const extraCols = Object.entries(extras).map(([key, header]) => [key, findColumn(headers, [header], where)] as const);

  const levels: BuildingLevel[] = [];
  for (let r = headerRow + 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const lvl = raw(row.getCell(1).value);
    if (typeof lvl !== "number" || !Number.isInteger(lvl)) break;
    const at = `${where} row ${r}`;
    levels.push({
      level: lvl,
      wood: num(row.getCell(col.wood).value, at) ?? 0,
      brick: num(row.getCell(col.brick).value, at) ?? 0,
      iron: num(row.getCell(col.iron).value, at) ?? 0,
      pop: num(row.getCell(col.pop).value, at) ?? 0,
      buildSeconds: seconds(row.getCell(col.build).value, at),
      // The Shrine says "Cannot be attacked" here.
      hitPoints: num(row.getCell(col.hitPoints).value, at, true),
      points: num(row.getCell(col.points).value, at) ?? 0,
      extras: Object.fromEntries(extraCols.map(([k, c]) => [k, num(row.getCell(c).value, at, true)])),
    });
  }

  const maxLevel = levels.length;
  const ranges = stageRanges(maxLevel);
  if (ranges.length !== entry.stageNames.length) {
    throw new Error(`${entry.id}: has ${ranges.length} visual stages but ${entry.stageNames.length} stage names`);
  }

  return {
    id: entry.id,
    name: entry.name,
    basedOn: entry.basedOn,
    category: entry.category,
    maxLevel,
    stages: ranges.map((s, i) => ({ stage: s.stage, name: entry.stageNames[i]!, fromLevel: s.from, toLevel: s.to })),
    levels,
  };
}

async function main() {
  const cache = new Map<string, ExcelJS.Workbook>();
  const buildings: Building[] = [];
  for (const entry of CATALOG) buildings.push(await readBuilding(entry, cache));

  const file = BuildingsFileSchema.parse({ generatedFrom: [...cache.keys()].sort(), buildings });
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "buildings.json"), JSON.stringify(file, null, 2) + "\n");
  for (const b of buildings) {
    console.log(`${b.id.padEnd(15)} ${String(b.maxLevel).padStart(2)} levels, stages ${b.stages.map((s) => `${s.fromLevel}-${s.toLevel}`).join(" | ")}`);
  }
  console.log(`Wrote ${buildings.length} buildings to generated/buildings.json`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
