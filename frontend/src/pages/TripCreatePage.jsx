import { useNavigate } from "react-router-dom";
import TripForm from "../components/TripForm";
import { useTrips } from "../context/TripsContext";
import "../styles/form-page.css";

function TripCreatePage() {
  const navigate = useNavigate();
  const { addTrip } = useTrips();

  const handleSubmit = (values) => {
    addTrip(values);
    navigate("/trips");
  };

  return (
    <section className="form-page">
      <div className="form-header">
        <h2>Create Trip</h2>
        <p>Add a new trip with all the required details.</p>
      </div>
      <TripForm
        submitLabel="Save Trip"
        onSubmit={handleSubmit}
        onCancel={() => navigate("/trips")}
      />
    </section>
  );
}

export default TripCreatePage;
