const allowedStatuses = ["UPCOMING", "ACTIVE", "COMPLETED"];

export const validateTrip = (values) => {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.destination || !values.destination.trim()) {
    errors.destination = "Destination is required.";
  }

  if (!values.startDate) {
    errors.startDate = "Start date is required.";
  }

  if (!values.endDate) {
    errors.endDate = "End date is required.";
  }

  if (values.startDate && values.endDate) {
    const start = new Date(values.startDate);
    const end = new Date(values.endDate);
    if (end < start) {
      errors.endDate = "End date cannot be before start date.";
    }
  }

  const budgetValue = Number(values.budget);
  if (!values.budget || Number.isNaN(budgetValue) || budgetValue <= 0) {
    errors.budget = "Budget must be a positive number.";
  }

  if (!values.description || values.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters.";
  }

  if (!allowedStatuses.includes(values.status)) {
    errors.status = "Status must be UPCOMING, ACTIVE, or COMPLETED.";
  }

  return errors;
};
