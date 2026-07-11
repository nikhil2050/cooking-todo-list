import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import LoadingChef from "../LoadingChef";

describe("LoadingChef", () => {
  it("renders the loading message", () => {
    render(<LoadingChef />);
    expect(screen.getByText("Planning your meals...")).toBeInTheDocument();
  });

  it("renders inside a container", () => {
    const { container } = render(<LoadingChef />);
    expect(container.firstChild).toBeInTheDocument();
  });
});
