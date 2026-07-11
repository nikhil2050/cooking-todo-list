"use client";

import { motion, useReducedMotion } from "framer-motion";

interface Meal {
  name: string;
  prepTime: string;
  calories: number;
  steps: string[];
}

export default function MealCard({
  meal,
  label,
  index,
}: {
  meal: Meal;
  label: string;
  index: number;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReduced ? {} : { delay: index * 0.1, duration: 0.4 }}
      className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium uppercase tracking-wide text-orange-500">
          {label}
        </span>
        <div className="flex gap-2 text-xs text-gray-400">
          <span>{meal.prepTime}</span>
          <span>{meal.calories} cal</span>
        </div>
      </div>
      <h3 className="mb-2 text-lg font-semibold text-gray-900">{meal.name}</h3>
      <ol className="list-inside list-decimal space-y-1 text-sm text-gray-600">
        {meal.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </motion.div>
  );
}
