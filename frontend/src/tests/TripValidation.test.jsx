import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./test-utils";

describe("Trip form validation", () => {
  it("shows validation messages when required fields are missing", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/trips/new", initialTrips: [] });

    await user.click(screen.getByRole("button", { name: /save trip/i }));

    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/destination is required/i)).toBeInTheDocument();
    expect(screen.getByText(/start date is required/i)).toBeInTheDocument();
    expect(screen.getByText(/end date is required/i)).toBeInTheDocument();
    expect(screen.getByText(/budget must be a positive number/i)).toBeInTheDocument();
    expect(screen.getByText(/description must be at least 10/i)).toBeInTheDocument();
  });
});
