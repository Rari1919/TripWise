import { Link, useNavigate, useParams } from "react-router-dom";
import TripForm from "../components/TripForm";
import { useTrips } from "../context/TripsContext";
import "../styles/form-page.css";

function TripEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTripById, updateTrip } = useTrips();

  const tripId = Number(id);
  const trip = getTripById(tripId);

  if (!trip) {
    return (
      <section className="form-page">
        <div className="form-header">
          <h2>Trip not found</h2>
          <p>We could not locate that trip to edit it.</p>
          <Link className="button secondary" to="/trips">
            Back to Trips
          </Link>
        </div>
      </section>
    );
  }

  const handleSubmit = (values) => {
    updateTrip(trip.id, values);
    navigate(`/trips/${trip.id}`);
  };

  return (
    <section className="form-page">
      <div className="form-header">
        <h2>Edit Trip</h2>
        <p>Update the details for this trip.</p>
      </div>
      <TripForm
        initialValues={trip}
        submitLabel="Save Changes"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/trips/${trip.id}`)}
      />
    </section>
  );
}

export default TripEditPage;
