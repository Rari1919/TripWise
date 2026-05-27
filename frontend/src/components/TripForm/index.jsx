import { useState } from "react";
import { useTrips } from "../../context/TripsContext";
import { validateTrip } from "../../utils/validation";
import "./TripForm.css";

const defaultValues = {
  name: "",
  destination: "",
  startDate: "",
  endDate: "",
  budget: "",
  status: "UPCOMING",
  description: ""
};

function TripForm({ initialValues, onSubmit, onCancel, submitLabel }) {
  const { preferredStatus } = useTrips();
  const baseValues = { ...defaultValues, status: preferredStatus || "UPCOMING" };
  const [values, setValues] = useState({ ...baseValues, ...initialValues });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateTrip(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      onSubmit({
        ...values,
        name: values.name.trim(),
        destination: values.destination.trim(),
        description: values.description.trim(),
        budget: Number(values.budget)
      });
    }
  };

  return (
    <form className="trip-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label className="form-field">
          <span>Name</span>
          <input
            name="name"
            value={values.name}
            onChange={handleChange}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name && (
            <span id="name-error" className="error-text">
              {errors.name}
            </span>
          )}
        </label>

        <label className="form-field">
          <span>Destination</span>
          <input
            name="destination"
            value={values.destination}
            onChange={handleChange}
            aria-invalid={Boolean(errors.destination)}
            aria-describedby={errors.destination ? "destination-error" : undefined}
          />
          {errors.destination && (
            <span id="destination-error" className="error-text">
              {errors.destination}
            </span>
          )}
        </label>

        <label className="form-field">
          <span>Start Date</span>
          <input
            type="date"
            name="startDate"
            value={values.startDate}
            onChange={handleChange}
            aria-invalid={Boolean(errors.startDate)}
            aria-describedby={errors.startDate ? "startDate-error" : undefined}
          />
          {errors.startDate && (
            <span id="startDate-error" className="error-text">
              {errors.startDate}
            </span>
          )}
        </label>

        <label className="form-field">
          <span>End Date</span>
          <input
            type="date"
            name="endDate"
            value={values.endDate}
            onChange={handleChange}
            aria-invalid={Boolean(errors.endDate)}
            aria-describedby={errors.endDate ? "endDate-error" : undefined}
          />
          {errors.endDate && (
            <span id="endDate-error" className="error-text">
              {errors.endDate}
            </span>
          )}
        </label>

        <label className="form-field">
          <span>Budget</span>
          <input
            type="number"
            name="budget"
            min="0"
            step="0.01"
            value={values.budget}
            onChange={handleChange}
            aria-invalid={Boolean(errors.budget)}
            aria-describedby={errors.budget ? "budget-error" : undefined}
          />
          {errors.budget && (
            <span id="budget-error" className="error-text">
              {errors.budget}
            </span>
          )}
        </label>

        <label className="form-field">
          <span>Status</span>
          <select
            name="status"
            value={values.status}
            onChange={handleChange}
            aria-invalid={Boolean(errors.status)}
            aria-describedby={errors.status ? "status-error" : undefined}
          >
            <option value="UPCOMING">UPCOMING</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
          {errors.status && (
            <span id="status-error" className="error-text">
              {errors.status}
            </span>
          )}
        </label>
      </div>

      <label className="form-field full">
        <span>Description</span>
        <textarea
          name="description"
          rows="4"
          value={values.description}
          onChange={handleChange}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "description-error" : undefined}
        />
        {errors.description && (
          <span id="description-error" className="error-text">
            {errors.description}
          </span>
        )}
      </label>

      <div className="form-actions">
        <button className="button secondary" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="button primary" type="submit">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export default TripForm;
