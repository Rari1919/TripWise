import * as store from "../repository/tripsRepository.js";
import { normalizeTripPayload, validateTrip } from "../validation/tripValidation.js";

const asPositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return fallback;
  }
  return parsed;
};

export const getTripsPage = async ({
  page = 1,
  limit = 5,
  status,
  destination,
  search
}) => {
  const resolvedPage = asPositiveInt(page, 1);
  const resolvedLimit = asPositiveInt(limit, 5);
  const firstOffset = (resolvedPage - 1) * resolvedLimit;
  const firstPage = await store.listTrips({
    limit: resolvedLimit,
    offset: firstOffset,
    filters: { status, destination, search }
  });

  const totalItems = firstPage.count;
  const totalPages = Math.max(1, Math.ceil(totalItems / resolvedLimit));
  const safePage = Math.min(resolvedPage, totalPages);
  const pageData =
    safePage === resolvedPage
      ? firstPage
      : await store.listTrips({
          limit: resolvedLimit,
          offset: (safePage - 1) * resolvedLimit,
          filters: { status, destination, search }
        });

  return {
    items: pageData.rows,
    pagination: {
      page: safePage,
      limit: resolvedLimit,
      totalItems,
      totalPages
    }
  };
};

export const getTrip = (id) => store.getTripById(id);

export const addTrip = async (payload) => {
  const validation = validateTrip(payload);
  if (!validation.isValid) {
    return { ok: false, errors: validation.errors };
  }
  const created = await store.createTrip(normalizeTripPayload(payload));
  return { ok: true, value: created };
};

export const editTrip = async (id, payload) => {
  const validation = validateTrip(payload);
  if (!validation.isValid) {
    return { ok: false, errors: validation.errors };
  }

  const updated = await store.updateTrip(id, normalizeTripPayload(payload));
  if (!updated) {
    return { ok: false, notFound: true };
  }
  return { ok: true, value: updated };
};

export const removeTrip = (id) => store.deleteTrip(id);

export const getTripStatistics = () => store.getStats();

export const resetTrips = store.resetStore;
