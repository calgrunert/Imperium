import { describe, expect, it } from "vitest";
import { BUILDINGS } from "@imperium/config";
import { PAINTERS, renderAll } from "./index";

describe("building art", () => {
  it("has a picture for every stage of every building", () => {
    for (const b of BUILDINGS) expect(PAINTERS[b.id]?.length, b.id).toBe(b.stages.length);
  });

  it("renders valid-looking SVG", () => {
    const all = renderAll();
    expect(all.length).toBe(BUILDINGS.reduce((n, b) => n + b.stages.length, 0));
    for (const { svg } of all) {
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg).not.toContain("NaN");
      expect(svg).not.toContain("undefined");
    }
  });
});
