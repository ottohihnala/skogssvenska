export type StudyWord = {
  id: number;
  swedish: string;
  finnish: string;
  level: "B1" | "B2";
  category: string;
  exampleSwedish?: string;
  exampleFinnish?: string;
  sentenceSwedish: string;
  sentenceFinnish: string;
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
  reviewStreaks: Record<string, number>;
  sentencePracticeWordIds: number[];
  testResults: TestResult[];
};
