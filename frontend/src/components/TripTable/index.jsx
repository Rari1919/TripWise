import { Link } from "react-router-dom";
import { formatCurrency, formatDate } from "../../utils/formatters";
import "./TripTable.css";

function TripTable({ trips, onDelete, canDelete = true }) {
  if (!trips.length) {
    return <div className="table-empty">No trips yet. Add your first one.</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="trip-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Destination</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Budget</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {trips.map((trip) => (
            <tr key={trip.id}>
              <td>{trip.name}</td>
              <td>{trip.destination}</td>
              <td>{formatDate(trip.startDate)}</td>
              <td>{formatDate(trip.endDate)}</td>
              <td>{formatCurrency(trip.budget)}</td>
              <td>
                <span className={`status-pill status-${trip.status.toLowerCase()}`}>
                  {trip.status}
                </span>
              </td>
              <td className="actions">
                <Link className="button ghost" to={`/trips/${trip.id}`}>
                  View
                </Link>
                <Link className="button ghost" to={`/trips/${trip.id}/edit`}>
                  Edit
                </Link>
                {canDelete && (
                  <button
                    className="button ghost danger"
                    type="button"
                    onClick={() => onDelete(trip)}
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TripTable;
