import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import BudgetMeter from "../BudgetMeter";

const withinBudget = {
  totalEstimated: 300,
  isWithinBudget: true,
  savingsTip: "Buy seasonal veggies to save more.",
};

const overBudget = {
  totalEstimated: 600,
  isWithinBudget: false,
  savingsTip: "Try swapping paneer for tofu.",
};

describe("BudgetMeter", () => {
  it("displays total and budget amounts", () => {
    render(<BudgetMeter budgetAnalysis={withinBudget} budget={500} />);
    expect(screen.getByText("₹300.00 / ₹500.00")).toBeInTheDocument();
  });

  it("shows remaining amount when within budget", () => {
    render(<BudgetMeter budgetAnalysis={withinBudget} budget={500} />);
    expect(screen.getByText("₹200.00 remaining")).toBeInTheDocument();
  });

  it("shows overage when over budget", () => {
    render(<BudgetMeter budgetAnalysis={overBudget} budget={500} />);
    expect(screen.getByText("Over by ₹100.00")).toBeInTheDocument();
  });

  it("displays the savings tip", () => {
    render(<BudgetMeter budgetAnalysis={withinBudget} budget={500} />);
    expect(
      screen.getByText("Buy seasonal veggies to save more.")
    ).toBeInTheDocument();
  });

  it("handles exact budget (zero remaining)", () => {
    const exact = { ...withinBudget, totalEstimated: 500 };
    render(<BudgetMeter budgetAnalysis={exact} budget={500} />);
    expect(screen.getByText("₹0.00 remaining")).toBeInTheDocument();
  });
});
