"use client";

import { useEffect, useState } from "react";
import type { StudyProgress, TestResult } from "@/types/study-word";

const STORAGE_KEY = "skogssvenska-study-progress-v2";

const emptyProgress: StudyProgress = {
  completedPacks: [],
  seenWordsByPack: {},
  difficultWordIds: [],
  reviewStreaks: {},
  sentencePracticeWordIds: [],
  testResults: [],
};

function isNumberArray(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "number" && Number.isInteger(item))
  );
}

function parseProgress(value: unknown): StudyProgress | null {
  if (typeof value !== "object" || value === null) return null;

  const record = value as Record<string, unknown>;
  if (
    !isNumberArray(record.completedPacks) ||
    !isNumberArray(record.difficultWordIds) ||
    (record.sentencePracticeWordIds !== undefined &&
      !isNumberArray(record.sentencePracticeWordIds)) ||
    typeof record.seenWordsByPack !== "object" ||
    record.seenWordsByPack === null ||
    !Array.isArray(record.testResults)
  ) {
    return null;
  }

  const seenWordsByPack: Record<string, number[]> = {};
  for (const [pack, ids] of Object.entries(record.seenWordsByPack)) {
    if (!isNumberArray(ids)) return null;
    seenWordsByPack[pack] = ids;
  }

  const testResults = record.testResults.filter(
    (result): result is TestResult =>
      typeof result === "object" &&
      result !== null &&
      "packNumber" in result &&
      (typeof result.packNumber === "number" || result.packNumber === null) &&
      "score" in result &&
      typeof result.score === "number" &&
      "total" in result &&
      typeof result.total === "number" &&
      "passed" in result &&
      typeof result.passed === "boolean" &&
      "completedAt" in result &&
      typeof result.completedAt === "string",
  );

  const reviewStreaks: Record<string, number> = {};
  if (record.reviewStreaks !== undefined) {
    if (typeof record.reviewStreaks !== "object" || record.reviewStreaks === null) {
      return null;
    }

    for (const [wordId, streak] of Object.entries(record.reviewStreaks)) {
      if (typeof streak !== "number" || !Number.isInteger(streak) || streak < 0) {
        return null;
      }
      reviewStreaks[wordId] = streak;
    }
  }

  return {
    completedPacks: record.completedPacks,
    seenWordsByPack,
    difficultWordIds: record.difficultWordIds,
    reviewStreaks,
    sentencePracticeWordIds: isNumberArray(record.sentencePracticeWordIds)
      ? record.sentencePracticeWordIds
      : [],
    testResults,
  };
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgress>(emptyProgress);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;

      const parsed = parseProgress(JSON.parse(saved));
      if (!parsed) {
        setStorageError(
          "Tallennettu harjoittelutieto ei ole kelvollisessa muodossa. Uudet tulokset eivät korvaa vanhaa tietoa ennen kuin se on korjattu.",
        );
        return;
      }

      setProgress(parsed);
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Harjoittelutietoja ei voitu lukea selaimesta: ${error.message}`
          : "Harjoittelutietoja ei voitu lukea selaimesta.",
      );
    }
  }, []);

  function saveProgress(nextProgress: StudyProgress): boolean {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProgress));
      setProgress(nextProgress);
      setStorageError(null);
      return true;
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Harjoittelutietoja ei voitu tallentaa selaimeen: ${error.message}`
          : "Harjoittelutietoja ei voitu tallentaa selaimeen.",
      );
      return false;
    }
  }

  function markWordSeen(packNumber: number, wordId: number) {
    if (storageError) return;
    const key = String(packNumber);
    const seen = progress.seenWordsByPack[key] ?? [];
    if (seen.includes(wordId)) return;

    saveProgress({
      ...progress,
      seenWordsByPack: {
        ...progress.seenWordsByPack,
        [key]: [...seen, wordId],
      },
    });
  }

  function saveTest(
    result: TestResult,
    wrongWordIds: number[],
  ): boolean {
    if (storageError) return false;

    const difficultWordIds = new Set(progress.difficultWordIds);
    for (const id of wrongWordIds) difficultWordIds.add(id);

    const completedPacks = new Set(progress.completedPacks);
    if (result.packNumber !== null && result.passed) {
      completedPacks.add(result.packNumber);
    }

    return saveProgress({
      ...progress,
      completedPacks: [...completedPacks].sort((a, b) => a - b),
      difficultWordIds: [...difficultWordIds],
      testResults: [...progress.testResults, result],
    });
  }

  function toggleDifficultWord(wordId: number): boolean {
    if (storageError) return false;

    const difficultWordIds = new Set(progress.difficultWordIds);
    const reviewStreaks = { ...progress.reviewStreaks };
    if (difficultWordIds.has(wordId)) {
      difficultWordIds.delete(wordId);
      delete reviewStreaks[String(wordId)];
    } else {
      difficultWordIds.add(wordId);
      reviewStreaks[String(wordId)] = 0;
    }

    return saveProgress({
      ...progress,
      difficultWordIds: [...difficultWordIds],
      reviewStreaks,
    });
  }

  function recordReviewAnswer(
    wordId: number,
    remembered: boolean,
  ): { saved: boolean; streak: number; writingReady: boolean } {
    if (storageError) return { saved: false, streak: 0, writingReady: false };

    const reviewStreaks = { ...progress.reviewStreaks };
    const streak = remembered
      ? Math.min((reviewStreaks[String(wordId)] ?? 0) + 1, 3)
      : 0;
    const difficultWordIds = new Set(progress.difficultWordIds);
    difficultWordIds.add(wordId);
    reviewStreaks[String(wordId)] = streak;

    const saved = saveProgress({
      ...progress,
      difficultWordIds: [...difficultWordIds],
      reviewStreaks,
    });
    return { saved, streak, writingReady: remembered && streak >= 3 };
  }

  function recordWritingAnswer(wordId: number, correct: boolean): boolean {
    if (storageError) return false;

    const difficultWordIds = new Set(progress.difficultWordIds);
    const reviewStreaks = { ...progress.reviewStreaks };
    if (correct) {
      difficultWordIds.delete(wordId);
      delete reviewStreaks[String(wordId)];
    } else {
      difficultWordIds.add(wordId);
      reviewStreaks[String(wordId)] = 0;
    }

    return saveProgress({
      ...progress,
      difficultWordIds: [...difficultWordIds],
      reviewStreaks,
    });
  }

  function toggleSentencePracticeWord(wordId: number): boolean {
    if (storageError) return false;

    const sentencePracticeWordIds = new Set(progress.sentencePracticeWordIds);
    if (sentencePracticeWordIds.has(wordId)) {
      sentencePracticeWordIds.delete(wordId);
    } else {
      sentencePracticeWordIds.add(wordId);
    }

    return saveProgress({
      ...progress,
      sentencePracticeWordIds: [...sentencePracticeWordIds],
    });
  }

  return {
    progress,
    storageError,
    markWordSeen,
    saveTest,
    toggleDifficultWord,
    recordReviewAnswer,
    recordWritingAnswer,
    toggleSentencePracticeWord,
  };
}
