import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import TripTable from "../components/TripTable";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/AuthContext";
import { useTrips } from "../context/TripsContext";
import { getCookie } from "../utils/cookies";
import { formatCurrency } from "../utils/formatters";
import "../styles/trips.css";

const ITEMS_PER_PAGE = 5;

const readActivityInfo = () => ({
  lastActivity: getCookie("tw_last_activity"),
  lastAction: getCookie("tw_last_action"),
  lastRoute: getCookie("tw_last_route")
});

const formatActivity = (value) => {
  if (!value) {
    return "Not recorded yet";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
};

function TripsPage() {
  const { trips, deleteTrip, preferredStatus, setPreferredStatus, generateFakeTrips } =
    useTrips();
  const { user, hasPermission } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [tripToDelete, setTripToDelete] = useState(null);
  const [actionError, setActionError] = useState("");
  const [activityInfo, setActivityInfo] = useState(readActivityInfo);

  const totalPages = Math.max(1, Math.ceil(trips.length / ITEMS_PER_PAGE));

  const tripStats = useMemo(() => {
    const totalBudget = trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0);
    const activeTrips = trips.filter((trip) => trip.status === "ACTIVE").length;
    const completedTrips = trips.filter((trip) => trip.status === "COMPLETED").length;
    const nextTrip = [...trips]
      .filter((trip) => trip.status !== "COMPLETED")
      .sort((first, second) => new Date(first.startDate) - new Date(second.startDate))[0];

    return {
      activeTrips,
      completedTrips,
      nextDestination: nextTrip?.destination || "Ready to plan",
      totalBudget
    };
  }, [trips]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    setActivityInfo(readActivityInfo());
  }, [trips, currentPage, preferredStatus]);

  const paginatedTrips = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return trips.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [currentPage, trips]);

  const handleDeleteRequest = (trip) => {
    setTripToDelete(trip);
  };

  const confirmDelete = async () => {
    if (tripToDelete) {
      setActionError("");
      try {
        await deleteTrip(tripToDelete.id);
        setTripToDelete(null);
      } catch (deleteError) {
        setActionError(deleteError.message || "Could not delete this trip.");
      }
    }
  };

  const handleGenerateFakeTrips = async () => {
    setActionError("");
    try {
      await generateFakeTrips(5);
    } catch (generateError) {
      setActionError(generateError.message || "Could not generate trips.");
    }
  };

  return (
    <section className="trips-page">
      <div className="page-header page-header--hero">
        <div>
          <span className="section-kicker">Travel board</span>
          <h2>Trips</h2>
          <p>Manage all your upcoming, active, and completed trips.</p>
        </div>
        <div className="page-header-actions">
          <button
            className="button secondary"
            type="button"
            onClick={handleGenerateFakeTrips}
          >
            Generate Fake Trips
          </button>
          <Link className="button primary" to="/trips/new">
            Add Trip
          </Link>
        </div>
      </div>

      <div className="stats-grid" aria-label="Trip summary">
        <article className="stat-card stat-card--teal">
          <span>Total trips</span>
          <strong>{trips.length}</strong>
          <small>Across every itinerary</small>
        </article>
        <article className="stat-card stat-card--coral">
          <span>Active now</span>
          <strong>{tripStats.activeTrips}</strong>
          <small>{tripStats.nextDestination}</small>
        </article>
        <article className="stat-card stat-card--sky">
          <span>Planned budget</span>
          <strong>{formatCurrency(tripStats.totalBudget)}</strong>
          <small>{tripStats.completedTrips} completed trips</small>
        </article>
      </div>

      {actionError && <p className="error-text">{actionError}</p>}

      <div className="info-panel">
        <div className="info-card">
          <h3>Activity</h3>
          <p>
            <strong>Last activity:</strong> {formatActivity(activityInfo.lastActivity)}
          </p>
          <p>
            <strong>Last action:</strong> {activityInfo.lastAction || "None yet"}
          </p>
          <p>
            <strong>Last route:</strong> {activityInfo.lastRoute || "/"}
          </p>
        </div>
        <div className="info-card">
          <h3>Preference</h3>
          <label className="pref-field">
            <span>Default status for new trips</span>
            <select
              value={preferredStatus}
              onChange={(event) => setPreferredStatus(event.target.value)}
            >
              <option value="UPCOMING">UPCOMING</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
          </label>
          <p className="pref-note">
            This preference is stored in a browser cookie and used when creating a new trip.
          </p>
        </div>
      </div>

      <TripTable
        trips={paginatedTrips}
        onDelete={handleDeleteRequest}
        canDelete={!user || hasPermission("TRIP_DELETE")}
      />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      <ConfirmDialog
        isOpen={Boolean(tripToDelete)}
        title="Delete trip?"
        message={`Are you sure you want to delete "${tripToDelete?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setTripToDelete(null)}
      />
    </section>
  );
}

export default TripsPage;
