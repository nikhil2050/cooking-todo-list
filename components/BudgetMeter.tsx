"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";

interface BudgetAnalysis {
  totalEstimated: number;
  isWithinBudget: boolean;
  savingsTip: string;
}

export default function BudgetMeter({
  budgetAnalysis,
  budget,
}: {
  budgetAnalysis: BudgetAnalysis;
  budget: number;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const ratio = Math.min(budgetAnalysis.totalEstimated / budget, 1);
  const remaining = budget - budgetAnalysis.totalEstimated;
  const isOver = remaining < 0;

  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? {} : { opacity: 0, scale: 0.9 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5 }}
      className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-medium text-gray-700">Budget</span>
        <span className="text-gray-500">
          ₹{budgetAnalysis.totalEstimated.toFixed(2)} / ₹{budget.toFixed(2)}
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-amber-100">
        <motion.div
          initial={{ width: 0 }}
          animate={isInView ? { width: `${ratio * 100}%` } : { width: 0 }}
          transition={
            prefersReduced
              ? { duration: 0.3 }
              : { duration: 1, ease: "easeOut" }
          }
          className={`h-full rounded-full ${
            isOver ? "bg-red-500" : "bg-emerald-500"
          }`}
        />
      </div>
      <p
        className={`mt-1 text-right text-xs ${
          isOver ? "text-red-500" : "text-emerald-600"
        }`}
      >
        {isOver
          ? `Over by ₹${Math.abs(remaining).toFixed(2)}`
          : `₹${remaining.toFixed(2)} remaining`}
      </p>
      <p className="mt-2 text-xs italic text-amber-600">
        {budgetAnalysis.savingsTip}
      </p>
    </motion.div>
  );
}
