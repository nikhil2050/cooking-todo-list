import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import GroceryList from "../GroceryList";

const mockItems = [
  { item: "Paneer", quantity: "500g", estimatedCost: 120 },
  { item: "Onions", quantity: "3", estimatedCost: 30 },
  { item: "Tomatoes", quantity: "4", estimatedCost: 40 },
];

describe("GroceryList", () => {
  it("renders all grocery items with quantities", () => {
    render(<GroceryList items={mockItems} />);
    expect(screen.getByText("500g Paneer")).toBeInTheDocument();
    expect(screen.getByText("3 Onions")).toBeInTheDocument();
    expect(screen.getByText("4 Tomatoes")).toBeInTheDocument();
  });

  it("displays estimated costs in INR", () => {
    render(<GroceryList items={mockItems} />);
    expect(screen.getByText("₹120.00")).toBeInTheDocument();
    expect(screen.getByText("₹30.00")).toBeInTheDocument();
    expect(screen.getByText("₹40.00")).toBeInTheDocument();
  });

  it("calculates and displays the total", () => {
    render(<GroceryList items={mockItems} />);
    expect(screen.getByText("₹190.00")).toBeInTheDocument();
  });

  it("renders the heading", () => {
    render(<GroceryList items={mockItems} />);
    expect(screen.getByText("Grocery List")).toBeInTheDocument();
  });

  it("handles empty list", () => {
    render(<GroceryList items={[]} />);
    expect(screen.getByText("Grocery List")).toBeInTheDocument();
    expect(screen.getByText("₹0.00")).toBeInTheDocument();
  });
});
