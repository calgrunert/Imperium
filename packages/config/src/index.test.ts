import { describe, expect, it } from "vitest";
import { BUILDINGS, buildingStage, getBuilding } from "./index";

describe("generated building config", () => {
  it("has all 16 buildings", () => {
    expect(BUILDINGS).toHaveLength(16);
  });

  it("matches the spreadsheets for known values", () => {
    expect(getBuilding("timberworks").levels[29]!.extras.productionPerHour).toBe(9060);
    expect(getBuilding("farm").levels[29]!.extras.maxPopulation).toBe(26400);
    expect(getBuilding("warehouse").levels[29]!.extras.capacity).toBe(450000);
    expect(getBuilding("praetorium").levels[1]!.buildSeconds).toBe(96);
    expect(getBuilding("temple").levels[0]!.hitPoints).toBe(500);
    expect(getBuilding("shrine").levels[0]!.hitPoints).toBeNull();
  });

  it("gives every building a name for each visual stage", () => {
    for (const b of BUILDINGS) {
      expect(b.stages.length).toBe(Math.min(4, b.maxLevel));
      expect(b.stages.at(-1)!.toLevel).toBe(b.maxLevel);
    }
  });

  it("picks the right stage for a level", () => {
    expect(buildingStage("wall", 1)).toBe(1);
    expect(buildingStage("wall", 6)).toBe(2);
    expect(buildingStage("wall", 20)).toBe(4);
  });
});
