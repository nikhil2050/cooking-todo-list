import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import MealCard from "../MealCard";

const mockMeal = {
  name: "Paneer Bhurji",
  prepTime: "15 mins",
  calories: 420,
  steps: ["Chop onions and tomatoes", "Saute with paneer", "Serve hot"],
};

describe("MealCard", () => {
  it("renders the meal name", () => {
    render(<MealCard meal={mockMeal} label="Breakfast" index={0} />);
    expect(screen.getByText("Paneer Bhurji")).toBeInTheDocument();
  });

  it("renders the label", () => {
    render(<MealCard meal={mockMeal} label="Lunch" index={1} />);
    expect(screen.getByText("Lunch")).toBeInTheDocument();
  });

  it("renders prep time and calories", () => {
    render(<MealCard meal={mockMeal} label="Dinner" index={2} />);
    expect(screen.getByText("15 mins")).toBeInTheDocument();
    expect(screen.getByText("420 cal")).toBeInTheDocument();
  });

  it("renders all steps", () => {
    render(<MealCard meal={mockMeal} label="Breakfast" index={0} />);
    for (const step of mockMeal.steps) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }
  });

  it("handles empty steps gracefully", () => {
    const emptySteps = { ...mockMeal, steps: [] };
    render(<MealCard meal={emptySteps} label="Breakfast" index={0} />);
    expect(screen.getByText("Paneer Bhurji")).toBeInTheDocument();
  });
});
