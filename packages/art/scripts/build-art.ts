/** Writes every building picture to apps/web/public/buildings. Run with `pnpm art:build`. */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderAll } from "../src/index";

const out = resolve(dirname(fileURLToPath(import.meta.url)), "../../../apps/web/public/buildings");
mkdirSync(out, { recursive: true });
const all = renderAll();
for (const { file, svg } of all) writeFileSync(join(out, file), svg);
console.log(`Wrote ${all.length} pictures to ${out}`);
