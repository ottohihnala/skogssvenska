"use client";

import { useEffect, useState } from "react";
import type { StudyProgress, TestResult } from "@/types/study-word";

const STORAGE_KEY = "skogssvenska-study-progress-v1";

const emptyProgress: StudyProgress = {
  completedPacks: [],
  seenWordsByPack: {},
  difficultWordIds: [],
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

  return {
    completedPacks: record.completedPacks,
    seenWordsByPack,
    difficultWordIds: record.difficultWordIds,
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
    correctWordIds: number[],
  ): boolean {
    if (storageError) return false;

    const difficultWordIds = new Set(progress.difficultWordIds);
    for (const id of correctWordIds) difficultWordIds.delete(id);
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

  return { progress, storageError, markWordSeen, saveTest };
}
