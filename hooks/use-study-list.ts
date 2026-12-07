"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "skogssvenska-study-list";
const UPDATE_EVENT = "skogssvenska-study-list-updated";

function readStudyList(): number[] {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) return [];

  return parsed.filter(
    (id): id is number => typeof id === "number" && Number.isInteger(id),
  );
}

export function useStudyList() {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    const syncStudyList = () => setSelectedIds(readStudyList());

    syncStudyList();
    window.addEventListener(UPDATE_EVENT, syncStudyList);
    window.addEventListener("storage", syncStudyList);

    return () => {
      window.removeEventListener(UPDATE_EVENT, syncStudyList);
      window.removeEventListener("storage", syncStudyList);
    };
  }, []);

  const toggleStudyCard = useCallback((id: number) => {
    const currentIds = readStudyList();
    const nextIds = currentIds.includes(id)
      ? currentIds.filter((currentId) => currentId !== id)
      : [...currentIds, id];

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
    setSelectedIds(nextIds);
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }, []);

  const addStudyCards = useCallback((ids: number[]) => {
    const currentIds = readStudyList();
    const nextIds = [...new Set([...currentIds, ...ids])];

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
    setSelectedIds(nextIds);
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }, []);

  return { selectedIds, toggleStudyCard, addStudyCards };
}
