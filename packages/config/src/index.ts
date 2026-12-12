import { visualStage } from "@imperium/rules";
import raw from "../generated/buildings.json";
import { BuildingsFileSchema, type Building } from "./schema";

export * from "./schema";
export { CATALOG } from "./catalog";

/** Every building, validated when this module loads. */
export const BUILDINGS: readonly Building[] = BuildingsFileSchema.parse(raw).buildings;

const byId = new Map(BUILDINGS.map((b) => [b.id, b]));

export function getBuilding(id: string): Building {
  const b = byId.get(id);
  if (!b) throw new Error(`Unknown building "${id}"`);
  return b;
}

/** Which picture to show for a building at a level (0 = not built). */
export function buildingStage(id: string, level: number): number {
  return visualStage(level, getBuilding(id).maxLevel);
}
