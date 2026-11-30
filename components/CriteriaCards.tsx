"use client";

import { useLanguage } from "./LanguageProvider";

/**
 * Source vectors from the design export, locked in under public/criteria/v2/.
 * Order matches the posters: SOD+A, microworlds, distributed, creative engineering, story driven.
 */
const CRITERIA_SVGS = [
  { id: "soda", src: "/criteria/v2/soda.svg", label: "SOD+A Achievement" },
  { id: "microworlds", src: "/criteria/v2/microworlds.svg", label: "Creating Microworlds" },
  { id: "distributed", src: "/criteria/v2/distributed.svg", label: "Distributed Design" },
  {
    id: "creative-engineering",
    src: "/criteria/v2/creative-engineering.svg",
    label: "Creative Engineering",
  },
  { id: "story-driven", src: "/criteria/v2/story-driven.svg", label: "Story Driven" },
] as const;

/**
 * Five criteria posters. These are the design SVGs, not a redraw.
 * English art for now; FR/ES exports can drop into the same folder later.
 */
export default function CriteriaCards() {
  // Keep the language hook so this stays under the locale tree with the rest of the fold.
  useLanguage();

  return (
    <div className="criteria-grid">
      {CRITERIA_SVGS.map((card) => (
        <article key={card.id} className="criteria-card">
          {/* eslint-disable-next-line @next/next/no-img-element -- local SVG posters */}
          <img className="criteria-svg" src={card.src} alt={card.label} />
        </article>
      ))}
    </div>
  );
}
