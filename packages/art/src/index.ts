import { BUILDINGS } from "@imperium/config";
import { renderStage } from "./buildings";

export { renderStage, PAINTERS } from "./buildings";

/** File name of the picture for a building stage, e.g. "wall-2.svg". */
export function stageFile(id: string, stage: number): string {
  return `${id}-${stage}.svg`;
}

/** Every picture the game needs: one per building per visual stage. */
export function renderAll(): Array<{ file: string; svg: string }> {
  return BUILDINGS.flatMap((b) =>
    b.stages.map((s) => ({ file: stageFile(b.id, s.stage), svg: renderStage(b.id, s.stage, `${b.name}: ${s.name}`) })),
  );
}
