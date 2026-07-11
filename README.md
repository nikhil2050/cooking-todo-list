# Daily Meal Planner

AI-powered meal planning app built with **Next.js 14** (App Router), **Tailwind CSS**, and **Framer Motion**. Generates structured meal plans with budget tracking, grocery lists, and ingredient substitutions using **OpenRouter** (default), **Gemini**, or **Anthropic Claude**.

## Features

- Breakfast, lunch, and dinner suggestions with step-by-step instructions
- Budget analysis with visual progress meter (₹ INR)
- Auto-generated grocery list with estimated costs
- Ingredient substitution suggestions
- Cooking todo list
- Three AI providers: OpenRouter (default), Gemini Free, Anthropic Claude

## Prerequisites

- Node.js 18+
- npm
- API key from [OpenRouter](https://openrouter.ai/) (free tier available), [Google AI Studio](https://aistudio.google.com/) (Gemini free tier), or [Anthropic](https://console.anthropic.com/)

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.local .env.local
# Then edit .env.local and add your API key(s)
```

**.env.local**
```
ANTHROPIC_API_KEY=sk-ant-...
OPENROUTER_API_KEY=sk-or-...
GEMINI_API_KEY=your-gemini-key
```

> Only the key for your chosen provider is required. OpenRouter is the default.

## Run

```bash
# Development server
npm run dev

# Production build
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Select a **day** of the week
2. Set your **budget** in ₹ (Indian Rupees)
3. Enter the **number of people**
4. Add **dietary preferences** (comma-separated, e.g. `vegetarian, high-protein, gluten-free`)
5. Pick an **AI provider** — OpenRouter (default), Gemini Free, or Anthropic Claude
6. Click **Generate Meal Plan**

The app calls the AI and displays:
- Budget analysis with a visual meter
- Breakfast, lunch, and dinner cards (each with prep time, calories, and steps)
- Combined grocery list
- Ingredient substitutions
- Cooking todo list

## Project Structure

```
├── app/
│   ├── api/meal-plan/route.ts   # API route (OpenRouter, Gemini, Anthropic)
│   ├── globals.css              # Tailwind CSS entry
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Main UI
├── components/
│   ├── BudgetMeter.tsx          # Animated budget progress bar
│   ├── GroceryList.tsx          # Grocery list with totals
│   ├── LoadingChef.tsx          # Animated loading state
│   └── MealCard.tsx             # Meal card with steps & calories
├── .env.local                   # Environment variables
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## API

**POST** `/api/meal-plan`

```json
{
  "day": "Monday",
  "budget": 500,
  "dietaryPreferences": ["vegetarian", "high-protein"],
  "peopleCount": 2,
  "provider": "openrouter"
}
```

### Response Schema

```json
{
  "meals": {
    "breakfast": { "name": "...", "prepTime": "15 mins", "calories": 350, "steps": ["..."] },
    "lunch": { "name": "...", "prepTime": "30 mins", "calories": 600, "steps": ["..."] },
    "dinner": { "name": "...", "prepTime": "45 mins", "calories": 700, "steps": ["..."] }
  },
  "groceryList": [{ "item": "...", "quantity": "2 cups", "estimatedCost": 40 }],
  "substitutions": [{ "original": "...", "substitute": "...", "reason": "..." }],
  "budgetAnalysis": { "totalEstimated": 450, "isWithinBudget": true, "savingsTip": "..." },
  "cookingTodoList": ["..."]
}
```

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS 3
- Framer Motion
- Anthropic Claude SDK / Google Generative AI SDK / OpenRouter API
