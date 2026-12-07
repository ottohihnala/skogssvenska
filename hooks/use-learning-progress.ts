"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "skogssvenska-learning-progress";
const UPDATE_EVENT = "skogssvenska-learning-progress-updated";

type LearningProgress = {
  pathId: string | null;
  completedModules: Record<string, string[]>;
};

const emptyProgress: LearningProgress = {
  pathId: null,
  completedModules: {},
};

function readProgress(): LearningProgress {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return emptyProgress;

  const parsed: unknown = JSON.parse(saved);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("pathId" in parsed) ||
    !("completedModules" in parsed) ||
    !(parsed.pathId === null || typeof parsed.pathId === "string") ||
    typeof parsed.completedModules !== "object" ||
    parsed.completedModules === null
  ) {
    return emptyProgress;
  }

  const completedModules: Record<string, string[]> = {};
  for (const [pathId, moduleIds] of Object.entries(parsed.completedModules)) {
    if (Array.isArray(moduleIds)) {
      completedModules[pathId] = moduleIds.filter(
        (id): id is string => typeof id === "string",
      );
    }
  }

  return {
    pathId: parsed.pathId,
    completedModules,
  };
}

function saveProgress(progress: LearningProgress) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function useLearningProgress() {
  const [progress, setProgress] = useState(emptyProgress);

  useEffect(() => {
    const syncProgress = () => setProgress(readProgress());

    syncProgress();
    window.addEventListener(UPDATE_EVENT, syncProgress);
    window.addEventListener("storage", syncProgress);

    return () => {
      window.removeEventListener(UPDATE_EVENT, syncProgress);
      window.removeEventListener("storage", syncProgress);
    };
  }, []);

  const selectPath = useCallback((pathId: string | null) => {
    const current = readProgress();
    saveProgress({ ...current, pathId });
  }, []);

  const toggleModuleComplete = useCallback((moduleId: string) => {
    const current = readProgress();
    if (!current.pathId) return;

    const currentCompleted = current.completedModules[current.pathId] ?? [];
    const completedModuleIds = currentCompleted.includes(moduleId)
      ? currentCompleted.filter((id) => id !== moduleId)
      : [...currentCompleted, moduleId];

    saveProgress({
      ...current,
      completedModules: { ...current.completedModules, [current.pathId]: completedModuleIds },
    });
  }, []);

  const completeModule = useCallback((pathId: string, moduleId: string) => {
    const current = readProgress();
    const currentCompleted = current.completedModules[pathId] ?? [];
    if (currentCompleted.includes(moduleId)) return;

    saveProgress({
      ...current,
      completedModules: {
        ...current.completedModules,
        [pathId]: [...currentCompleted, moduleId],
      },
    });
  }, []);

  return { progress, selectPath, toggleModuleComplete, completeModule };
}
