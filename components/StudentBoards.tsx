"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageProvider";

const exampleAsset = (id: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/examples/${id}.jpg`;

/** A short sideways strip. Click a board to open it larger. No student names. */
export default function StudentBoards() {
  const { t } = useLanguage();
  const boards = t.involve.examples;
  const [openId, setOpenId] = useState<string | null>(null);
  const open = boards.find((board) => board.id === openId) ?? null;

  useEffect(() => {
    if (!openId) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenId(null);
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  return (
    <div className="year-roll">
      <p className="year-roll-label">{t.involve.examplesTitle}</p>
      <ul className="year-roll-strip">
        {boards.map((board) => {
          const on = openId === board.id;
          return (
            <li key={board.id}>
              <button
                type="button"
                className={`year-roll-card${on ? " is-open" : ""}`}
                aria-expanded={on}
                aria-label={t.involve.examplesOpen}
                onClick={() => setOpenId(on ? null : board.id)}
              >
                <img src={exampleAsset(board.id)} alt="" />
              </button>
            </li>
          );
        })}
      </ul>
      {open ? (
        <div
          className="year-roll-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t.involve.examplesOpen}
        >
          <button
            type="button"
            className="year-roll-lightbox-scrim"
            aria-label={t.involve.examplesClose}
            onClick={() => setOpenId(null)}
          />
          <div className="year-roll-lightbox-stage">
            <img src={exampleAsset(open.id)} alt="" />
            <button
              type="button"
              className="year-roll-lightbox-close"
              onClick={() => setOpenId(null)}
            >
              {t.involve.examplesClose}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
