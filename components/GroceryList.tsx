"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface GroceryItem {
  item: string;
  quantity: string;
  estimatedCost: number;
}

export default function GroceryList({ items }: { items: GroceryItem[] }) {
  const prefersReduced = useReducedMotion();
  const total = items.reduce((sum, item) => sum + item.estimatedCost, 0);
  const [checked, setChecked] = useState<Set<number>>(new Set());

  function toggle(i: number) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm"
    >
      <h2 className="mb-3 text-lg font-semibold text-gray-900">
        Grocery List
      </h2>
      <ul className="divide-y divide-amber-100">
        {items.map((item, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={
              prefersReduced
                ? { delay: i * 0.05 }
                : {
                    type: "spring",
                    stiffness: 120,
                    damping: 14,
                    delay: i * 0.08,
                  }
            }
            className="flex items-center gap-3 py-2"
          >
            <input
              type="checkbox"
              checked={checked.has(i)}
              onChange={() => toggle(i)}
              className="h-4 w-4 rounded border-amber-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span
              className={`flex-1 text-sm ${
                checked.has(i)
                  ? "text-gray-400 line-through"
                  : "text-gray-700"
              }`}
            >
              {item.quantity} {item.item}
            </span>
            <span className="text-sm text-gray-400">
              ₹{item.estimatedCost.toFixed(2)}
            </span>
          </motion.li>
        ))}
      </ul>
      <div className="mt-3 flex justify-between border-t border-amber-200 pt-3 text-sm font-semibold">
        <span className="text-gray-900">Total</span>
        <span className="text-gray-900">₹{total.toFixed(2)}</span>
      </div>
    </motion.div>
  );
}
