import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/AuthContext";
import { useTrips } from "../context/TripsContext";
import { formatCurrency, formatDate } from "../utils/formatters";
import "../styles/detail.css";

function TripDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTripById, deleteTrip } = useTrips();
  const { user, hasPermission } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const tripId = Number(id);
  const trip = getTripById(tripId);

  if (!trip) {
    return (
      <section className="detail-page">
        <div className="detail-card">
          <h2>Trip not found</h2>
          <p>The trip you are looking for does not exist.</p>
          <Link className="button secondary" to="/trips">
            Back to Trips
          </Link>
        </div>
      </section>
    );
  }

  const handleDelete = async () => {
    setDeleteError("");
    try {
      await deleteTrip(trip.id);
      navigate("/trips");
    } catch (error) {
      setDeleteError(error.message || "Could not delete this trip.");
      setConfirmOpen(false);
    }
  };
  const canDelete = !user || hasPermission("TRIP_DELETE");

  return (
    <section className="detail-page">
      <div className="detail-card">
        <div className="detail-header">
          <div>
            <h2>{trip.name}</h2>
            <p className="detail-destination">{trip.destination}</p>
          </div>
        </div>

        <dl className="detail-grid">
          <div>
            <dt>Start Date</dt>
            <dd>{formatDate(trip.startDate)}</dd>
          </div>
          <div>
            <dt>End Date</dt>
            <dd>{formatDate(trip.endDate)}</dd>
          </div>
          <div>
            <dt>Budget</dt>
            <dd>{formatCurrency(trip.budget)}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={`status-pill status-${trip.status.toLowerCase()}`}>
                {trip.status}
              </span>
            </dd>
          </div>
          <div className="detail-full">
            <dt>Description</dt>
            <dd>{trip.description}</dd>
          </div>
        </dl>

        <div className="detail-actions">
          <Link className="button secondary" to="/trips">
            Back
          </Link>
          <Link className="button ghost" to={`/trips/${trip.id}/edit`}>
            Edit
          </Link>
          {canDelete && (
            <button
              className="button danger"
              type="button"
              onClick={() => setConfirmOpen(true)}
            >
              Delete
            </button>
          )}
        </div>
        {deleteError && <p className="error-text">{deleteError}</p>}
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete trip?"
        message={`Are you sure you want to delete "${trip.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}

export default TripDetailPage;
