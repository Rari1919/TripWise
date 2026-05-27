import { screen } from "@testing-library/react";
import { renderApp } from "./test-utils";

describe("HomePage", () => {
  it("renders the branding and call to action", () => {
    renderApp({ route: "/" });

    expect(screen.getByRole("heading", { name: /tripwise/i })).toBeInTheDocument();
    expect(screen.getByText(/plan every step/i)).toBeInTheDocument();
    expect(screen.getByText(/keep all your trip details organized/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view trips/i })).toBeInTheDocument();
  });
});
