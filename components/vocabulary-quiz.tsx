"use client";

import { useCallback, useEffect, useState } from "react";
import categoriesData from "@/data/categories.json";
import { learningCards as cards } from "@/data/learning-cards";
import type { Category, CEFRLevel } from "@/types/learning-card";
import { useStudyList } from "@/hooks/use-study-list";
import { useLearningProgress } from "@/hooks/use-learning-progress";
const QUESTIONS_PER_ROUND = 10;

type QuizQuestion = (typeof cards)[number] & { options: string[] };

function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function createRound(pool: typeof cards): QuizQuestion[] {
  return shuffled(pool)
    .slice(0, Math.min(QUESTIONS_PER_ROUND, pool.length))
    .map((card) => {
      const wrongAnswers = shuffled(
        [...new Set(
          cards
            .filter((option) => option.id !== card.id && option.swedish !== card.swedish)
            .map((option) => option.swedish),
        )],
      )
        .slice(0, 3);

      return {
        ...card,
        options: shuffled([card.swedish, ...wrongAnswers]),
      };
    });
}

export function VocabularyQuiz() {
  const [category, setCategory] = useState<Category | "Kaikki" | "Omat harjoiteltavat">("Kaikki");
  const [level, setLevel] = useState<CEFRLevel | "Kaikki tasot">("Kaikki tasot");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [moduleId, setModuleId] = useState<string | null>(null);
  const [modulePathId, setModulePathId] = useState<string | null>(null);
  const [modulePassed, setModulePassed] = useState(false);
  const { selectedIds } = useStudyList();
  const { completeModule } = useLearningProgress();

  const startQuiz = useCallback(
    (cardIds?: number[], selectedModuleId?: string, selectedPathId?: string) => {
      const pool = cards.filter(
        (card) =>
          (cardIds
            ? cardIds.includes(card.id)
            : category === "Kaikki" ||
              (category === "Omat harjoiteltavat"
                ? selectedIds.includes(card.id)
                : card.category === category)) &&
          (cardIds || level === "Kaikki tasot" || card.level === level),
      );
      setQuestions(createRound(pool));
      setQuestionIndex(0);
      setSelectedAnswer(null);
      setScore(0);
      setIsFinished(false);
      setModuleId(selectedModuleId ?? null);
      setModulePathId(selectedPathId ?? null);
      setModulePassed(false);
      if (cardIds) setCategory("Omat harjoiteltavat");
    },
    [category, level, selectedIds],
  );

  useEffect(() => {
    function handlePracticeRequest(event: Event) {
      const detail = (event as CustomEvent<{
        cardIds: number[];
        moduleId: string;
        pathId: string;
      }>).detail;
      if (!detail || !Array.isArray(detail.cardIds)) return;
      startQuiz(detail.cardIds, detail.moduleId, detail.pathId);
      document.getElementById("testi")?.scrollIntoView({ behavior: "smooth" });
    }

    window.addEventListener("skogssvenska-practice-cards", handlePracticeRequest);
    return () =>
      window.removeEventListener("skogssvenska-practice-cards", handlePracticeRequest);
  }, [startQuiz]);

  function showNextQuestion() {
    if (questionIndex === questions.length - 1) {
      const passed =
        moduleId !== null && modulePathId !== null && score / questions.length >= 0.7;
      if (passed && moduleId && modulePathId) {
        completeModule(modulePathId, moduleId);
      }
      setModulePassed(passed);
      setIsFinished(true);
      return;
    }

    setQuestionIndex((currentIndex) => currentIndex + 1);
    setSelectedAnswer(null);
  }

  function selectAnswer(answer: string) {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(answer);
    if (answer === questions[questionIndex].swedish) {
      setScore((currentScore) => currentScore + 1);
    }
  }

  const currentQuestion = questions[questionIndex];

  return (
    <section id="testi" className="scroll-mt-24 bg-forest-50/70 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div className="mb-8 text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-forest-700">
            Kokeile osaamistasi
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-forest-950 sm:text-4xl">
            Sanastesti
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-slate-600">
            Valitse suomenkielistä sanaa tai lausetta vastaava ruotsinkielinen vaihtoehto.
            Kierroksella on enintään 10 satunnaista kysymystä.
          </p>
        </div>

        <div className="rounded-3xl border border-forest-100 bg-white p-5 shadow-[0_12px_40px_-24px_rgba(27,66,46,0.3)] sm:p-8">
          {questions.length === 0 ? (
            <div className="py-4 text-center">
              <p className="mb-6 text-slate-600">
                Lisää ensin korteista sanat harjoituslistalle tai valitse aihe ja taso.
                Harjoituslistan sanat säilyvät tässä selaimessa.
              </p>
              <div className="mb-5 grid gap-3 text-left sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700">
                  Aihe
                  <select
                    value={category}
                    onChange={(event) =>
                      setCategory(
                        event.target.value as Category | "Kaikki" | "Omat harjoiteltavat",
                      )
                    }
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-forest-200 bg-white px-3 font-normal"
                  >
                    <option value="Kaikki">Kaikki aiheet</option>
                    <option value="Omat harjoiteltavat" disabled={selectedIds.length === 0}>
                      Omat harjoiteltavat ({selectedIds.length})
                    </option>
                    {categoriesData.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Taso
                  <select
                    value={level}
                    onChange={(event) =>
                      setLevel(event.target.value as CEFRLevel | "Kaikki tasot")
                    }
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-forest-200 bg-white px-3 font-normal"
                  >
                    <option value="Kaikki tasot">Kaikki tasot</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                  </select>
                </label>
              </div>
              {category === "Omat harjoiteltavat" && selectedIds.length === 0 && (
                <p className="mb-4 text-sm text-amber-800" role="status">
                  Harjoituslistasi on tyhjä. Lisää sanoja oppimiskorteista ensin.
                </p>
              )}
              <button
                type="button"
                onClick={() => startQuiz()}
                disabled={category === "Omat harjoiteltavat" && selectedIds.length === 0}
                className="min-h-12 rounded-2xl bg-forest-900 px-7 font-semibold text-white transition hover:bg-forest-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Aloita sanastesti
              </button>
              {category === "Omat harjoiteltavat" && selectedIds.length > 0 && (
                <p className="mt-3 text-sm text-slate-500">
                  Testissä kysytään harjoituslistasi sanoja (enintään 10 kysymystä).
                </p>
              )}
            </div>
          ) : isFinished ? (
            <div className="py-4 text-center" aria-live="polite">
              <p className="text-sm font-semibold text-forest-700">Testi valmis!</p>
              <p className="mt-2 font-display text-5xl font-semibold text-forest-950">
                {score} / {questions.length}
              </p>
              <p className="mt-3 text-slate-600">
                {modulePassed
                  ? "Hienoa — läpäisit tilanteen testin ja avasit seuraavan vaiheen!"
                  : moduleId
                    ? "Tarvitset vähintään 70 % oikeita vastauksia avataksesi seuraavan vaiheen. Harjoittele ja yritä uudelleen."
                    : score === questions.length
                  ? "Hienoa, kaikki oikein!"
                  : "Hyvä harjoitus — voit kokeilla uudella kierroksella."}
              </p>
              <button
                type="button"
                onClick={() =>
                  startQuiz(
                    moduleId ? questions.map((question) => question.id) : undefined,
                    moduleId ?? undefined,
                    modulePathId ?? undefined,
                  )
                }
                className="mt-6 min-h-12 rounded-2xl bg-forest-900 px-7 font-semibold text-white transition hover:bg-forest-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
              >
                Pelaa uudelleen
              </button>
            </div>
          ) : currentQuestion ? (
            <>
              <div className="mb-6 flex items-center justify-between gap-4">
                <span className="text-sm font-semibold text-forest-800">
                  Kysymys {questionIndex + 1} / {questions.length}
                </span>
                <span className="text-sm text-slate-500">Pisteet: {score}</span>
              </div>
              <div
                className="mb-6 h-2 overflow-hidden rounded-full bg-forest-100"
                role="progressbar"
                aria-label="Testin eteneminen"
                aria-valuemin={0}
                aria-valuemax={questions.length}
                aria-valuenow={questionIndex + (selectedAnswer ? 1 : 0)}
              >
                <div
                  className="h-full rounded-full bg-forest-600 transition-all"
                  style={{
                    width: `${((questionIndex + (selectedAnswer ? 1 : 0)) / questions.length) * 100}%`,
                  }}
                />
              </div>

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                {currentQuestion.topic}
              </p>
              <h3 className="mb-6 text-xl font-semibold leading-relaxed text-forest-950 sm:text-2xl">
                {currentQuestion.finnish}
              </h3>

              <div className="grid gap-3">
                {currentQuestion.options.map((option) => {
                  const isCorrect = option === currentQuestion.swedish;
                  const isSelected = option === selectedAnswer;
                  let optionStyle =
                    "border-forest-200 bg-white text-slate-700 hover:border-forest-400 hover:bg-forest-50";

                  if (selectedAnswer && isCorrect) {
                    optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-900";
                  } else if (isSelected) {
                    optionStyle = "border-rose-400 bg-rose-50 text-rose-900";
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => selectAnswer(option)}
                      disabled={selectedAnswer !== null}
                      aria-pressed={isSelected}
                      className={`min-h-14 rounded-2xl border px-4 py-3 text-left text-sm font-medium leading-relaxed transition disabled:cursor-default sm:text-base ${optionStyle}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer && (
                <div className="mt-5" aria-live="polite">
                  <p
                    className={`text-sm font-semibold ${
                      selectedAnswer === currentQuestion.swedish
                        ? "text-emerald-800"
                        : "text-rose-800"
                    }`}
                  >
                    {selectedAnswer === currentQuestion.swedish
                      ? "Oikein!"
                      : `Ei aivan. Oikea vastaus: ${currentQuestion.swedish}`}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Ääntäminen: {currentQuestion.pronunciation}
                  </p>
                  {currentQuestion.example && (
                    <p className="mt-1 text-sm italic text-slate-600">
                      Esimerkki: {currentQuestion.example}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={showNextQuestion}
                    className="mt-5 min-h-12 w-full rounded-2xl bg-forest-900 px-6 font-semibold text-white transition hover:bg-forest-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700 sm:w-auto"
                  >
                    {questionIndex === questions.length - 1
                      ? "Näytä tulos"
                      : "Seuraava kysymys"}
                  </button>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
