import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./test-utils";
import { initialTrips } from "../data/initialTrips";

describe("TripsPage", () => {
  it("renders the trips table with initial data", () => {
    renderApp({ route: "/trips" });

    expect(screen.getByRole("columnheader", { name: /name/i })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /destination/i })).toBeInTheDocument();
    expect(screen.getByText(initialTrips[0].name)).toBeInTheDocument();
  });

  it("paginates trips with 5 items per page", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/trips" });

    const rows = screen.getAllByRole("row");
    expect(rows).toHaveLength(6);

    expect(screen.queryByText(initialTrips[6].name)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.getByText(initialTrips[6].name)).toBeInTheDocument();
  });

  it("generates faker trips when button is pressed", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/trips" });

    expect(screen.queryByRole("button", { name: "3" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /generate fake trips/i }));

    expect(await screen.findByRole("button", { name: "3" })).toBeInTheDocument();
    expect(screen.getByText(/generated 5 fake trips/i)).toBeInTheDocument();
  });
});
