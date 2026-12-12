/**
 * The building list. Names, where each building's numbers live in the design
 * spreadsheets, and the name of each visual stage.
 *
 * Stage names are placeholders for the art brief; Caleb can rename them.
 */

export interface BuildingSource {
  /** Spreadsheet file in /design. */
  file: string;
  /** Sheet inside that file. */
  sheet: string;
  /** Extra columns to copy, as { outputKey: "Header text" }. */
  extras?: Record<string, string>;
}

export interface CatalogEntry {
  id: string;
  name: string;
  /** The Tribal Wars 2 building it is based on (for reference only). */
  basedOn: string;
  category: "military" | "economy" | "civic" | "faith" | "defence";
  /** One name per visual stage, from smallest to largest. */
  stageNames: string[];
  source: BuildingSource;
}

const SCORE = "building_scoresheet.xlsx";

export const CATALOG: CatalogEntry[] = [
  {
    id: "praetorium",
    name: "Praetorium",
    basedOn: "Headquarters",
    category: "civic",
    stageNames: ["Command tent", "Timber headquarters", "Stone praetorium", "Marble praetorium"],
    source: { file: SCORE, sheet: "Praetorium" },
  },
  {
    id: "campus_martius",
    name: "Campus Martius",
    basedOn: "Rally Point",
    category: "military",
    stageNames: ["Muster field", "Drill ground", "Parade ground", "Field of Mars"],
    source: { file: SCORE, sheet: "Campus Martius" },
  },
  {
    id: "castra",
    name: "Castra",
    basedOn: "Barracks",
    category: "military",
    stageNames: ["Tent camp", "Timber barracks", "Stone barracks", "Legionary fortress"],
    source: { file: SCORE, sheet: "Castra" },
  },
  {
    id: "bibliotheca",
    name: "Bibliotheca",
    basedOn: "(new building)",
    category: "civic",
    stageNames: ["Bibliotheca", "Collegium"],
    source: { file: "warehouse_bibliotheca.xlsx", sheet: "Bibliotheca" },
  },
  {
    id: "infirmary",
    name: "Infirmary",
    basedOn: "Hospital",
    category: "military",
    stageNames: ["Field tent", "Medical hut", "Valetudinarium", "Great valetudinarium"],
    source: { file: "infirmary.xlsx", sheet: "Levels", extras: { beds: "Beds" } },
  },
  {
    id: "wall",
    name: "Vallum",
    basedOn: "Wall",
    category: "defence",
    stageNames: ["Palisade", "Timber wall", "Stone wall", "Siege wall"],
    source: { file: "wall.xlsx", sheet: "Levels", extras: { defenseBonus: "Defense bonus" } },
  },
  {
    id: "forum",
    name: "Forum",
    basedOn: "Market",
    category: "economy",
    stageNames: ["Market stalls", "Market square", "Colonnaded forum", "Grand forum"],
    source: { file: "forum.xlsx", sheet: "Levels", extras: { merchants: "Mercatores" } },
  },
  {
    id: "speculatorium",
    name: "Speculatorium",
    basedOn: "Tavern",
    category: "military",
    stageNames: ["Roadside taberna", "Taberna", "Inn of whispers", "Spymaster's house"],
    source: { file: "speculatorium.xlsx", sheet: "Levels", extras: { spies: "Spies unlocked (max)" } },
  },
  {
    id: "curia",
    name: "Curia",
    basedOn: "Academy",
    category: "civic",
    stageNames: ["Curia"],
    source: { file: SCORE, sheet: "Curia" },
  },
  {
    id: "timberworks",
    name: "Timberworks",
    basedOn: "Timber Camp",
    category: "economy",
    stageNames: ["Woodcutters' clearing", "Logging camp", "Sawmill", "Great timberyard"],
    source: { file: SCORE, sheet: "Timberworks", extras: { productionPerHour: "Production per hour" } },
  },
  {
    id: "brickworks",
    name: "Brickworks",
    basedOn: "Clay Pit",
    category: "economy",
    stageNames: ["Clay pit", "Brick kilns", "Brickyard", "Great brickworks"],
    source: { file: SCORE, sheet: "Brickworks", extras: { productionPerHour: "Production per hour" } },
  },
  {
    id: "mineworks",
    name: "Mineworks",
    basedOn: "Iron Mine",
    category: "economy",
    stageNames: ["Mine shaft", "Timbered mine", "Ore works", "Great mines"],
    source: { file: SCORE, sheet: "Mineworks", extras: { productionPerHour: "Production per hour" } },
  },
  {
    id: "farm",
    name: "Farm",
    basedOn: "Farm",
    category: "economy",
    stageNames: ["Smallholding", "Farmstead", "Villa rustica", "Great estate"],
    source: { file: SCORE, sheet: "Farm", extras: { maxPopulation: "Max population" } },
  },
  {
    id: "warehouse",
    name: "Warehouse",
    basedOn: "Warehouse",
    category: "economy",
    stageNames: ["Storage shed", "Granary", "Stone horreum", "Great horreum"],
    source: { file: "warehouse_bibliotheca.xlsx", sheet: "Warehouse", extras: { capacity: "Capacity per resource" } },
  },
  {
    id: "shrine",
    name: "Shrine",
    basedOn: "Chapel",
    category: "faith",
    stageNames: ["Shrine"],
    source: { file: "shrine_temple.xlsx", sheet: "Shrine", extras: { faith: "Faith" } },
  },
  {
    id: "temple",
    name: "Temple",
    basedOn: "Church",
    category: "faith",
    stageNames: ["Small temple", "Temple", "Great temple"],
    source: { file: "shrine_temple.xlsx", sheet: "Temple", extras: { faith: "Faith" } },
  },
];
