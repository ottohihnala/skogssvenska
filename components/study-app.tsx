"use client";

import { useMemo, useState } from "react";
import studyWordsData from "@/data/studyWords.json";
import { useStudyProgress } from "@/hooks/use-study-progress";
import type { StudyWord, TestResult } from "@/types/study-word";

const WORDS_PER_PACK = 25;
const PASS_PERCENT = 80;
const studyWords = [...(studyWordsData as StudyWord[])].sort((a, b) => a.id - b.id);
const wordCountsByLevel = studyWords.reduce(
  (counts, word) => {
    counts[word.level] += 1;
    return counts;
  },
  { B1: 0, B2: 0 },
);

type Pack = {
  number: number;
  words: StudyWord[];
  firstWord: number;
  lastWord: number;
};

type QuizQuestion = {
  word: StudyWord;
  options: string[];
};

type Screen = "home" | "pack" | "test" | "result" | "review" | "sentences";

function createPacks(words: StudyWord[]): Pack[] {
  const packs: Pack[] = [];

  for (let start = 0; start < words.length; start += WORDS_PER_PACK) {
    const packWords = words.slice(start, start + WORDS_PER_PACK);
    packs.push({
      number: packs.length + 1,
      words: packWords,
      firstWord: start + 1,
      lastWord: start + packWords.length,
    });
  }

  return packs;
}

function shuffle<T>(values: T[]): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

function makeQuestions(words: StudyWord[]): QuizQuestion[] {
  return shuffle(words).map((word) => {
    const alternatives = [
      ...new Set(
        studyWords
          .filter((candidate) => candidate.id !== word.id && candidate.finnish !== word.finnish)
          .map((candidate) => candidate.finnish),
      ),
    ];

    return {
      word,
      options: shuffle([word.finnish, ...shuffle(alternatives).slice(0, 3)]),
    };
  });
}

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-4 w-4 ${direction === "left" ? "rotate-180" : ""}`}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M4 10h12m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StudyApp() {
  const packs = useMemo(() => createPacks(studyWords), []);
  const {
    progress,
    storageError,
    markWordSeen,
    saveTest,
    toggleDifficultWord,
    recordReviewAnswer,
    recordWritingAnswer,
    toggleSentencePracticeWord,
  } = useStudyProgress();
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedPackNumber, setSelectedPackNumber] = useState(1);
  const [cardIndex, setCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [reviewWords, setReviewWords] = useState<StudyWord[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [activeTestPackNumber, setActiveTestPackNumber] = useState<number | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [wrongWordIds, setWrongWordIds] = useState<number[]>([]);
  const [lastResult, setLastResult] = useState<TestResult | null>(null);
  const [lastWrongWords, setLastWrongWords] = useState<StudyWord[]>([]);
  const [lastProgressSaved, setLastProgressSaved] = useState(true);

  const selectedPack = packs.find((pack) => pack.number === selectedPackNumber);
  const activeQuestion = questions[questionIndex];
  const selectedPackSeenIds = selectedPack
    ? progress.seenWordsByPack[String(selectedPack.number)] ?? []
    : [];
  const seenWordCount = selectedPack
    ? selectedPack.words.filter((word) => selectedPackSeenIds.includes(word.id)).length
    : 0;
  const completedWordCount = packs
    .filter((pack) => progress.completedPacks.includes(pack.number))
    .reduce((total, pack) => total + pack.words.length, 0);
  const progressPercent =
    studyWords.length > 0
      ? Math.round((completedWordCount / studyWords.length) * 100)
      : 0;
  const nextPackNumber =
    packs.find((pack) => !progress.completedPacks.includes(pack.number))?.number ?? null;
  const currentQuestionWrong =
    activeQuestion !== undefined && answer !== null && answer !== activeQuestion.word.finnish;
  const difficultWords = studyWords.filter((word) =>
    progress.difficultWordIds.includes(word.id),
  );
  const sentencePracticeWords = studyWords.filter((word) =>
    progress.sentencePracticeWordIds.includes(word.id),
  );

  function openPack(pack: Pack) {
    setSelectedPackNumber(pack.number);
    setCardIndex(0);
    setIsCardFlipped(false);
    setScreen("pack");
  }

  function flipCard() {
    if (!selectedPack) return;

    if (!isCardFlipped) {
      markWordSeen(selectedPack.number, selectedPack.words[cardIndex].id);
    }
    setIsCardFlipped((flipped) => !flipped);
  }

  function startTest(words: StudyWord[], packNumber: number | null) {
    setQuestions(makeQuestions(words));
    setActiveTestPackNumber(packNumber);
    setQuestionIndex(0);
    setAnswer(null);
    setScore(0);
    setWrongWordIds([]);
    setLastResult(null);
    setSelectedPackNumber(packNumber ?? selectedPackNumber);
    setScreen("test");
  }

  function startPackTest() {
    if (!selectedPack || seenWordCount !== selectedPack.words.length) return;
    startTest(selectedPack.words, selectedPack.number);
  }

  function startDifficultWordReview(words = difficultWords) {
    if (words.length === 0) return;
    setReviewWords(words);
    setScreen("review");
  }

  function chooseAnswer(option: string) {
    if (!activeQuestion || answer !== null) return;

    setAnswer(option);
    if (option === activeQuestion.word.finnish) {
      setScore((currentScore) => currentScore + 1);
    } else {
      setWrongWordIds((ids) => [...ids, activeQuestion.word.id]);
    }
  }

  function finishTest() {
    if (!activeQuestion) return;

    const finalScore = score;
    const total = questions.length;
    const passed = (finalScore / total) * 100 >= PASS_PERCENT;
    const result: TestResult = {
      packNumber: activeTestPackNumber,
      score: finalScore,
      total,
      passed,
      completedAt: new Date().toISOString(),
    };

    setLastProgressSaved(saveTest(result, wrongWordIds));
    setLastResult(result);
    setLastWrongWords(studyWords.filter((word) => wrongWordIds.includes(word.id)));
    setScreen("result");
  }

  function moveToNextQuestion() {
    if (questionIndex === questions.length - 1) {
      finishTest();
      return;
    }

    setQuestionIndex((index) => index + 1);
    setAnswer(null);
  }

  function goHome() {
    setScreen("home");
    setIsCardFlipped(false);
  }

  if (studyWords.length === 0) {
    return (
      <main className="min-h-screen bg-[#f7f8f5] px-4 py-10 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="font-display text-xl font-bold tracking-tight text-[#183b2d]">
            SkogsSvenska
          </p>
          <section className="mt-10 rounded-3xl border border-[#e5e9e1] bg-white p-6 shadow-sm sm:p-10">
            <p className="text-sm font-semibold text-[#54715f]">Sanastoharjoittelu</p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#173629] sm:text-4xl">
              Lisää sanat ja aloita ensimmäisestä pakasta
            </h1>
            <p className="mt-4 leading-7 text-slate-600">
              Pakkajako muodostuu automaattisesti sanastosta. Kun lista sisältää sanat,
              täällä näkyvät niiden todellinen kokonaismäärä ja 25 sanan pakat.
            </p>
            <div className="mt-7 rounded-2xl bg-[#f6f7f4] p-4 sm:p-5">
              <p className="text-sm font-semibold text-slate-800">
                Sanatiedoston muoto: data/studyWords.json
              </p>
              <pre className="mt-3 overflow-x-auto text-xs leading-6 text-slate-600">
                {`[
  { "id": 1, "swedish": "ett exempel", "finnish": "esimerkki", "level": "B1", "category": "Arki" }
]`}
              </pre>
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-500">
              Sanatiedostossa ei ole vielä sanastoa. Lisää siihen itse laadittuja tai
              muuten käyttöön ja julkaisuun luvallisia sanoja.
            </p>
            <p className="mt-3 text-sm font-medium text-slate-500">
              Sanastossa tällä hetkellä: 0 sanaa · 0 pakkaa
            </p>
          </section>
          {storageError && <StorageError message={storageError} />}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-4 pb-12 pt-5 sm:px-8 sm:pt-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goHome}
            className="font-display text-xl font-bold tracking-tight text-[#183b2d] sm:text-2xl"
          >
            SkogsSvenska
          </button>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => startDifficultWordReview()}
              disabled={difficultWords.length === 0}
              className="min-h-10 rounded-full border border-[#dce4da] bg-white px-4 text-sm font-semibold text-[#345442] transition hover:bg-[#eff4ed] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Vaikeat sanat{difficultWords.length > 0 ? ` · ${difficultWords.length}` : ""}
            </button>
            <button
              type="button"
              onClick={() => setScreen("sentences")}
              disabled={sentencePracticeWords.length === 0}
              className="min-h-10 rounded-full border border-[#dce4da] bg-white px-4 text-sm font-semibold text-[#345442] transition hover:bg-[#eff4ed] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Lauseharjoittelu
              {sentencePracticeWords.length > 0 ? ` · ${sentencePracticeWords.length}` : ""}
            </button>
          </div>
        </header>

        {storageError && <StorageError message={storageError} />}

        {screen === "home" && (
          <section>
            <div className="rounded-3xl bg-[#193d2e] p-6 text-white sm:p-9">
              <p className="text-sm font-medium text-[#c8d8ca]">Sanastosi</p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                  {completedWordCount} / {studyWords.length}
                </h1>
                <span className="text-lg text-[#d3dfd4]">sanaa</span>
                <span className="ml-auto font-display text-3xl font-semibold text-[#d3dfd4]">
                  {progressPercent} %
                </span>
              </div>
              <div
                className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/15"
                role="progressbar"
                aria-label="Sanaston eteneminen"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
              >
                <div
                  className="h-full rounded-full bg-[#a9c7a6] transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-[#d3dfd4]">
                {packs.length} pakkaa · 25 sanaa per pakka · {wordCountsByLevel.B1} B1 ·{" "}
                {wordCountsByLevel.B2} B2
              </p>
            </div>

            <div className="mb-4 mt-9 flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#54715f]">Etene omaan tahtiin</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#173629]">
                  Sanapakat
                </h2>
              </div>
              <p className="text-sm text-slate-500">
                {progress.completedPacks.length} / {packs.length} läpäisty
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {packs.map((pack) => {
                const isComplete = progress.completedPacks.includes(pack.number);
                const isUnlocked =
                  pack.number === 1 ||
                  progress.completedPacks.includes(pack.number - 1);
                const isActive = !isComplete && pack.number === nextPackNumber;

                return (
                  <button
                    key={pack.number}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => openPack(pack)}
                    className={`min-h-28 rounded-2xl border p-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42664d] ${
                      isComplete
                        ? "border-[#c9ddca] bg-[#e6f0e5] text-[#234630] hover:bg-[#dcebdc]"
                        : isActive
                          ? "border-[#527a5d] bg-white text-[#173629] shadow-sm ring-2 ring-[#d6e5d4]"
                          : "border-slate-200 bg-slate-100 text-slate-400"
                    } disabled:cursor-not-allowed`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-semibold">Pakka {pack.number}</span>
                      <span aria-hidden="true">
                        {isComplete ? "✓" : isActive ? "▶" : "🔒"}
                      </span>
                    </span>
                    <span className="mt-2 block text-xs opacity-75">
                      Sanat {pack.firstWord}–{pack.lastWord}
                    </span>
                    <span className="mt-1 block text-xs opacity-75">
                      {pack.words.length} sanaa
                    </span>
                  </button>
                );
              })}
            </div>

            {progress.testResults.length > 0 && (
              <p className="mt-6 text-sm text-slate-500">
                Testejä tehty {progress.testResults.length} · viimeisin tulos{" "}
                {progress.testResults.at(-1)?.score}/{progress.testResults.at(-1)?.total}
              </p>
            )}
          </section>
        )}

        {screen === "pack" && selectedPack && (
          <PackScreen
            pack={selectedPack}
            cardIndex={cardIndex}
            isCardFlipped={isCardFlipped}
            seenCount={seenWordCount}
            seenIds={selectedPackSeenIds}
            difficultWordIds={progress.difficultWordIds}
            onFlip={flipCard}
            onToggleDifficult={toggleDifficultWord}
            onPrevious={() => {
              setCardIndex((index) => Math.max(0, index - 1));
              setIsCardFlipped(false);
            }}
            onNext={() => {
              setCardIndex((index) => Math.min(selectedPack.words.length - 1, index + 1));
              setIsCardFlipped(false);
            }}
            onStartTest={startPackTest}
            onBack={goHome}
          />
        )}

        {screen === "test" && activeQuestion && (
          <TestScreen
            question={activeQuestion}
            index={questionIndex}
            total={questions.length}
            score={score}
            answer={answer}
            isWrong={currentQuestionWrong}
            onAnswer={chooseAnswer}
            onNext={moveToNextQuestion}
          />
        )}

        {screen === "result" && lastResult && (
          <ResultScreen
            result={lastResult}
            wrongWords={lastWrongWords}
            isPackTest={lastResult.packNumber !== null}
            progressSaved={lastProgressSaved}
            nextPackNumber={lastResult.packNumber ? lastResult.packNumber + 1 : null}
            onHome={goHome}
            onRetryWrong={() => startDifficultWordReview(lastWrongWords)}
            onReviewAll={() => startDifficultWordReview()}
            hasDifficultWords={difficultWords.length > 0}
          />
        )}

        {screen === "review" && (
          <ReviewScreen
            words={reviewWords.length > 0 ? reviewWords : difficultWords}
            reviewStreaks={progress.reviewStreaks}
            sentencePracticeWordIds={progress.sentencePracticeWordIds}
            onRate={recordReviewAnswer}
            onWritingAnswer={recordWritingAnswer}
            onToggleSentencePractice={toggleSentencePracticeWord}
            onBack={goHome}
          />
        )}

        {screen === "sentences" && (
          <SentencePracticeScreen
            words={sentencePracticeWords}
            onRemoveWord={toggleSentencePracticeWord}
            onBack={goHome}
          />
        )}
      </div>
    </main>
  );
}

function StorageError({ message }: { message: string }) {
  return (
    <p
      className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      role="alert"
    >
      {message}
    </p>
  );
}

function PackScreen({
  pack,
  cardIndex,
  isCardFlipped,
  seenCount,
  seenIds,
  difficultWordIds,
  onFlip,
  onToggleDifficult,
  onPrevious,
  onNext,
  onStartTest,
  onBack,
}: {
  pack: Pack;
  cardIndex: number;
  isCardFlipped: boolean;
  seenCount: number;
  seenIds: number[];
  difficultWordIds: number[];
  onFlip: () => void;
  onToggleDifficult: (wordId: number) => boolean;
  onPrevious: () => void;
  onNext: () => void;
  onStartTest: () => void;
  onBack: () => void;
}) {
  const word = pack.words[cardIndex];
  const allWordsSeen = seenCount === pack.words.length;

  return (
    <section>
      <button
        type="button"
        onClick={onBack}
        className="mb-6 text-sm font-semibold text-[#486653] hover:text-[#173629]"
      >
        ← Kaikki pakat
      </button>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#54715f]">Sanat {pack.firstWord}–{pack.lastWord}</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#173629]">
            Pakka {pack.number}
          </h1>
        </div>
        <p className="text-sm font-medium text-slate-500">{pack.words.length} sanaa</p>
      </div>

      <div
        className="mb-4 h-2 overflow-hidden rounded-full bg-[#e5eae2]"
        role="progressbar"
        aria-label="Pakan sanojen kertaus"
        aria-valuemin={0}
        aria-valuemax={pack.words.length}
        aria-valuenow={seenCount}
      >
        <div
          className="h-full rounded-full bg-[#6c936f] transition-all"
          style={{ width: `${(seenCount / pack.words.length) * 100}%` }}
        />
      </div>
      <p className="mb-5 text-sm text-slate-500">
        {cardIndex + 1} / {pack.words.length} korttia · {seenCount} / {pack.words.length} katsottu
      </p>

      <button
        type="button"
        onClick={onFlip}
        aria-label={isCardFlipped ? "Kortti kääntyi: suomenkielinen merkitys" : "Käännä kortti"}
        className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-3xl border border-[#e1e7de] bg-white px-6 py-10 text-center shadow-[0_12px_36px_-24px_rgba(27,66,46,0.35)] transition hover:border-[#afc4af] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42664d] sm:min-h-[360px]"
      >
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#718078]">
          {word.level} · {word.category} · {isCardFlipped ? "Suomeksi" : "Ruotsiksi"}
        </span>
        <span className="mt-5 font-display text-4xl font-semibold tracking-tight text-[#173629] sm:text-5xl">
          {isCardFlipped ? word.finnish : word.swedish}
        </span>
        {isCardFlipped && word.exampleSwedish && word.exampleFinnish && (
          <span className="mt-7 max-w-2xl border-t border-[#e7ece5] pt-5 text-left">
            <span className="block text-xs font-bold uppercase tracking-[0.14em] text-[#718078]">
              Esimerkkilause
            </span>
            <span className="mt-2 block text-base font-semibold text-[#294a36]">
              {word.exampleSwedish}
            </span>
            <span className="mt-1 block text-sm text-slate-600">
              {word.exampleFinnish}
            </span>
          </span>
        )}
        <span className="mt-8 text-sm text-slate-400">Napauta korttia kääntääksesi</span>
      </button>

      <button
        type="button"
        onClick={() => onToggleDifficult(word.id)}
        aria-pressed={difficultWordIds.includes(word.id)}
        className={`mt-4 min-h-11 w-full rounded-xl border px-4 text-sm font-semibold transition sm:w-auto ${
          difficultWordIds.includes(word.id)
            ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            : "border-[#dce4da] bg-white text-[#345442] hover:bg-[#eff4ed]"
        }`}
      >
        {difficultWordIds.includes(word.id)
          ? "★ Vaikeissa sanoissa · poista"
          : "☆ Lisää vaikeisiin sanoihin"}
      </button>

      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <button
          type="button"
          onClick={onPrevious}
          disabled={cardIndex === 0}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#dce4da] bg-white px-4 text-sm font-semibold text-[#345442] transition hover:bg-[#eff4ed] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowIcon direction="left" />
          Edellinen
        </button>
        <span className="min-w-10 text-center text-sm font-medium text-slate-500">
          {seenIds.includes(word.id) ? "✓" : ""}
        </span>
        <button
          type="button"
          onClick={onNext}
          disabled={cardIndex === pack.words.length - 1}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#dce4da] bg-white px-4 text-sm font-semibold text-[#345442] transition hover:bg-[#eff4ed] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Seuraava
          <ArrowIcon direction="right" />
        </button>
      </div>

      {allWordsSeen ? (
        <div className="mt-6 rounded-2xl border border-[#d7e5d5] bg-[#edf5eb] p-5 text-center sm:p-6">
          <p className="font-semibold text-[#264b32]">Kaikki pakan sanat on katsottu.</p>
          <button
            type="button"
            onClick={onStartTest}
            className="mt-4 min-h-12 rounded-xl bg-[#214a34] px-7 text-sm font-semibold text-white transition hover:bg-[#173b2a]"
          >
            Aloita testi
          </button>
        </div>
      ) : (
        <p className="mt-5 text-center text-sm text-slate-500">
          Käännä jokainen kortti nähdäksesi kaikki sanat ennen testiä.
        </p>
      )}
    </section>
  );
}

function TestScreen({
  question,
  index,
  total,
  score,
  answer,
  isWrong,
  onAnswer,
  onNext,
}: {
  question: QuizQuestion;
  index: number;
  total: number;
  score: number;
  answer: string | null;
  isWrong: boolean;
  onAnswer: (answer: string) => void;
  onNext: () => void;
}) {
  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#54715f]">Pakan testi</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#173629]">
            Kysymys {index + 1} / {total}
          </h1>
        </div>
        <p className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#345442]">
          Oikein {score}
        </p>
      </div>

      <div
        className="mb-8 h-2 overflow-hidden rounded-full bg-[#e5eae2]"
        role="progressbar"
        aria-label="Testin eteneminen"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={index + (answer ? 1 : 0)}
      >
        <div
          className="h-full rounded-full bg-[#6c936f] transition-all"
          style={{ width: `${((index + (answer ? 1 : 0)) / total) * 100}%` }}
        />
      </div>

      <div className="rounded-3xl border border-[#e1e7de] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-slate-500">Mikä tarkoittaa:</p>
        <p className="mt-2 font-display text-3xl font-semibold text-[#173629] sm:text-4xl">
          {question.word.swedish}
        </p>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {question.options.map((option, optionIndex) => {
            const isCorrect = option === question.word.finnish;
            const isSelected = answer === option;
            let style =
              "border-[#e1e7de] bg-white text-slate-800 hover:border-[#a8bea8] hover:bg-[#f7f9f6]";
            if (answer !== null && isCorrect) {
              style = "border-emerald-500 bg-emerald-50 text-emerald-900";
            } else if (isSelected) {
              style = "border-rose-400 bg-rose-50 text-rose-900";
            }

            return (
              <button
                key={`${question.word.id}-${option}`}
                type="button"
                onClick={() => onAnswer(option)}
                disabled={answer !== null}
                aria-pressed={isSelected}
                className={`flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition disabled:cursor-default ${style}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black/[0.04] text-xs font-bold">
                  {String.fromCharCode(65 + optionIndex)}
                </span>
                {option}
              </button>
            );
          })}
        </div>

        {answer !== null && (
          <div className="mt-6" aria-live="polite">
            <p className={`font-semibold ${isWrong ? "text-rose-800" : "text-emerald-800"}`}>
              {isWrong ? `Väärin. Oikea vastaus on: ${question.word.finnish}` : "Oikein!"}
            </p>
            <button
              type="button"
              onClick={onNext}
              className="mt-4 min-h-12 w-full rounded-xl bg-[#214a34] px-5 text-sm font-semibold text-white transition hover:bg-[#173b2a] sm:w-auto"
            >
              {index === total - 1 ? "Katso tulos" : "Seuraava"}
              {index < total - 1 && <span className="ml-2">→</span>}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ResultScreen({
  result,
  wrongWords,
  isPackTest,
  progressSaved,
  nextPackNumber,
  onHome,
  onRetryWrong,
  onReviewAll,
  hasDifficultWords,
}: {
  result: TestResult;
  wrongWords: StudyWord[];
  isPackTest: boolean;
  progressSaved: boolean;
  nextPackNumber: number | null;
  onHome: () => void;
  onRetryWrong: () => void;
  onReviewAll: () => void;
  hasDifficultWords: boolean;
}) {
  const passed = result.passed;

  return (
    <section className="mx-auto max-w-2xl">
      <div
        className={`rounded-3xl border p-6 text-center sm:p-10 ${
          passed
            ? "border-[#c9ddca] bg-[#edf5eb]"
            : "border-[#e1e7de] bg-white"
        }`}
      >
        <p className="text-sm font-semibold text-[#54715f]">Testin tulos</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-[#173629] sm:text-5xl">
          {result.score} / {result.total}
        </h1>
        <p className="mt-2 text-lg font-semibold text-[#345442]">
          {Math.round((result.score / result.total) * 100)} %
        </p>
        {passed ? (
          <>
            <p className="mt-5 text-xl font-semibold text-[#285337]">
              ✓ {isPackTest ? "Pakka läpäisty" : "Hyvä tulos"}
            </p>
            {isPackTest && nextPackNumber !== null && (
              <p className="mt-2 text-slate-600">Pakka {nextPackNumber} on nyt avattu.</p>
            )}
          </>
        ) : (
          <p className="mt-5 text-xl font-semibold text-[#344b3b]">Harjoittele vielä.</p>
        )}
        {!progressSaved && (
          <p className="mt-4 text-sm leading-6 text-amber-900" role="alert">
            Testitulos ei tallentunut, joten edistyminen ei päivittynyt. Tarkista selaimen
            tallennustila ja yritä uudelleen.
          </p>
        )}
      </div>

      {wrongWords.length > 0 && (
        <div className="mt-6 rounded-2xl border border-[#e1e7de] bg-white p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold text-[#173629]">
            Kertaa nämä sanat
          </h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {wrongWords.map((word) => (
              <li key={word.id} className="flex justify-between gap-4 py-3 text-sm">
                <span className="font-semibold text-[#173629]">{word.swedish}</span>
                <span className="text-right text-slate-600">{word.finnish}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onRetryWrong}
            className="mt-4 min-h-11 rounded-xl border border-[#dce4da] px-4 text-sm font-semibold text-[#345442] hover:bg-[#f2f6f1]"
          >
            Kertaa väärät sanat
          </button>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onHome}
          className="min-h-12 flex-1 rounded-xl bg-[#214a34] px-5 text-sm font-semibold text-white hover:bg-[#173b2a]"
        >
          Takaisin pakkoihin
        </button>
        {hasDifficultWords && (
          <button
            type="button"
            onClick={onReviewAll}
            className="min-h-12 flex-1 rounded-xl border border-[#dce4da] bg-white px-5 text-sm font-semibold text-[#345442] hover:bg-[#f2f6f1]"
          >
            Kertaa vaikeat sanat
          </button>
        )}
      </div>
    </section>
  );
}

function ReviewScreen({
  words,
  reviewStreaks,
  sentencePracticeWordIds,
  onRate,
  onWritingAnswer,
  onToggleSentencePractice,
  onBack,
}: {
  words: StudyWord[];
  reviewStreaks: Record<string, number>;
  sentencePracticeWordIds: number[];
  onRate: (
    wordId: number,
    remembered: boolean,
  ) => { saved: boolean; streak: number; writingReady: boolean };
  onWritingAnswer: (wordId: number, correct: boolean) => boolean;
  onToggleSentencePractice: (wordId: number) => boolean;
  onBack: () => void;
}) {
  const [queue, setQueue] = useState(words);
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [writingWordId, setWritingWordId] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState("");
  const currentWord = queue[0];

  function moveCurrentWordToEnd() {
    setQueue((remaining) =>
      remaining.length > 1 ? [...remaining.slice(1), remaining[0]] : remaining,
    );
    setIsAnswerVisible(false);
    setTypedAnswer("");
    setWritingWordId(null);
  }

  function rateWord(remembered: boolean) {
    if (!currentWord) return;

    const result = onRate(currentWord.id, remembered);
    if (!result.saved) return;

    setIsAnswerVisible(false);
    if (result.writingReady) {
      setWritingWordId(currentWord.id);
      setIsAnswerVisible(true);
      setFeedback("Kolme oikein muistista — kirjoita nyt ruotsin sana perusmuodossa.");
      return;
    }

    if (remembered) {
      setFeedback(`Oikein ${result.streak}/3. Sana tulee vielä uudelleen kertaukseen.`);
    } else {
      setFeedback("Ei haittaa — sana palaa kertausjonon loppuun.");
    }
    moveCurrentWordToEnd();
  }

  function submitWrittenAnswer() {
    if (!currentWord || writingWordId !== currentWord.id) return;

    const normalize = (value: string) =>
      value.trim().toLocaleLowerCase("sv").replace(/\s+/g, " ").normalize("NFC");
    const correct = normalize(typedAnswer) === normalize(currentWord.swedish);
    if (!onWritingAnswer(currentWord.id, correct)) return;

    if (correct) {
      setFeedback(`${currentWord.swedish} oikein kirjoitettu — sana hallussa!`);
      setQueue((remaining) => remaining.slice(1));
      setIsAnswerVisible(false);
      setTypedAnswer("");
      setWritingWordId(null);
    } else {
      setFeedback(`Kirjoitus ei ollut aivan oikein. Oikea muoto: ${currentWord.swedish}. Aloitetaan muistiputki alusta.`);
      moveCurrentWordToEnd();
    }
  }

  return (
    <section className="mx-auto max-w-2xl">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 text-sm font-semibold text-[#486653] hover:text-[#173629]"
      >
        ← Takaisin pakkoihin
      </button>
      <div className="rounded-3xl border border-[#e1e7de] bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold text-[#54715f]">Omat kertaukset</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[#173629]">
          Kertaa vaikeat sanat
        </h1>
        {queue.length === 0 ? (
          <p className="mt-5 rounded-xl bg-[#f6f7f4] p-4 text-sm leading-6 text-slate-600">
            Hienoa — tämän kertauskerran sanat on muistettu ja kirjoitettu oikein.
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm text-slate-500">
              {queue.length} sanaa jonossa · tavoite: 3 muistista oikein + kirjoitus
            </p>
            <div className="mt-6 rounded-2xl bg-[#f6f7f4] p-6 text-center sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#718078]">
                {currentWord.level} · {currentWord.category}
              </p>
              <p className="mt-4 font-display text-3xl font-semibold text-[#173629] sm:text-4xl">
                {currentWord.finnish}
              </p>
              {isAnswerVisible ? (
                <div className="mt-4">
                  {writingWordId === currentWord.id ? (
                    <>
                      <p className="text-sm font-medium text-slate-500">
                        Kirjoita ruotsiksi perusmuoto ja artikkeli (en/ett) tai verbin att-muoto.
                      </p>
                      {currentWord.exampleSwedish && currentWord.exampleFinnish && (
                        <div className="mt-4 rounded-xl bg-white p-4 text-left">
                          <p className="text-sm font-semibold text-[#294a36]">
                            {currentWord.exampleFinnish}
                          </p>
                        </div>
                      )}
                      <form
                        className="mt-4 flex flex-col gap-3 sm:flex-row"
                        onSubmit={(event) => {
                          event.preventDefault();
                          submitWrittenAnswer();
                        }}
                      >
                        <input
                          autoComplete="off"
                          autoCapitalize="none"
                          value={typedAnswer}
                          onChange={(event) => setTypedAnswer(event.target.value)}
                          aria-label="Kirjoita ruotsin sana"
                          className="min-h-12 min-w-0 flex-1 rounded-xl border border-[#cbd6c9] bg-white px-4 text-base text-[#173629] outline-none focus:border-[#527a5d] focus:ring-2 focus:ring-[#d6e5d4]"
                          placeholder="Kirjoita ruotsiksi"
                        />
                        <button
                          type="submit"
                          disabled={!typedAnswer.trim()}
                          className="min-h-12 rounded-xl bg-[#214a34] px-5 text-sm font-semibold text-white hover:bg-[#173b2a] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Tarkista
                        </button>
                      </form>
                    </>
                  ) : (
                    <>
                      <p className="text-xl font-medium text-[#345442]">
                        {currentWord.swedish}
                      </p>
                      {currentWord.exampleSwedish && currentWord.exampleFinnish && (
                        <div className="mt-4 rounded-xl bg-white p-4 text-left">
                          <p className="text-sm font-semibold text-[#294a36]">
                            {currentWord.exampleSwedish}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            {currentWord.exampleFinnish}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAnswerVisible(true)}
                  className="mt-6 min-h-12 rounded-xl bg-[#214a34] px-6 text-sm font-semibold text-white hover:bg-[#173b2a]"
                >
                  Näytä vastaus
                </button>
              )}
              {isAnswerVisible && writingWordId !== currentWord.id && (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => rateWord(false)}
                    className="min-h-12 rounded-xl border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-800 hover:bg-rose-50"
                  >
                    En muistanut
                  </button>
                  <button
                    type="button"
                    onClick={() => rateWord(true)}
                    className="min-h-12 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-900 hover:bg-emerald-100"
                  >
                    Osasin
                  </button>
                </div>
              )}
              {writingWordId !== currentWord.id && (
                <p className="mt-4 text-xs text-slate-500">
                  Oikein peräkkäin: {reviewStreaks[String(currentWord.id)] ?? 0}/3
                </p>
              )}
              <button
                type="button"
                onClick={() => onToggleSentencePractice(currentWord.id)}
                aria-pressed={sentencePracticeWordIds.includes(currentWord.id)}
                className={`mt-4 min-h-11 rounded-xl border px-4 text-sm font-semibold ${
                  sentencePracticeWordIds.includes(currentWord.id)
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-[#dce4da] bg-white text-[#345442]"
                }`}
              >
                {sentencePracticeWordIds.includes(currentWord.id)
                  ? "Lisätty lauseharjoitteluun · poista"
                  : "Lisää sana myöhempää lauseharjoittelua varten"}
              </button>
            </div>
            {feedback && (
              <p className="mt-4 text-center text-sm font-medium text-[#345442]" aria-live="polite">
                {feedback}
              </p>
            )}
          </>
        )}
        {queue.length > 0 && (
          <p className="mt-4 text-xs leading-5 text-slate-500">
            Väärä vastaus nollaa putken. Kolmen peräkkäisen muistista oikein -vastauksen
            jälkeen kirjoitat sanan itse. Se poistuu listalta vasta, kun kirjoitus onnistuu.
          </p>
        )}
        <button
          type="button"
          onClick={onBack}
          className="mt-6 min-h-11 rounded-xl border border-[#dce4da] px-4 text-sm font-semibold text-[#345442] hover:bg-[#f2f6f1]"
        >
          Takaisin pakkoihin
        </button>
      </div>
    </section>
  );
}

function SentencePracticeScreen({
  words,
  onRemoveWord,
  onBack,
}: {
  words: StudyWord[];
  onRemoveWord: (wordId: number) => boolean;
  onBack: () => void;
}) {
  const [queue, setQueue] = useState(words);
  const [wordIndex, setWordIndex] = useState(0);
  const [typedWord, setTypedWord] = useState("");
  const [selectedPrefixTokens, setSelectedPrefixTokens] = useState<number[]>([]);
  const [selectedSuffixTokens, setSelectedSuffixTokens] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [hintLength, setHintLength] = useState(0);
  const [showFullWord, setShowFullWord] = useState(false);
  const word = queue[wordIndex];

  if (!word) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-[#e1e7de] bg-white p-6 sm:p-8">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-semibold text-[#486653] hover:text-[#173629]"
        >
          ← Takaisin pakkoihin
        </button>
        <h1 className="mt-5 font-display text-3xl font-semibold text-[#173629]">
          Lauseharjoittelu
        </h1>
        <p className="mt-3 text-slate-600">
          Lauseharjoitteluun ei ole vielä sanoja. Lisää sanoja omista vaikeiden sanojen kertauksista.
        </p>
      </section>
    );
  }

  const targetIndex = word.sentenceSwedish.indexOf(word.swedish);
  if (targetIndex < 0) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
        <h1 className="font-display text-2xl font-semibold">Lause puuttuu</h1>
        <p className="mt-2 text-sm leading-6">
          Sanalle {word.swedish} ei löytynyt lauseesta kirjoitettavaa sanaa. Poista se
          lauseharjoittelusta tai korjaa sanastotiedosto.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 min-h-11 rounded-xl border border-amber-300 px-4 text-sm font-semibold"
        >
          Takaisin pakkoihin
        </button>
      </section>
    );
  }

  const prefix = word.sentenceSwedish.slice(0, targetIndex).trim();
  const suffix = word.sentenceSwedish
    .slice(targetIndex + word.swedish.length)
    .trim();
  const prefixTokens = prefix.split(/\s+/).map((text, index) => ({
    id: index,
    text,
  }));
  const suffixTokens = suffix.split(/\s+/).map((text, index) => ({
    id: index,
    text,
  }));
  function stableShuffle<T extends { id: number }>(items: T[]) {
    return [...items].sort(
      (left, right) =>
        ((left.id * 31 + word.id) % 97) - ((right.id * 31 + word.id) % 97),
    );
  }
  const availablePrefixTokens = stableShuffle(
    prefixTokens.filter((token) => !selectedPrefixTokens.includes(token.id)),
  );
  const availableSuffixTokens = stableShuffle(
    suffixTokens.filter((token) => !selectedSuffixTokens.includes(token.id)),
  );
  const orderedPrefixTokens = selectedPrefixTokens
    .map((id) => prefixTokens.find((token) => token.id === id))
    .filter((token): token is (typeof prefixTokens)[number] => token !== undefined);
  const orderedSuffixTokens = selectedSuffixTokens
    .map((id) => suffixTokens.find((token) => token.id === id))
    .filter((token): token is (typeof suffixTokens)[number] => token !== undefined);
  const assembledSentence = [
    ...orderedPrefixTokens.map((token) => token.text),
    typedWord.trim(),
    ...orderedSuffixTokens.map((token) => token.text),
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+([,.;:!?”])/g, "$1");
  const normalized = (value: string) =>
    value
      .trim()
      .toLocaleLowerCase("sv")
      .replace(/\s+/g, " ")
      .replace(/\s+([,.;:!?”])/g, "$1")
      .replace(/([“])\s+/g, "$1")
      .normalize("NFC");
  const canCheck =
    typedWord.trim().length > 0 &&
    selectedPrefixTokens.length === prefixTokens.length &&
    selectedSuffixTokens.length === suffixTokens.length;
  const expectedWord = word.swedish;
  const normalizedWord = (value: string) =>
    value.trim().toLocaleLowerCase("sv").normalize("NFC");
  const hasTypedHint =
    hintLength === 0 ||
    (typedWord.length >= hintLength &&
      normalizedWord(typedWord).startsWith(
        normalizedWord(expectedWord.slice(0, hintLength)),
      ));
  const canRevealHint = hintLength < expectedWord.length && hasTypedHint;

  function checkSentence() {
    if (!canCheck) return;
    if (normalized(assembledSentence) === normalized(word.sentenceSwedish)) {
      setFeedback("Oikein! Sait vaikean sanan kirjoitettua ja lauseen järjestettyä.");
      setIsComplete(true);
    } else {
      setFeedback("Lause ei ole vielä oikein. Tarkista sanajärjestys ja kirjoita vaikea sana oikein.");
    }
  }

  function nextSentence() {
    setWordIndex((index) => (index + 1) % queue.length);
    setTypedWord("");
    setSelectedPrefixTokens([]);
    setSelectedSuffixTokens([]);
    setFeedback(null);
    setIsComplete(false);
    setHintLength(0);
    setShowFullWord(false);
  }

  function removeCurrentWord() {
    if (!onRemoveWord(word.id)) return;
    const remaining = queue.filter((candidate) => candidate.id !== word.id);
    setQueue(remaining);
    if (remaining.length === 0) {
      setWordIndex(0);
    } else {
      setWordIndex((index) => Math.min(index, remaining.length - 1));
    }
    setTypedWord("");
    setSelectedPrefixTokens([]);
    setSelectedSuffixTokens([]);
    setFeedback(null);
    setIsComplete(false);
    setHintLength(0);
    setShowFullWord(false);
  }

  return (
    <section className="mx-auto max-w-2xl">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 text-sm font-semibold text-[#486653] hover:text-[#173629]"
      >
        ← Takaisin pakkoihin
      </button>
      <div className="rounded-3xl border border-[#e1e7de] bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold text-[#54715f]">Tallennetut vaikeat sanat</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[#173629]">
          Järjestä lause
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sana {wordIndex + 1} / {words.length} · kirjoita korostuva vaikea sana ja
          järjestä muut sanat napauttamalla.
        </p>

        <div className="mt-6 rounded-2xl bg-[#f6f7f4] p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#718078]">
            {word.level} · {word.category}
          </p>
          <p className="mt-3 text-base font-semibold leading-7 text-[#294a36]">
            {word.sentenceFinnish}
          </p>
          <div className="mt-6 flex min-h-14 flex-wrap items-center gap-2 rounded-xl border border-[#dce4da] bg-white p-3">
            {orderedPrefixTokens.map((token) => (
              <button
                key={token.id}
                type="button"
                onClick={() =>
                  setSelectedPrefixTokens((ids) => ids.filter((id) => id !== token.id))
                }
                className="rounded-lg bg-[#eaf0e8] px-3 py-2 text-sm font-medium text-[#234630]"
              >
                {token.text}
              </button>
            ))}
            <input
              value={typedWord}
              onChange={(event) => setTypedWord(event.target.value)}
              disabled={isComplete}
              aria-label={`Kirjoita ruotsiksi: ${word.finnish}`}
              placeholder={word.finnish}
              autoComplete="off"
              autoCapitalize="none"
              className="min-h-10 w-full max-w-full rounded-lg border border-[#b8c9b5] px-3 text-sm text-[#173629] outline-none focus:ring-2 focus:ring-[#d6e5d4] sm:w-auto"
            />
            {orderedSuffixTokens.map((token) => (
              <button
                key={token.id}
                type="button"
                onClick={() =>
                  setSelectedSuffixTokens((ids) => ids.filter((id) => id !== token.id))
                }
                className="rounded-lg bg-[#eaf0e8] px-3 py-2 text-sm font-medium text-[#234630]"
              >
                {token.text}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-[#dce4da] bg-white p-4">
            <p className="text-sm font-semibold text-[#345442]">Tarvitsetko vihjettä?</p>
            <p className="mt-1 text-sm text-slate-600" aria-live="polite">
              {showFullWord
                ? `Oikea sana: ${word.swedish}`
                : hintLength > 0
                  ? `Kirjaimet: ${word.swedish.slice(0, hintLength)}${"·".repeat(
                      Math.max(0, Math.min(5, word.swedish.length - hintLength)),
                    )}`
                  : "Voit paljastaa kirjaimia yksi kerrallaan."}
            </p>
            {!isComplete && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!canRevealHint}
                  onClick={() => setHintLength((length) => length + 1)}
                  className="min-h-10 rounded-lg border border-[#dce4da] px-3 text-sm font-semibold text-[#345442] hover:bg-[#eff4ed] disabled:cursor-not-allowed disabled:opacity-45"
                  title={
                    hintLength > 0 && !hasTypedHint
                      ? "Kirjoita ensin näkyvissä olevat kirjaimet oikein."
                      : undefined
                  }
                >
                  {hintLength === 0 ? "Näytä ensimmäinen kirjain" : "Näytä seuraava kirjain"}
                </button>
                <button
                  type="button"
                  disabled={showFullWord}
                  onClick={() => setShowFullWord(true)}
                  className="min-h-10 rounded-lg border border-[#dce4da] px-3 text-sm font-semibold text-[#345442] hover:bg-[#eff4ed] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Näytä oikea sana
                </button>
              </div>
            )}
            {hintLength > 0 && !hasTypedHint && !showFullWord && (
              <p className="mt-2 text-xs text-slate-500">
                Kirjoita näkyvissä olevat kirjaimet oikein, niin saat seuraavan vihjeen.
              </p>
            )}
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-[#718078]">
            Valitse sanat oikeassa järjestyksessä
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <div className="w-full">
              <p className="text-xs font-medium text-slate-500">Ennen sanaa</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {availablePrefixTokens.map((token) => (
                  <button
                    key={`prefix-${token.id}`}
                    type="button"
                    disabled={isComplete}
                    onClick={() =>
                      setSelectedPrefixTokens((ids) => [...ids, token.id])
                    }
                    className="min-h-10 rounded-lg border border-[#dce4da] bg-white px-3 text-sm font-medium text-[#345442] hover:bg-[#eff4ed] disabled:opacity-50"
                  >
                    {token.text}
                  </button>
                ))}
              </div>
            </div>
            <div className="w-full">
              <p className="text-xs font-medium text-slate-500">Sanan jälkeen</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {availableSuffixTokens.map((token) => (
                  <button
                    key={`suffix-${token.id}`}
                    type="button"
                    disabled={isComplete}
                    onClick={() =>
                      setSelectedSuffixTokens((ids) => [...ids, token.id])
                    }
                    className="min-h-10 rounded-lg border border-[#dce4da] bg-white px-3 text-sm font-medium text-[#345442] hover:bg-[#eff4ed] disabled:opacity-50"
                  >
                    {token.text}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {feedback && (
            <p
              className={`mt-5 text-sm font-semibold ${
                isComplete ? "text-emerald-800" : "text-rose-800"
              }`}
              aria-live="polite"
            >
              {feedback}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            {!isComplete ? (
              <button
                type="button"
                disabled={!canCheck}
                onClick={checkSentence}
                className="min-h-12 rounded-xl bg-[#214a34] px-6 text-sm font-semibold text-white hover:bg-[#173b2a] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Tarkista lause
              </button>
            ) : (
              <button
                type="button"
                onClick={nextSentence}
                className="min-h-12 rounded-xl bg-[#214a34] px-6 text-sm font-semibold text-white hover:bg-[#173b2a]"
              >
                Seuraava lause
              </button>
            )}
            <button
              type="button"
              onClick={removeCurrentWord}
              className="min-h-12 rounded-xl border border-[#dce4da] px-4 text-sm font-semibold text-[#345442] hover:bg-[#f2f6f1]"
            >
              Poista harjoittelusta
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
