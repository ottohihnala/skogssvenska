export type StudyWord = {
  id: number;
  swedish: string;
  finnish: string;
  level: "A2" | "B1";
  category: string;
};

export type TestResult = {
  packNumber: number | null;
  score: number;
  total: number;
  passed: boolean;
  completedAt: string;
};

export type StudyProgress = {
  completedPacks: number[];
  seenWordsByPack: Record<string, number[]>;
  difficultWordIds: number[];
  testResults: TestResult[];
};
