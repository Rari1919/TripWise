const allowedStatuses = ["UPCOMING", "ACTIVE", "COMPLETED"];

const parseBudget = (value) => {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string") {
    return Number(value);
  }
  return NaN;
};

export const validateTrip = (payload) => {
  const errors = {};

  if (!payload.name || !payload.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!payload.destination || !payload.destination.trim()) {
    errors.destination = "Destination is required.";
  }

  if (!payload.startDate) {
    errors.startDate = "Start date is required.";
  }

  if (!payload.endDate) {
    errors.endDate = "End date is required.";
  }

  if (payload.startDate && payload.endDate) {
    const start = new Date(payload.startDate);
    const end = new Date(payload.endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      errors.endDate = "Dates must be valid ISO date strings.";
    } else if (end < start) {
      errors.endDate = "End date cannot be before start date.";
    }
  }

  const budget = parseBudget(payload.budget);
  if (Number.isNaN(budget) || budget <= 0) {
    errors.budget = "Budget must be a positive number.";
  }

  if (!payload.description || payload.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters.";
  }

  if (!allowedStatuses.includes(payload.status)) {
    errors.status = "Status must be UPCOMING, ACTIVE, or COMPLETED.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const normalizeTripPayload = (payload) => ({
  name: payload.name.trim(),
  destination: payload.destination.trim(),
  startDate: payload.startDate,
  endDate: payload.endDate,
  budget: Number(payload.budget),
  status: payload.status,
  description: payload.description.trim()
});
