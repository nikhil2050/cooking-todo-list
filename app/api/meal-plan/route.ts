import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are a personal sous-chef and meal planner. Given the user's day schedule, 
budget in INR, dietary preferences, and number of people, generate a structured 
meal plan. Respond ONLY in JSON with this exact schema:
{
  "meals": {
    "breakfast": { "name": string, "prepTime": string, "calories": number, "steps": string[] },
    "lunch": { "name": string, "prepTime": string, "calories": number, "steps": string[] },
    "dinner": { "name": string, "prepTime": string, "calories": number, "steps": string[] }
  },
  "groceryList": [{ "item": string, "quantity": string, "estimatedCost": number }],
  "substitutions": [{ "original": string, "substitute": string, "reason": string }],
  "budgetAnalysis": { "totalEstimated": number, "isWithinBudget": boolean, "savingsTip": string },
  "cookingTodoList": string[]
}`;

const VALID_DAYS = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
];

function validateInput(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return "Request body must be a JSON object";
  }

  const { day, budget, dietaryPreferences, peopleCount } = body as Record<string, unknown>;

  if (!day || typeof day !== "string" || !VALID_DAYS.includes(day)) {
    return `day must be one of: ${VALID_DAYS.join(", ")}`;
  }

  if (!budget || typeof budget !== "number" || budget <= 0 || budget > 100000) {
    return "budget must be a number between 1 and 100000";
  }

  if (
    !dietaryPreferences ||
    !Array.isArray(dietaryPreferences) ||
    dietaryPreferences.length === 0 ||
    !dietaryPreferences.every((p) => typeof p === "string")
  ) {
    return "dietaryPreferences must be a non-empty array of strings";
  }

  if (
    !peopleCount ||
    typeof peopleCount !== "number" ||
    !Number.isInteger(peopleCount) ||
    peopleCount < 1 ||
    peopleCount > 50
  ) {
    return "peopleCount must be an integer between 1 and 50";
  }

  return null;
}

function sanitizePrompt(text: string): string {
  return text.replace(/[\u0000-\u001F\u007F-\u009F]/g, "").trim();
}

async function callAnthropic(
  day: string,
  budget: number,
  dietaryPreferences: string[],
  peopleCount: number
) {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const anthropic = new Anthropic({ apiKey });

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: sanitizePrompt(
          `Plan meals for ${day}. Budget: ₹${budget}. Dietary preferences: ${dietaryPreferences.join(", ")}. People: ${peopleCount}.`
        ),
      },
    ],
  });

  const content = message.content[0];
  const text = content.type === "text" ? content.text : "";
  return JSON.parse(text);
}

async function callGemini(
  day: string,
  budget: number,
  dietaryPreferences: string[],
  peopleCount: number
) {
  const { GoogleGenerativeAI } = await import("@google/generative-ai");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    systemInstruction: SYSTEM_PROMPT,
  });

  const result = await model.generateContent(
    sanitizePrompt(
      `Plan meals for ${day}. Budget: ₹${budget}. Dietary preferences: ${dietaryPreferences.join(", ")}. People: ${peopleCount}.`
    )
  );

  const text = result.response.text();
  return JSON.parse(text);
}

async function callOpenRouter(
  day: string,
  budget: number,
  dietaryPreferences: string[],
  peopleCount: number
) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.3-70b-instruct:free",
      max_tokens: 2048,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: sanitizePrompt(
            `Plan meals for ${day}. Budget: ₹${budget}. Dietary preferences: ${dietaryPreferences.join(", ")}. People: ${peopleCount}.`
          ),
        },
      ],
    }),
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    throw new Error(`OpenRouter API error (${res.status}): ${errorText}`);
  }

  const json = await res.json();
  const text = json.choices?.[0]?.message?.content ?? "";
  return JSON.parse(text);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validationError = validateInput(body);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const { day, budget, dietaryPreferences, peopleCount, provider } = body as {
      day: string;
      budget: number;
      dietaryPreferences: string[];
      peopleCount: number;
      provider?: string;
    };

    const validProviders = ["openrouter", "anthropic", "gemini"] as const;
    const useProvider = validProviders.includes(provider as typeof validProviders[number])
      ? (provider as typeof validProviders[number])
      : "openrouter";

    let data: unknown;

    if (useProvider === "anthropic") {
      data = await callAnthropic(day, budget, dietaryPreferences, peopleCount);
    } else if (useProvider === "gemini") {
      data = await callGemini(day, budget, dietaryPreferences, peopleCount);
    } else {
      data = await callOpenRouter(day, budget, dietaryPreferences, peopleCount);
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Failed to generate meal plan";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
