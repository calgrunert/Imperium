import type { Metadata } from "next";
import { BUILDINGS } from "@imperium/config";
import { buildingImage } from "@/lib/building-images";
import { BuildingCard } from "./building-card";

export const metadata: Metadata = { title: "Buildings · Imperium" };

export default function BuildingsPage() {
  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl tracking-wider">Buildings</h1>
        <p className="max-w-3xl">
          Every building changes its look four times as it grows, once every quarter of its levels. Buildings with
          fewer than four levels get one picture per level. Move the slider to see which picture a level shows.
          These are placeholder pictures until the real art is added.
        </p>
      </div>
      <div className="grid gap-6">
        {BUILDINGS.map((b) => (
          <BuildingCard
            key={b.id}
            name={b.name}
            basedOn={b.basedOn}
            maxLevel={b.maxLevel}
            stages={b.stages}
            images={b.stages.map((s) => buildingImage(b.id, s.stage))}
          />
        ))}
      </div>
    </section>
  );
}
