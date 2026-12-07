"use client";

import type { Category } from "@/types/learning-card";
import categoriesData from "@/data/categories.json";

type CategoryFilterProps = {
  selected: Category | "Kaikki";
  onChange: (category: Category | "Kaikki") => void;
};

const options: Array<Category | "Kaikki"> = [
  "Kaikki",
  ...categoriesData.map((category) => category.name as Category),
];

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2" aria-label="Suodata kategorian mukaan">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          aria-pressed={selected === option}
          className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
            selected === option
              ? "bg-forest-900 text-white shadow-sm"
              : "border border-forest-200 bg-white text-forest-800 hover:border-forest-400 hover:bg-forest-50"
          }`}
        >
          {option === "Kaikki" ? "Kaikki kortit" : option}
        </button>
      ))}
    </div>
  );
}
