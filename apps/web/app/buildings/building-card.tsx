"use client";

import { useState } from "react";
import type { BuildingStage } from "@imperium/config";
import { visualStage } from "@imperium/rules";

interface Props {
  name: string;
  basedOn: string;
  maxLevel: number;
  stages: BuildingStage[];
  /** Picture path for each stage, in the same order as stages. */
  images: string[];
}

export function BuildingCard({ name, basedOn, maxLevel, stages, images }: Props) {
  const [level, setLevel] = useState(maxLevel);
  const current = visualStage(level, maxLevel);

  return (
    <article className="rounded-lg border border-parchment-dark bg-white/40 p-4 shadow-sm">
      <header className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h2 className="font-display text-xl tracking-wide">{name}</h2>
        <span className="text-sm text-ink/60">
          {maxLevel} {maxLevel === 1 ? "level" : "levels"} · based on {basedOn}
        </span>
      </header>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stages.map((s, i) => {
          const active = s.stage === current;
          return (
            <button
              key={s.stage}
              type="button"
              onClick={() => setLevel(s.fromLevel)}
              className={`rounded-md border-2 p-1 text-left transition ${
                active ? "border-gold bg-parchment-dark" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {/* Plain img: these are static files in /public/buildings. */}
              <img src={images[i]} alt={`${name}: ${s.name}`} className="w-full" />
              <div className="px-1 pb-1 text-sm">
                <div className="font-semibold">{s.name}</div>
                <div className="text-ink/60">
                  {s.fromLevel === s.toLevel ? `Level ${s.fromLevel}` : `Levels ${s.fromLevel}–${s.toLevel}`}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {maxLevel > 1 && (
        <label className="mt-3 flex items-center gap-3 text-sm">
          <span className="w-16">Level {level}</span>
          <input
            type="range"
            min={1}
            max={maxLevel}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full accent-imperial"
          />
        </label>
      )}
    </article>
  );
}
