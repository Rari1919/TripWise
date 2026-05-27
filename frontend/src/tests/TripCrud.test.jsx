import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./test-utils";

const singleTrip = [
  {
    id: 1,
    name: "Test Trip",
    destination: "Test City",
    startDate: "2026-04-01",
    endDate: "2026-04-05",
    budget: 500,
    status: "UPCOMING",
    description: "This is a test trip for editing."
  }
];

describe("Trip CRUD flows", () => {
  it("creates a new trip", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/trips/new", initialTrips: [] });

    await user.type(screen.getByLabelText(/name/i), "Weekend Escape");
    await user.type(screen.getByLabelText(/destination/i), "Vienna");
    await user.type(screen.getByLabelText(/start date/i), "2026-08-01");
    await user.type(screen.getByLabelText(/end date/i), "2026-08-03");
    await user.type(screen.getByLabelText(/budget/i), "900");
    await user.selectOptions(screen.getByLabelText(/status/i), "ACTIVE");
    await user.type(
      screen.getByLabelText(/description/i),
      "A short and focused weekend getaway."
    );

    await user.click(screen.getByRole("button", { name: /save trip/i }));
    expect(await screen.findByText(/weekend escape/i)).toBeInTheDocument();
  });

  it("edits an existing trip", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/trips/1/edit", initialTrips: singleTrip });

    const nameInput = screen.getByLabelText(/name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Updated Trip Name");

    await user.click(screen.getByRole("button", { name: /save changes/i }));
    expect(
      await screen.findByRole("heading", { name: /updated trip name/i })
    ).toBeInTheDocument();
  });

  it("deletes a trip from the list", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/trips", initialTrips: singleTrip });

    await user.click(screen.getByRole("button", { name: /delete/i }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: /^delete$/i }));

    expect(await screen.findByText(/no trips yet/i)).toBeInTheDocument();
  });
});
