"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const tips = [
  "Prep ingredients the night before to save morning time",
  "Batch-cook grains like rice or quinoa for the week",
  "Use seasonal veggies — they're cheaper and fresher",
  "A sharp knife makes prep faster and safer",
  "Taste as you go — adjust seasoning early",
  "Let meat rest 5 minutes before slicing for juicier results",
  "Keep your pantry stocked with spices for quick flavor",
  "One-pot meals mean less cleanup",
  "Freeze leftovers in single portions for quick lunches",
  "Mise en place — prep everything before you start cooking",
];

export default function LoadingChef() {
  const [tipIndex, setTipIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % tips.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="relative mb-6">
        <motion.svg
          width="100"
          height="100"
          viewBox="0 0 100 100"
          animate={
            prefersReduced
              ? {}
              : { rotate: [0, 8, -8, 0] }
          }
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <ellipse cx="50" cy="50" rx="35" ry="22" fill="#fff" stroke="#d4a574" strokeWidth="2" />
          <rect x="22" y="50" width="56" height="10" rx="3" fill="#fff" stroke="#d4a574" strokeWidth="2" />
          <rect x="30" y="58" width="40" height="4" rx="2" fill="#f5e6d3" />

          {!prefersReduced && (
            <>
              <motion.path
                d="M35 38 Q28 24 34 10"
                fill="none"
                stroke="#d4a574"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{ pathLength: [0, 1, 0], opacity: [0, 0.6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.path
                d="M50 34 Q44 20 50 6"
                fill="none"
                stroke="#d4a574"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{ pathLength: [0, 1, 0], opacity: [0, 0.6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
              />
              <motion.path
                d="M65 38 Q58 24 64 10"
                fill="none"
                stroke="#d4a574"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{ pathLength: [0, 1, 0], opacity: [0, 0.6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 1.6 }}
              />
            </>
          )}
        </motion.svg>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          repeatType: "reverse",
          ...(prefersReduced && { repeat: 0 }),
        }}
        className="mb-6 text-lg font-medium text-amber-700"
      >
        Planning your meals...
      </motion.p>

      <AnimatePresence mode="wait">
        <motion.p
          key={tipIndex}
          initial={prefersReduced ? {} : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? {} : { opacity: 0, y: -10 }}
          transition={{ duration: 0.4 }}
          className="max-w-md text-center text-sm italic text-gray-500"
        >
          💡 {tips[tipIndex]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
