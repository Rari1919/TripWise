import { screen } from "@testing-library/react";
import { renderApp } from "./test-utils";
import { initialTrips } from "../data/initialTrips";

describe("TripDetailPage", () => {
  it("shows full details for a trip", () => {
    renderApp({ route: "/trips/1" });

    expect(screen.getByRole("heading", { name: initialTrips[0].name })).toBeInTheDocument();
    expect(screen.getByText(initialTrips[0].destination)).toBeInTheDocument();
    expect(screen.getByText(initialTrips[0].description)).toBeInTheDocument();
  });
});
