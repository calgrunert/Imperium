import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Which picture to show for a building stage.
 *
 * Drop your own picture into apps/web/public/buildings named
 * `<building>-<stage>.png` (or .webp / .jpg), e.g. `wall-2.png`.
 * It is used instead of the placeholder `wall-2.svg` automatically.
 */
const CUSTOM_FORMATS = ["webp", "png", "jpg"] as const;
const dir = join(process.cwd(), "public", "buildings");

export function buildingImage(id: string, stage: number): string {
  for (const ext of CUSTOM_FORMATS) {
    const file = `${id}-${stage}.${ext}`;
    if (existsSync(join(dir, file))) return `/buildings/${file}`;
  }
  return `/buildings/${id}-${stage}.svg`;
}
