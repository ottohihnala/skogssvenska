import cardsData from "@/data/cards.json";
import vocabularyData from "@/data/vocabulary.json";
import type { Category, CEFRLevel, LearningCard } from "@/types/learning-card";

const phraseCards = cardsData as LearningCard[];
const vocabularyCards: LearningCard[] = vocabularyData.flatMap((group, groupIndex) =>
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

export const learningCards: LearningCard[] = [
  ...phraseCards.map((card) => ({
    ...card,
    level: card.level ?? ("B1" as CEFRLevel),
  })),
  ...vocabularyCards,
];
