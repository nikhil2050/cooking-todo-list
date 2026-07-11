/**
 * @jest-environment node
 */

import "@testing-library/jest-dom";
import { POST } from "../route";

const VALID_API_KEY = "sk-or-test-key";
const VALID_GEMINI_KEY = "gemini-test-key";

const mockMealPlanResponse = {
  meals: {
    breakfast: { name: "Oats", prepTime: "10 mins", calories: 300, steps: ["Cook oats"] },
    lunch: { name: "Dal Rice", prepTime: "30 mins", calories: 600, steps: ["Cook dal"] },
    dinner: { name: "Paneer", prepTime: "20 mins", calories: 450, steps: ["Cook paneer"] },
  },
  groceryList: [{ item: "Oats", quantity: "1 cup", estimatedCost: 50 }],
  substitutions: [],
  budgetAnalysis: { totalEstimated: 50, isWithinBudget: true, savingsTip: "" },
  cookingTodoList: ["Prep veggies"],
};

function validRequest(overrides = {}) {
  return new Request("http://localhost/api/meal-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      day: "Monday",
      budget: 500,
      dietaryPreferences: ["vegetarian"],
      peopleCount: 2,
      ...overrides,
    }),
  });
}

describe("POST /api/meal-plan", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = {
      ...originalEnv,
      OPENROUTER_API_KEY: VALID_API_KEY,
      GEMINI_API_KEY: VALID_GEMINI_KEY,
    };
    global.fetch = jest.fn();
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  describe("validation", () => {
    it("returns 400 when request body is empty", async () => {
      const req = new Request("http://localhost/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(400);
      expect(body.error).toContain("day must be one of");
    });

    it("returns 400 when day is invalid", async () => {
      const req = validRequest({ day: "Notaday" });
      const res = await POST(req);
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error).toContain("day must be one of");
    });

    it("returns 400 when budget is zero", async () => {
      const req = validRequest({ budget: 0 });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });

    it("returns 400 when peopleCount is zero", async () => {
      const req = validRequest({ peopleCount: 0 });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });

    it("returns 400 when dietaryPreferences is empty", async () => {
      const req = validRequest({ dietaryPreferences: [] });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });
  });

  describe("OpenRouter (default)", () => {
    it("calls OpenRouter by default and returns meal plan", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: JSON.stringify(mockMealPlanResponse) } }],
        }),
      });

      const req = validRequest();
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body.meals.breakfast.name).toBe("Oats");
      expect(body.budgetAnalysis.isWithinBudget).toBe(true);
      expect(body.groceryList).toHaveLength(1);
      expect(body.cookingTodoList).toContain("Prep veggies");
    });

    it("passes provider flag as 'openrouter' explicitly", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: JSON.stringify(mockMealPlanResponse) } }],
        }),
      });

      const req = validRequest({ provider: "openrouter" });
      const res = await POST(req);

      expect(res.status).toBe(200);
      expect(global.fetch).toHaveBeenCalledWith(
        "https://openrouter.ai/api/v1/chat/completions",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            Authorization: `Bearer ${VALID_API_KEY}`,
          }),
        })
      );
    });

    it("returns 500 when OpenRouter API call fails", async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error("Network error"));

      const req = validRequest();
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(500);
      expect(body.error).toBe("Network error");
    });

    it("returns 500 when OpenRouter returns non-ok status", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 429,
        text: async () => "Rate limited",
      });

      const req = validRequest();
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(500);
      expect(body.error).toContain("OpenRouter API error (429)");
    });
  });

  describe("Gemini", () => {
    it("calls Gemini and returns meal plan", async () => {
      const mockGenerateContent = jest.fn().mockResolvedValue({
        response: { text: () => JSON.stringify(mockMealPlanResponse) },
      });

      jest.mock("@google/generative-ai", () => ({
        GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
          getGenerativeModel: () => ({
            generateContent: mockGenerateContent,
          }),
        })),
      }));

      const req = validRequest({ provider: "gemini" });
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body.meals.breakfast.name).toBe("Oats");
      expect(body.groceryList).toHaveLength(1);
    });

    it("returns 500 when Gemini is missing API key", async () => {
      process.env.GEMINI_API_KEY = "";

      const req = validRequest({ provider: "gemini" });
      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(500);
      expect(body.error).toContain("GEMINI_API_KEY is not configured");
    });
  });
});
