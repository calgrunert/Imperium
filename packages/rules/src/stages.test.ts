import { describe, expect, it } from "vitest";
import { stageCount, stageRanges, stageStartLevels, visualStage } from "./stages";

describe("visual stages", () => {
  it("splits a 30-level building into quarters (Caleb's example)", () => {
    expect(stageRanges(30)).toEqual([
      { stage: 1, from: 1, to: 7 },
      { stage: 2, from: 8, to: 15 },
      { stage: 3, from: 16, to: 22 },
      { stage: 4, from: 23, to: 30 },
    ]);
  });

  it("handles every max level used by the buildings", () => {
    expect(stageStartLevels(25)).toEqual([1, 7, 13, 19]);
    expect(stageStartLevels(20)).toEqual([1, 6, 11, 16]);
    expect(stageStartLevels(15)).toEqual([1, 4, 8, 12]);
    expect(stageStartLevels(10)).toEqual([1, 3, 6, 8]);
    expect(stageStartLevels(5)).toEqual([1, 2, 3, 4]);
  });

  it("gives small buildings one picture per level", () => {
    expect(stageCount(3)).toBe(3);
    expect(stageCount(2)).toBe(2);
    expect(stageCount(1)).toBe(1);
    expect(visualStage(3, 3)).toBe(3);
  });

  it("maps levels to stages", () => {
    expect(visualStage(0, 30)).toBe(0);
    expect(visualStage(1, 30)).toBe(1);
    expect(visualStage(7, 30)).toBe(1);
    expect(visualStage(8, 30)).toBe(2);
    expect(visualStage(22, 30)).toBe(3);
    expect(visualStage(23, 30)).toBe(4);
    expect(visualStage(30, 30)).toBe(4);
    expect(visualStage(5, 5)).toBe(4);
  });

  it("rejects bad levels", () => {
    expect(() => visualStage(31, 30)).toThrow();
    expect(() => visualStage(-1, 30)).toThrow();
    expect(() => stageCount(0)).toThrow();
  });
});
