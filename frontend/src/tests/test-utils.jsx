import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { AuthProvider } from "../context/AuthContext";
import { TripsProvider } from "../context/TripsContext";

export const renderApp = ({ route = "/", initialTrips } = {}) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <TripsProvider initialTrips={initialTrips}>
          <App />
        </TripsProvider>
      </AuthProvider>
    </MemoryRouter>
  );

export const renderWithProviders = (ui, { route = "/", initialTrips } = {}) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <TripsProvider initialTrips={initialTrips}>{ui}</TripsProvider>
      </AuthProvider>
    </MemoryRouter>
  );
