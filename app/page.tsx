"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence, Reorder, useReducedMotion } from "framer-motion";
import MealCard from "@/components/MealCard";
import GroceryList from "@/components/GroceryList";
import BudgetMeter from "@/components/BudgetMeter";
import LoadingChef from "@/components/LoadingChef";
import FloatingFood from "@/components/FloatingFood";

interface Meal {
  name: string;
  prepTime: string;
  calories: number;
  steps: string[];
}

interface GroceryItem {
  item: string;
  quantity: string;
  estimatedCost: number;
}

interface Substitution {
  original: string;
  substitute: string;
  reason: string;
}

interface BudgetAnalysis {
  totalEstimated: number;
  isWithinBudget: boolean;
  savingsTip: string;
}

interface MealPlan {
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
  };
  groceryList: GroceryItem[];
  substitutions: Substitution[];
  budgetAnalysis: BudgetAnalysis;
  cookingTodoList: string[];
}

const DIET_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Jain",
  "High Protein",
  "Low Carb",
] as const;

const stepVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 400 : -400, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -400 : 400, opacity: 0 }),
};

function AnimatedStrikethrough({ checked }: { checked: boolean }) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="none"
    >
      <motion.line
        x1="0"
        y1="50%"
        x2="100%"
        y2="50%"
        stroke="#9ca3af"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: checked ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />
    </svg>
  );
}

function SubstitutionCard({ sub, index }: { sub: Substitution; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.08 }}
        className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-gray-700 line-through">{sub.original}</span>
          <span className="text-amber-500">&rarr;</span>
          <span className="font-medium text-emerald-700">{sub.substitute}</span>
          <span className="ml-auto rounded-full bg-amber-100 px-3 py-0.5 text-xs font-medium text-amber-700">
            {sub.reason}
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className="perspective-800"
      style={{ perspective: "800px" }}
    >
      <motion.div
        className="relative cursor-pointer"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        onHoverStart={() => setFlipped(true)}
        onHoverEnd={() => setFlipped(false)}
      >
        <div
          className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-gray-700">{sub.original}</span>
            <span className="text-amber-500">&rarr;</span>
            <span className="font-medium text-emerald-700">{sub.substitute}</span>
            <span className="ml-auto rounded-full bg-amber-100 px-3 py-0.5 text-xs font-medium text-amber-700">
              {sub.reason}
            </span>
          </div>
        </div>
        <div
          className="absolute inset-0 flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <p className="text-center text-sm text-emerald-700">
            <span className="font-semibold">{sub.substitute}</span>
            <br />
            <span className="text-xs text-gray-500">{sub.reason}</span>
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Home() {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const prefersReduced = useReducedMotion();

  const [dayDescription, setDayDescription] = useState("");
  const [peopleCount, setPeopleCount] = useState(2);
  const [budget, setBudget] = useState(500);
  const [selectedDiets, setSelectedDiets] = useState<string[]>(["Vegetarian"]);
  const [provider, setProvider] = useState<"openrouter" | "anthropic" | "gemini">("openrouter");

  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(0);
  const [todoItems, setTodoItems] = useState<string[]>([]);
  const [todoChecked, setTodoChecked] = useState<Set<number>>(new Set());

  const goTo = useCallback((next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  }, [step]);

  const toggleDiet = useCallback((diet: string) => {
    setSelectedDiets((prev) =>
      prev.includes(diet) ? prev.filter((d) => d !== diet) : [...prev, diet]
    );
  }, []);

  async function generatePlan() {
    goTo(1);
    setError("");

    try {
      const res = await fetch("/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day: dayDescription || "Today",
          budget,
          dietaryPreferences: selectedDiets,
          peopleCount,
          provider,
        }),
      });

      if (!res.ok) throw new Error("Failed to generate plan");

      const data: MealPlan = await res.json();
      setMealPlan(data);
      setTodoItems(data.cookingTodoList);
      setTodoChecked(new Set());
      goTo(2);
    } catch {
      setError("Could not generate meal plan. Check your API key.");
      goTo(0);
    }
  }

  function toggleTodo(i: number) {
    setTodoChecked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  async function copyTodos() {
    const text = todoItems
      .map((t, i) => `${todoChecked.has(i) ? "✓" : "○"} ${t}`)
      .join("\n");
    await navigator.clipboard.writeText(text);
  }

  function startOver() {
    setStep(0);
    setMealPlan(null);
    setTab(0);
    setTodoItems([]);
    setTodoChecked(new Set());
    setError("");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100/50 p-4 md:p-8">
      <FloatingFood />
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={prefersReduced ? {} : { opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-4xl font-bold text-amber-900">
            Daily Meal Planner
          </h1>
          <p className="mt-1 text-amber-600">
            AI-powered meal planning with budget tracking
          </p>
        </motion.div>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4 text-center text-sm text-red-500"
          >
            {error}
          </motion.p>
        )}

        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 0 && (
              <motion.div
                key="step0"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={prefersReduced ? { duration: 0.15 } : { duration: 0.35, ease: "easeInOut" }}
                className="space-y-6 rounded-2xl bg-white/95 p-6 shadow-lg backdrop-blur-sm md:p-8"
              >
                <h2 className="text-xl font-semibold text-amber-800">
                  Tell us about your day
                </h2>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    How does your day look?
                  </label>
                  <input
                    type="text"
                    value={dayDescription}
                    onChange={(e) => setDayDescription(e.target.value)}
                    placeholder="e.g. busy morning, free evening"
                    className="w-full rounded-lg border border-amber-200 px-4 py-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div className="flex gap-6">
                  <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium text-gray-600">
                      How many people?
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={peopleCount}
                      onChange={(e) =>
                        setPeopleCount(
                          Math.max(1, Math.min(10, Number(e.target.value)))
                        )
                      }
                      className="w-full rounded-lg border border-amber-200 px-4 py-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium text-gray-600">
                      Budget: ₹{budget}
                    </label>
                    <input
                      type="range"
                      min={200}
                      max={2000}
                      step={50}
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>₹200</span>
                      <span>₹2000</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Dietary Preferences
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIET_OPTIONS.map((diet) => (
                      <motion.button
                        key={diet}
                        onClick={() => toggleDiet(diet)}
                        whileTap={prefersReduced ? {} : { scale: 0.95 }}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                          selectedDiets.includes(diet)
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                        }`}
                      >
                        {diet}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    AI Provider
                  </label>
                  <select
                    value={provider}
                    onChange={(e) =>
                      setProvider(
                        e.target.value as "openrouter" | "anthropic" | "gemini"
                      )
                    }
                    className="rounded-lg border border-amber-200 px-4 py-3 text-sm focus:border-amber-500 focus:outline-none"
                  >
                    <option value="openrouter">OpenRouter (default)</option>
                    <option value="gemini">Gemini Free</option>
                    <option value="anthropic">Anthropic Claude</option>
                  </select>
                </div>

                <motion.button
                  onClick={generatePlan}
                  whileTap={prefersReduced ? {} : { scale: 0.97 }}
                  className="w-full rounded-xl bg-amber-600 px-6 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-amber-700"
                >
                  Plan My Meals 🍳
                </motion.button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={prefersReduced ? { duration: 0.15 } : { duration: 0.35, ease: "easeInOut" }}
              >
                <LoadingChef />
              </motion.div>
            )}

            {step === 2 && mealPlan && (
              <motion.div
                key="step2"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={prefersReduced ? { duration: 0.15 } : { duration: 0.35, ease: "easeInOut" }}
                className="space-y-6"
              >
                <div className="flex gap-1 rounded-xl bg-amber-100 p-1">
                  {["Meal Plan", "Grocery List", "Substitutions", "Budget"].map(
                    (label, i) => (
                      <button
                        key={label}
                        onClick={() => setTab(i)}
                        className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                          tab === i
                            ? "bg-white text-amber-800 shadow-sm"
                            : "text-amber-600 hover:text-amber-800"
                        }`}
                      >
                        {label}
                      </button>
                    )
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {tab === 0 && (
                    <motion.div
                      key="tab0"
                      initial={prefersReduced ? {} : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? {} : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="grid gap-4 md:grid-cols-3"
                    >
                      <MealCard meal={mealPlan.meals.breakfast} label="Breakfast" index={0} />
                      <MealCard meal={mealPlan.meals.lunch} label="Lunch" index={1} />
                      <MealCard meal={mealPlan.meals.dinner} label="Dinner" index={2} />
                    </motion.div>
                  )}

                  {tab === 1 && (
                    <motion.div
                      key="tab1"
                      initial={prefersReduced ? {} : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? {} : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <GroceryList items={mealPlan.groceryList} />
                    </motion.div>
                  )}

                  {tab === 2 && (
                    <motion.div
                      key="tab2"
                      initial={prefersReduced ? {} : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? {} : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      {mealPlan.substitutions.length === 0 ? (
                        <p className="text-sm text-gray-400">No substitutions suggested.</p>
                      ) : (
                        mealPlan.substitutions.map((s, i) => (
                          <SubstitutionCard key={i} sub={s} index={i} />
                        ))
                      )}
                    </motion.div>
                  )}

                  {tab === 3 && (
                    <motion.div
                      key="tab3"
                      initial={prefersReduced ? {} : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? {} : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <BudgetMeter budgetAnalysis={mealPlan.budgetAnalysis} budget={budget} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="text-center">
                  <motion.button
                    onClick={() => goTo(3)}
                    whileTap={prefersReduced ? {} : { scale: 0.97 }}
                    className="rounded-xl bg-emerald-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition hover:bg-emerald-700"
                  >
                    View Cooking To-Do &rarr;
                  </motion.button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={prefersReduced ? { duration: 0.15 } : { duration: 0.35, ease: "easeInOut" }}
                className="rounded-2xl bg-white/95 p-6 shadow-lg backdrop-blur-sm md:p-8"
              >
                <h2 className="mb-4 text-xl font-semibold text-emerald-800">
                  Cooking To-Do List
                </h2>

                <Reorder.Group
                  axis="y"
                  values={todoItems}
                  onReorder={setTodoItems}
                  className="space-y-2"
                >
                  {todoItems.map((todo, i) => (
                    <Reorder.Item
                      key={todo}
                      value={todo}
                      whileDrag={prefersReduced ? {} : { scale: 1.02, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                      className="relative flex cursor-grab items-center gap-3 rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 active:cursor-grabbing"
                    >
                      <span className="text-amber-400">⠿</span>
                      <input
                        type="checkbox"
                        checked={todoChecked.has(i)}
                        onChange={() => toggleTodo(i)}
                        className="relative z-10 h-4 w-4 rounded border-amber-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="relative flex-1 text-sm">
                        <AnimatedStrikethrough checked={todoChecked.has(i)} />
                        <span className={todoChecked.has(i) ? "text-gray-400" : "text-gray-700"}>
                          {todo}
                        </span>
                      </span>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>

                <div className="mt-6 flex gap-3">
                  <motion.button
                    onClick={copyTodos}
                    whileTap={prefersReduced ? {} : { scale: 0.97 }}
                    className="flex-1 rounded-lg border border-amber-300 px-4 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
                  >
                    Copy to Clipboard
                  </motion.button>
                  <motion.button
                    onClick={startOver}
                    whileTap={prefersReduced ? {} : { scale: 0.97 }}
                    className="flex-1 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700"
                  >
                    Start Over
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
