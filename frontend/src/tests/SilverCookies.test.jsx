import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp } from "./test-utils";

const clearCookies = () => {
  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0]?.trim();
    if (name) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  });
};

describe("Silver cookie behavior", () => {
  beforeEach(() => {
    clearCookies();
  });

  it("stores preferred status in cookie", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/trips" });

    await user.selectOptions(
      screen.getByLabelText(/default status for new trips/i),
      "COMPLETED"
    );

    expect(document.cookie).toContain("tw_pref_status=COMPLETED");
  });

  it("uses preferred status cookie as default in create form", () => {
    document.cookie = "tw_pref_status=ACTIVE; path=/";
    renderApp({ route: "/trips/new" });

    const statusSelect = screen.getByLabelText(/status/i);
    expect(statusSelect).toHaveValue("ACTIVE");
  });

  it("shows activity info based on cookies", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/trips/new", initialTrips: [] });

    await user.type(screen.getByLabelText(/name/i), "Cookie Demo");
    await user.type(screen.getByLabelText(/destination/i), "Prague");
    await user.type(screen.getByLabelText(/start date/i), "2026-10-03");
    await user.type(screen.getByLabelText(/end date/i), "2026-10-07");
    await user.type(screen.getByLabelText(/budget/i), "1100");
    await user.type(
      screen.getByLabelText(/description/i),
      "Silver cookie tracking validation flow."
    );

    await user.click(screen.getByRole("button", { name: /save trip/i }));
    expect(await screen.findByText(/last action:/i)).toBeInTheDocument();
    expect(screen.getByText(/created a trip/i)).toBeInTheDocument();
  });
});
