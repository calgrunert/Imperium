import { z } from "zod";

export const LevelSchema = z.object({
  level: z.number().int().min(1),
  wood: z.number().min(0),
  brick: z.number().min(0),
  iron: z.number().min(0),
  /** Population this level adds (not the running total). */
  pop: z.number().min(0),
  buildSeconds: z.number().min(0),
  /** Damage needed to knock one level off; null = cannot be attacked. */
  hitPoints: z.number().min(0).nullable(),
  /** The building's total points at this level. */
  points: z.number().min(0),
  extras: z.record(z.string(), z.number().nullable()),
});

export const StageSchema = z.object({
  stage: z.number().int().min(1).max(4),
  name: z.string().min(1),
  fromLevel: z.number().int().min(1),
  toLevel: z.number().int().min(1),
});

export const BuildingSchema = z
  .object({
    id: z.string().regex(/^[a-z_]+$/),
    name: z.string(),
    basedOn: z.string(),
    category: z.enum(["military", "economy", "civic", "faith", "defence"]),
    maxLevel: z.number().int().min(1),
    stages: z.array(StageSchema).min(1).max(4),
    levels: z.array(LevelSchema).min(1),
  })
  .superRefine((b, ctx) => {
    if (b.levels.length !== b.maxLevel) {
      ctx.addIssue({ code: "custom", message: `${b.id}: has ${b.levels.length} level rows but max level ${b.maxLevel}` });
    }
    b.levels.forEach((l, i) => {
      if (l.level !== i + 1) ctx.addIssue({ code: "custom", message: `${b.id}: level rows out of order at row ${i + 1}` });
    });
  });

export const BuildingsFileSchema = z.object({
  generatedFrom: z.array(z.string()),
  buildings: z.array(BuildingSchema),
});

export type BuildingLevel = z.infer<typeof LevelSchema>;
export type BuildingStage = z.infer<typeof StageSchema>;
export type Building = z.infer<typeof BuildingSchema>;
export type BuildingsFile = z.infer<typeof BuildingsFileSchema>;
