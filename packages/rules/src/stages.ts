/**
 * Building visual stages.
 *
 * Rule (Caleb, 12 Dec 2026): each building has 4 pictures and changes look
 * every 25% of its max level. A 30-level building shows stage 1 at levels 1-7,
 * stage 2 at 8-15, stage 3 at 16-22 and stage 4 at 23-30.
 * Buildings with fewer than 4 levels get one picture per level.
 */

export const MAX_STAGES = 4;

/** How many pictures a building with this max level has. */
export function stageCount(maxLevel: number): number {
  assertLevel(maxLevel, "maxLevel");
  return Math.min(MAX_STAGES, maxLevel);
}

/** The first level of each stage, e.g. [1, 8, 16, 23] for max level 30. */
export function stageStartLevels(maxLevel: number): number[] {
  const count = stageCount(maxLevel);
  if (count < MAX_STAGES) {
    return Array.from({ length: count }, (_, i) => i + 1);
  }
  return Array.from({ length: count }, (_, i) => Math.floor((i * maxLevel) / count) + 1);
}

/**
 * The stage (1-based) to show for a building at `level`.
 * Level 0 (not built yet) returns 0.
 */
export function visualStage(level: number, maxLevel: number): number {
  if (level === 0) return 0;
  assertLevel(level, "level");
  if (level > maxLevel) throw new RangeError(`level ${level} is above max level ${maxLevel}`);
  const starts = stageStartLevels(maxLevel);
  let stage = 1;
  for (let i = 0; i < starts.length; i++) {
    if (level >= starts[i]!) stage = i + 1;
  }
  return stage;
}

/** Level range [from, to] covered by each stage. */
export function stageRanges(maxLevel: number): Array<{ stage: number; from: number; to: number }> {
  const starts = stageStartLevels(maxLevel);
  return starts.map((from, i) => ({
    stage: i + 1,
    from,
    to: i + 1 < starts.length ? starts[i + 1]! - 1 : maxLevel,
  }));
}

function assertLevel(n: number, name: string): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`${name} must be a whole number of at least 1, got ${n}`);
}
