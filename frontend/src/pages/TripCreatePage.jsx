import { useNavigate } from "react-router-dom";
import { useState } from "react";
import TripForm from "../components/TripForm";
import { useTrips } from "../context/TripsContext";
import "../styles/form-page.css";

function TripCreatePage() {
  const navigate = useNavigate();
  const { addTrip } = useTrips();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (values) => {
    setError("");
    setIsSaving(true);

    try {
      await addTrip(values);
      navigate("/trips");
    } catch (saveError) {
      setError(saveError.message || "Could not save this trip.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="form-page">
      <div className="form-header">
        <h2>Create Trip</h2>
        <p>Add a new trip with all the required details.</p>
      </div>
      {error && <p className="error-text">{error}</p>}
      <TripForm
        submitLabel={isSaving ? "Saving..." : "Save Trip"}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/trips")}
      />
    </section>
  );
}

export default TripCreatePage;
