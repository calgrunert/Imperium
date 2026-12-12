import { describe, expect, it } from "vitest";
import { isFull, settleResources } from "./resources";

const HOUR = 3_600_000;

describe("settleResources", () => {
  it("adds production for the time passed", () => {
    const r = settleResources(
      { amounts: { wood: 100, brick: 0, iron: 50 }, settledAt: 0 },
      { wood: 360, brick: 360, iron: 720 },
      10_000,
      HOUR / 2,
    );
    expect(r.amounts).toEqual({ wood: 280, brick: 180, iron: 410 });
    expect(r.wasted).toEqual({ wood: 0, brick: 0, iron: 0 });
    expect(r.settledAt).toBe(HOUR / 2);
  });

  it("wastes overflow when the warehouse is full", () => {
    const r = settleResources(
      { amounts: { wood: 900, brick: 1000, iron: 0 }, settledAt: 0 },
      { wood: 360, brick: 360, iron: 360 },
      1000,
      HOUR,
    );
    expect(r.amounts).toEqual({ wood: 1000, brick: 1000, iron: 360 });
    expect(r.wasted).toEqual({ wood: 260, brick: 360, iron: 0 });
    expect(isFull(r.amounts.wood, 1000)).toBe(true);
  });

  it("keeps amounts above a shrunken capacity but adds nothing", () => {
    const r = settleResources({ amounts: { wood: 1500, brick: 0, iron: 0 }, settledAt: 0 }, { wood: 100, brick: 0, iron: 0 }, 1000, HOUR);
    expect(r.amounts.wood).toBe(1500);
  });

  it("refuses to go back in time", () => {
    expect(() => settleResources({ amounts: { wood: 0, brick: 0, iron: 0 }, settledAt: 10 }, { wood: 1, brick: 1, iron: 1 }, 1, 5)).toThrow();
  });
});
