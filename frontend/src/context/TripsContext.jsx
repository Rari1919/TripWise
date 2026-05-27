import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { tripsApi } from "../api/tripsApi";
import { useAuth } from "./AuthContext";
import { initialTrips } from "../data/initialTrips";
import { generateFakeTripsPayload } from "../utils/fakeTripFactory";
import { getCookie, setCookie } from "../utils/cookies";

const TripsContext = createContext(null);
const TRIPS_STORAGE_KEY = "tw_trips_state_v1";

const allowedStatuses = ["UPCOMING", "ACTIVE", "COMPLETED"];

const getInitialPreferredStatus = () => {
  const cookieStatus = getCookie("tw_pref_status");
  if (allowedStatuses.includes(cookieStatus)) {
    return cookieStatus;
  }
  return "UPCOMING";
};

const getNextId = (trips) => {
  if (!trips.length) {
    return 1;
  }
  return Math.max(...trips.map((trip) => trip.id)) + 1;
};

const tripsReducer = (state, action) => {
  switch (action.type) {
    case "REPLACE_TRIPS": {
      return {
        trips: action.payload
      };
    }
    case "ADD_TRIP": {
      const nextId = action.payload.id ?? getNextId(state.trips);
      return {
        trips: [...state.trips, { ...action.payload, id: nextId }]
      };
    }
    case "ADD_TRIPS_BATCH": {
      let id = getNextId(state.trips);
      const tripsToAdd = action.payload.map((trip) => {
        const nextTrip = { ...trip, id: trip.id ?? id };
        id += 1;
        return nextTrip;
      });

      return {
        trips: [...state.trips, ...tripsToAdd]
      };
    }
    case "UPDATE_TRIP": {
      const { id, updates } = action.payload;
      return {
        trips: state.trips.map((trip) =>
          trip.id === id ? { ...trip, ...updates } : trip
        )
      };
    }
    case "DELETE_TRIP": {
      const id = action.payload;
      return {
        trips: state.trips.filter((trip) => trip.id !== id)
      };
    }
    default:
      return state;
  }
};

const readStoredTrips = () => {
  if (typeof window === "undefined" || !window.localStorage) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(TRIPS_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

const initState = (seedTrips, usePersistence) => {
  const storedTrips = usePersistence ? readStoredTrips() : null;
  return {
    trips: storedTrips ?? [...seedTrips]
  };
};

const logActivity = (action) => {
  setCookie("tw_last_action", action);
  setCookie("tw_last_activity", new Date().toISOString());
};

export function TripsProvider({ children, initialTrips: seedTripsProp }) {
  const { token } = useAuth();
  const seedTrips = seedTripsProp ?? initialTrips;
  const usePersistence = seedTripsProp === undefined;
  const useServerSync = seedTripsProp === undefined;
  const [state, dispatch] = useReducer(
    tripsReducer,
    { seedTrips, usePersistence },
    ({ seedTrips: trips, usePersistence: shouldPersist }) =>
      initState(trips, shouldPersist)
  );
  const [preferredStatus, setPreferredStatusState] = useState(getInitialPreferredStatus);
  const canSyncWithServer = () =>
    useServerSync && typeof navigator !== "undefined" && navigator.onLine && token;

  useEffect(() => {
    if (!useServerSync || !navigator.onLine || !token) {
      return;
    }

    tripsApi
      .listTrips()
      .then((trips) => {
        dispatch({ type: "REPLACE_TRIPS", payload: trips });
      })
      .catch(() => {
        // The local cache keeps the app usable when the API is temporarily unavailable.
      });
  }, [useServerSync, token]);

  useEffect(() => {
    if (!usePersistence || typeof window === "undefined" || !window.localStorage) {
      return;
    }

    try {
      window.localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(state.trips));
    } catch {
      // Ignore persistence errors and keep app usable in memory.
    }
  }, [state.trips, usePersistence]);

  const addTrip = async (tripData) => {
    if (canSyncWithServer()) {
      const createdTrip = await tripsApi.createTrip(tripData);
      dispatch({ type: "ADD_TRIP", payload: createdTrip });
      logActivity("Created a trip");
      return createdTrip;
    }

    dispatch({ type: "ADD_TRIP", payload: tripData });
    logActivity("Created a trip");
    return tripData;
  };

  const updateTrip = async (id, updates) => {
    if (canSyncWithServer()) {
      const updatedTrip = await tripsApi.updateTrip(id, updates);
      dispatch({ type: "UPDATE_TRIP", payload: { id, updates: updatedTrip } });
      logActivity("Updated a trip");
      return updatedTrip;
    }

    dispatch({ type: "UPDATE_TRIP", payload: { id, updates } });
    logActivity("Updated a trip");
    return { id, ...updates };
  };

  const deleteTrip = async (id) => {
    if (canSyncWithServer()) {
      await tripsApi.deleteTrip(id);
      dispatch({ type: "DELETE_TRIP", payload: id });
      logActivity("Deleted a trip");
      return true;
    }

    dispatch({ type: "DELETE_TRIP", payload: id });
    logActivity("Deleted a trip");
    return true;
  };

  const generateFakeTrips = async (count = 5) => {
    const payload = generateFakeTripsPayload(count);

    if (canSyncWithServer()) {
      const createdTrips = await Promise.all(payload.map((trip) => tripsApi.createTrip(trip)));
      dispatch({ type: "ADD_TRIPS_BATCH", payload: createdTrips });
      logActivity(`Generated ${count} fake trips`);
      return createdTrips;
    }

    dispatch({ type: "ADD_TRIPS_BATCH", payload });
    logActivity(`Generated ${count} fake trips`);
    return payload;
  };

  const getTripById = (id) => state.trips.find((trip) => trip.id === id);

  const setPreferredStatus = (status) => {
    if (!allowedStatuses.includes(status)) {
      return;
    }
    setPreferredStatusState(status);
    setCookie("tw_pref_status", status);
  };

  const value = useMemo(
    () => ({
      trips: state.trips,
      preferredStatus,
      addTrip,
      updateTrip,
      deleteTrip,
      generateFakeTrips,
      getTripById,
      setPreferredStatus
    }),
    [state.trips, preferredStatus, token]
  );

  return <TripsContext.Provider value={value}>{children}</TripsContext.Provider>;
}

export const useTrips = () => {
  const context = useContext(TripsContext);
  if (!context) {
    throw new Error("useTrips must be used within TripsProvider");
  }
  return context;
};
