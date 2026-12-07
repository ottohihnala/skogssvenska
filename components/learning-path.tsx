"use client";

import { useMemo, useState } from "react";
import pathsData from "@/data/learning-paths.json";
import { learningCards } from "@/data/learning-cards";
import type { CEFRLevel } from "@/types/learning-card";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { useStudyList } from "@/hooks/use-study-list";

type PathModule = {
  id: string;
  title: string;
  situation: string;
  goal: string;
  level: CEFRLevel;
  words: string[];
  phraseIds: number[];
};

type LearningPath = {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  modules: PathModule[];
};

const paths = pathsData as LearningPath[];
const categories = ["Kaikki", "Yleiskieli", "Metsätalous", "Maatalous", "Vakuutussanasto"] as const;

export function LearningPath() {
  const { progress, selectPath, completeModule } = useLearningProgress();
  const { addStudyCards } = useStudyList();
  const [selectedCategory, setSelectedCategory] = useState<(typeof categories)[number]>("Kaikki");
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);

  const selectedPath = paths.find((path) => path.id === progress.pathId);
  const completedModuleIds = selectedPath
    ? progress.completedModules[selectedPath.id] ?? []
    : [];
  const progressPercent = selectedPath
    ? Math.round((completedModuleIds.length / selectedPath.modules.length) * 100)
    : 0;
  const nextModule = selectedPath?.modules.find(
    (module) => !completedModuleIds.includes(module.id),
  );
  const availablePaths = paths.filter((path) =>
    selectedCategory === "Kaikki" ||
    path.modules.some((module) =>
      module.words.some((word) =>
        learningCards.some((card) => card.finnish === word && card.category === selectedCategory),
      ) ||
      module.phraseIds.some((id) =>
        learningCards.some((card) => card.id === id && card.category === selectedCategory),
      ),
    ),
  );

  const cardsByModule = useMemo(() => {
    if (!selectedPath) return new Map<string, typeof learningCards>();

    return new Map(
      selectedPath.modules.map((module) => [
        module.id,
        learningCards.filter(
          (card) => module.words.includes(card.finnish) || module.phraseIds.includes(card.id),
        ),
      ]),
    );
  }, [selectedPath]);

  function practiceModule(module: PathModule) {
    const moduleCards = cardsByModule.get(module.id) ?? [];
    addStudyCards(moduleCards.map((card) => card.id));
    setExpandedModuleId(module.id);
    window.dispatchEvent(
      new CustomEvent("skogssvenska-practice-cards", {
        detail: {
          cardIds: moduleCards.map((card) => card.id),
          moduleId: module.id,
          pathId: selectedPath?.id,
        },
      }),
    );
  }

  return (
    <section id="oppimispolku" className="scroll-mt-24 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-9 max-w-3xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-forest-700">
            Sanakokoelmasta kohti oikeita tilanteita
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-forest-950 sm:text-4xl">
            Valitse, mihin haluat päästä
          </h2>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Etene työtilanne kerrallaan. Opiskele tilanteen sanat ja läpäise lyhyt testi
            avataksesi seuraavan vaiheen.
          </p>
        </div>

        {!selectedPath ? (
          <>
            <div className="mb-7 flex flex-wrap gap-2" aria-label="Rajaa oppimispolkuja">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={selectedCategory === category}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    selectedCategory === category
                      ? "bg-forest-900 text-white"
                      : "border border-forest-200 bg-white text-forest-800 hover:bg-forest-50"
                  }`}
                >
                  {category === "Kaikki" ? "Kaikki polut" : category}
                </button>
              ))}
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {availablePaths.map((path) => (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => selectPath(path.id)}
                  className="group rounded-3xl border border-forest-100 bg-forest-50/50 p-6 text-left transition hover:-translate-y-1 hover:border-forest-300 hover:bg-forest-50 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
                >
                  <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-display text-lg font-semibold text-forest-800 shadow-sm">
                    {path.icon === "tree" ? "M" : path.icon === "sprout" ? "V" : "T"}
                  </span>
                  <span className="block font-display text-2xl font-semibold text-forest-950">
                    {path.title}
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-slate-600">
                    {path.subtitle}
                  </span>
                  <span className="mt-5 block text-sm font-semibold text-forest-800">
                    {path.modules.length} tilannetta · A2–B2
                  </span>
                </button>
              ))}
              {availablePaths.length === 0 && (
                <p className="rounded-2xl bg-forest-50 px-5 py-8 text-slate-600 md:col-span-3">
                  Tällä suodatuksella ei löytynyt oppimispolkua. Valitse toinen aihe.
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="h-fit rounded-3xl bg-forest-950 p-6 text-white sm:p-8">
              <button
                type="button"
                onClick={() => selectPath(null)}
                className="mb-7 text-sm font-semibold text-forest-200 transition hover:text-white"
              >
                ← Vaihda oppimispolkua
              </button>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-300">
                Sinun tavoitteesi
              </p>
              <h3 className="mt-2 font-display text-3xl font-semibold">{selectedPath.title}</h3>
              <p className="mt-3 text-sm leading-6 text-forest-100">
                {selectedPath.subtitle}
              </p>
              <div className="mt-8">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>Eteneminen</span>
                  <span className="font-semibold">{progressPercent} %</span>
                </div>
                <div
                  className="h-2.5 overflow-hidden rounded-full bg-white/15"
                  role="progressbar"
                  aria-label="Oppimispolun eteneminen"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPercent}
                >
                  <div
                    className="h-full rounded-full bg-forest-300 transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-forest-200">
                  {completedModuleIds.length} / {selectedPath.modules.length} tilannetta suoritettu
                </p>
              </div>
              {nextModule && (
                <a
                  href={`#tilanne-${nextModule.id}`}
                  onClick={() => setExpandedModuleId(nextModule.id)}
                  className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-5 text-sm font-semibold text-forest-950 transition hover:bg-forest-50"
                >
                  Seuraava: {nextModule.title}
                </a>
              )}
              {!nextModule && (
                <p className="mt-6 rounded-xl bg-white/10 p-4 text-sm font-semibold">
                  Hienoa — koko oppimispolku on suoritettu!
                </p>
              )}
            </div>

            <ol className="space-y-3">
              {selectedPath.modules.map((module, index) => {
                const isComplete = completedModuleIds.includes(module.id);
                const previousModule = selectedPath.modules[index - 1];
                const isLocked =
                  index > 0 &&
                  previousModule !== undefined &&
                  !completedModuleIds.includes(previousModule.id);
                const isExpanded =
                  expandedModuleId === module.id ||
                  (expandedModuleId === null && module.id === nextModule?.id);
                const moduleCards = cardsByModule.get(module.id) ?? [];

                return (
                  <li
                    key={module.id}
                    id={`tilanne-${module.id}`}
                    className={`scroll-mt-24 rounded-2xl border p-5 transition sm:p-6 ${
                      isComplete
                        ? "border-forest-200 bg-forest-50"
                        : isLocked
                          ? "border-slate-100 bg-slate-50"
                          : "border-forest-200 bg-white shadow-sm"
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() =>
                        setExpandedModuleId(isExpanded ? "" : module.id)
                      }
                      className="flex w-full items-start gap-4 text-left disabled:cursor-not-allowed"
                      aria-expanded={isExpanded}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          isComplete
                            ? "bg-forest-700 text-white"
                            : isLocked
                              ? "bg-slate-200 text-slate-500"
                              : "bg-forest-100 text-forest-900"
                        }`}
                      >
                        {isComplete ? "✓" : isLocked ? "–" : index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-forest-950">{module.title}</span>
                          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-forest-700">
                            {module.level}
                          </span>
                        </span>
                        <span className="mt-1 block text-sm leading-6 text-slate-600">
                          {module.situation}
                        </span>
                      </span>
                      <span aria-hidden="true" className="pt-1 text-slate-400">
                        {isExpanded ? "−" : "+"}
                      </span>
                    </button>

                    {isExpanded && !isLocked && (
                      <div className="ml-0 mt-5 border-t border-forest-100 pt-5 sm:ml-[52px]">
                        <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                          Tavoite
                        </p>
                        <p className="mt-1 text-sm leading-6 text-slate-700">{module.goal}</p>
                        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-forest-700">
                          Tämän tilanteen sanat
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {moduleCards.map((card) => (
                            <span
                              key={card.id}
                              className="rounded-full border border-forest-100 bg-white px-3 py-1.5 text-xs text-slate-700"
                            >
                              {card.finnish}
                            </span>
                          ))}
                        </div>
                        {moduleCards.length === 0 ? (
                          <p className="mt-4 text-sm text-rose-700">
                            Tähän tilanteeseen ei löytynyt sanoja. Tarkista polun sanasto.
                          </p>
                        ) : (
                          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                            <button
                              type="button"
                              onClick={() => practiceModule(module)}
                              className="min-h-12 rounded-xl bg-forest-900 px-5 text-sm font-semibold text-white transition hover:bg-forest-700"
                            >
                              Harjoittele nämä sanat testissä
                            </button>
                            {isComplete && (
                              <button
                                type="button"
                                onClick={() => {
                                  const moduleIds = moduleCards.map((card) => card.id);
                                  addStudyCards(moduleIds);
                                  window.dispatchEvent(
                                    new CustomEvent("skogssvenska-practice-cards", {
                                      detail: {
                                        cardIds: moduleIds,
                                        moduleId: module.id,
                                        pathId: selectedPath.id,
                                      },
                                    }),
                                  );
                                }}
                                className="min-h-12 rounded-xl border border-forest-200 px-5 text-sm font-semibold text-forest-800 transition hover:bg-forest-50"
                              >
                                Harjoittele uudelleen
                              </button>
                            )}
                          </div>
                        )}
                        {isComplete && (
                          <p className="mt-4 text-sm font-semibold text-forest-800">
                            Tilanne suoritettu — seuraava vaihe on avattu.
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
