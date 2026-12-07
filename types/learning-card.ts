export type Category =
  | "Yleiskieli"
  | "Metsätalous"
  | "Maatalous"
  | "Vakuutussanasto";
export type CEFRLevel = "A2" | "B1" | "B2";

export type LearningCard = {
  id: number;
  category: Category;
  level?: CEFRLevel;
  topic: string;
  finnish: string;
  swedish: string;
  pronunciation: string;
  example?: string;
};
