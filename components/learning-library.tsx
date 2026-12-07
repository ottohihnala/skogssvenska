"use client";

import { useMemo, useState } from "react";
import cardsData from "@/data/cards.json";
import categoriesData from "@/data/categories.json";
import vocabularyData from "@/data/vocabulary.json";
import type {
  Category,
  CEFRLevel,
  LearningCard as LearningCardType,
} from "@/types/learning-card";
import { CategoryFilter } from "@/components/category-filter";
import { LearningCard } from "@/components/learning-card";
import { useStudyList } from "@/hooks/use-study-list";

const phraseCards = cardsData as LearningCardType[];
const vocabularyCards: LearningCardType[] = vocabularyData.flatMap((group, groupIndex) =>
  group.words.map(([finnish, swedish, pronunciation], wordIndex) => ({
    id: phraseCards.length + groupIndex * 100 + wordIndex + 1,
    category: group.category as Category,
    level: group.level as CEFRLevel,
    topic: "Sanasto",
    finnish,
    swedish,
    pronunciation,
  })),
);
const cards: LearningCardType[] = [
  ...phraseCards.map((card) => ({ ...card, level: card.level ?? "B1" as CEFRLevel })),
  ...vocabularyCards,
];
const levels: Array<CEFRLevel | "Kaikki tasot"> = ["Kaikki tasot", "A2", "B1", "B2"];

export function LearningLibrary() {
  const [category, setCategory] = useState<Category | "Kaikki">("Kaikki");
  const [level, setLevel] = useState<CEFRLevel | "Kaikki tasot">("Kaikki tasot");
  const [search, setSearch] = useState("");
  const { selectedIds, toggleStudyCard } = useStudyList();
  const filteredCards = useMemo(
    () => {
      const normalizedSearch = search.trim().toLocaleLowerCase("fi");
      return cards.filter((card) => {
        const matchesCategory = category === "Kaikki" || card.category === category;
        const matchesLevel = level === "Kaikki tasot" || card.level === level;
        const matchesSearch =
          normalizedSearch.length === 0 ||
          [card.finnish, card.swedish, card.topic, card.example ?? ""].some((value) =>
            value.toLocaleLowerCase("fi").includes(normalizedSearch),
          );
        return matchesCategory && matchesLevel && matchesSearch;
      });
    },
    [category, level, search],
  );

  const categoryCounts = categoriesData.map((item) => ({
    name: item.name,
    count: cards.filter((card) => card.category === item.name).length,
  }));

  return (
    <section id="kortit" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-9 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-forest-700">
              Sanat suoraan työmailta
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-forest-950 sm:text-4xl">
              Opiskele kortti kerrallaan
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Aloita A2-sanastosta ja etene työelämän B1- ja B2-tason sanoihin.
              Näet käännöksen ja ääntämisohjeen, kun olet ensin pohtinut vastausta.
            </p>
          </div>
          <p className="text-sm font-medium text-slate-500">
            {cards.length} sanaa ja lausetta
          </p>
        </div>

        <div className="mb-8">
          <CategoryFilter selected={category} onChange={setCategory} />
        </div>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" aria-label="Suodata kielitason mukaan">
            {levels.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLevel(option)}
                aria-pressed={level === option}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  level === option
                    ? "bg-[#dce9d9] text-forest-950"
                    : "bg-white text-slate-600 hover:bg-forest-50"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <label className="flex min-h-11 items-center gap-2 rounded-xl border border-forest-200 bg-white px-3 text-slate-400 focus-within:border-forest-500 focus-within:ring-2 focus-within:ring-forest-100">
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
              viewBox="0 0 20 20"
              fill="none"
            >
              <circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="sr-only">Hae sanoja suomeksi tai ruotsiksi</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Hae sanoja..."
              className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 sm:w-56"
            />
          </label>
        </div>

        <p className="mb-4 text-sm text-slate-500" aria-live="polite">
          Näytetään {filteredCards.length} / {cards.length}
          {categoryCounts.map((item) => ` · ${item.count} ${item.name.toLocaleLowerCase("fi")}`)}
          {` · ${selectedIds.length} valittu harjoiteltavaksi`}
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCards.map((card, index) => (
            <LearningCard
              key={card.id}
              card={card}
              index={index}
              isSelectedForStudy={selectedIds.includes(card.id)}
              onToggleStudy={toggleStudyCard}
            />
          ))}
        </div>
        {filteredCards.length === 0 && (
          <p className="rounded-2xl bg-forest-50 px-5 py-8 text-center text-slate-600">
            Hakua vastaavia sanoja ei löytynyt. Kokeile toista hakusanaa tai suodatusta.
          </p>
        )}
      </div>
    </section>
  );
}
