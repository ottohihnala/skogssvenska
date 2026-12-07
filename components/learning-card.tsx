"use client";

import { useState } from "react";
import type { LearningCard as LearningCardType } from "@/types/learning-card";

type LearningCardProps = {
  card: LearningCardType;
  index: number;
  isSelectedForStudy: boolean;
  onToggleStudy: (id: number) => void;
};

function SoundIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 5a10 10 0 0 1 0 14" />
    </svg>
  );
}

export function LearningCard({
  card,
  index,
  isSelectedForStudy,
  onToggleStudy,
}: LearningCardProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <article
      className="group flex h-full flex-col rounded-3xl border border-forest-100 bg-white p-6 shadow-[0_8px_30px_-20px_rgba(27,66,46,0.28)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(27,66,46,0.3)] sm:p-7"
      style={{ animationDelay: `${Math.min(index, 9) * 55}ms` }}
    >
      <div className="mb-6 flex items-center justify-between">
        <span className="rounded-full bg-forest-50 px-3 py-1.5 text-xs font-semibold tracking-wide text-forest-800">
          {card.topic} · {card.level ?? "B1"}
        </span>
        <span className="text-xs font-medium text-slate-400">
          {String(card.id).padStart(2, "0")}
        </span>
      </div>

      <div className="mb-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
          Suomeksi
        </p>
        <p className="text-lg font-semibold leading-relaxed text-slate-800">
          {card.finnish}
        </p>
      </div>

      <div
        className={`rounded-2xl p-4 transition-colors ${
          isRevealed ? "bg-forest-50" : "bg-slate-50"
        }`}
      >
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-forest-700">
          Ruotsiksi
        </p>
        {isRevealed ? (
          <>
            <p className="text-lg font-semibold leading-relaxed text-forest-950">
              {card.swedish}
            </p>
            <div className="mt-4 border-t border-forest-100 pt-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-forest-700">
                <SoundIcon className="h-4 w-4" />
                Ääntäminen
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                {card.pronunciation}
              </p>
            </div>
            {card.example && (
              <div className="mt-3 rounded-xl bg-white/80 p-3">
                <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Esimerkkilause
                </p>
                <p className="text-sm italic leading-relaxed text-slate-700">
                  {card.example}
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm leading-relaxed text-slate-500">
            Ruotsinkielinen käännös ja esimerkki odottavat.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onToggleStudy(card.id)}
        aria-pressed={isSelectedForStudy}
        aria-label={
          isSelectedForStudy
            ? `Poista harjoituslistalta: ${card.finnish}`
            : `Lisää harjoituslistalle: ${card.finnish}`
        }
        className={`mb-1 flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700 ${
          isSelectedForStudy
            ? "bg-forest-100 text-forest-900 hover:bg-forest-200"
            : "text-forest-700 hover:bg-forest-50"
        }`}
      >
        <span aria-hidden="true">{isSelectedForStudy ? "✓" : "+"}</span>
        {isSelectedForStudy ? "Omassa harjoituslistassa" : "Lisää harjoituslistalle"}
      </button>
      <button
        type="button"
        onClick={() => setIsRevealed((revealed) => !revealed)}
        aria-expanded={isRevealed}
        className="mt-auto flex min-h-12 items-center justify-center gap-2 pt-5 text-sm font-semibold text-forest-800 transition hover:text-forest-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest-700"
      >
        {isRevealed ? "Piilota vastaus" : "Näytä ruotsiksi"}
        <svg
          aria-hidden="true"
          className={`h-4 w-4 transition-transform ${isRevealed ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="m5 7.5 5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </article>
  );
}
