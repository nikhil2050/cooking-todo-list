"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const emojis = ["🥕", "🧅", "🍅", "🧄", "🌿", "🧑‍🍳", "🍳", "🥘"];

interface Particle {
  id: number;
  emoji: string;
  x: number;
  delay: number;
  duration: number;
  size: number;
}

export default function FloatingFood() {
  const prefersReduced = useReducedMotion();
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (prefersReduced) return;
    const items: Particle[] = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      emoji: emojis[i % emojis.length],
      x: Math.random() * 100,
      delay: Math.random() * 10,
      duration: 12 + Math.random() * 10,
      size: 1 + Math.random() * 0.8,
    }));
    setParticles(items);
  }, [prefersReduced]);

  if (prefersReduced || particles.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute bottom-0"
          style={{ left: `${p.x}%`, fontSize: `${p.size}rem` }}
          initial={{ y: "100vh", opacity: 0.6 }}
          animate={{ y: "-10vh", opacity: 0 }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear",
          }}
        >
          {p.emoji}
        </motion.div>
      ))}
    </div>
  );
}
