import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import "../styles/home.css";

function HomePage() {
  return (
    <section className="home">
      <div className="home-hero">
        <div className="home-hero-content">
          <Logo size="lg" />
          <span className="section-kicker">Travel planning workspace</span>
          <h1>TripWise</h1>
          <p className="tagline">Plan every step, travel with confidence.</p>
          <p className="description">
            TripWise helps you keep all your trip details organized in one place.
            Add trips, track budgets, and keep an eye on every destination with a
            clean and focused interface.
          </p>
          <div className="home-actions">
            <Link className="button primary" to="/trips">
              View Trips
            </Link>
            <Link className="button secondary" to="/trips/new">
              Add Trip
            </Link>
          </div>
        </div>

        <aside className="home-itinerary" aria-label="Trip planning snapshot">
          <div className="itinerary-header">
            <span>Today</span>
            <strong>Route check</strong>
          </div>
          <div className="itinerary-row">
            <span className="itinerary-dot itinerary-dot--teal" />
            <div>
              <strong>Book flights</strong>
              <span>Budget, dates, notes</span>
            </div>
          </div>
          <div className="itinerary-row">
            <span className="itinerary-dot itinerary-dot--coral" />
            <div>
              <strong>Review stay</strong>
              <span>Status and timeline</span>
            </div>
          </div>
          <div className="itinerary-row">
            <span className="itinerary-dot itinerary-dot--sun" />
            <div>
              <strong>Pack details</strong>
              <span>Everything in one view</span>
            </div>
          </div>
        </aside>
      </div>

      <div className="home-highlights" aria-label="TripWise highlights">
        <article>
          <span>01</span>
          <strong>Trips stay visible</strong>
          <p>Upcoming, active, and completed plans sit in one clean workspace.</p>
        </article>
        <article>
          <span>02</span>
          <strong>Budgets feel calm</strong>
          <p>Costs, dates, and notes are easy to scan before anything drifts.</p>
        </article>
        <article>
          <span>03</span>
          <strong>Teams can coordinate</strong>
          <p>Role-aware access and chat keep planning conversations close.</p>
        </article>
      </div>
    </section>
  );
}

export default HomePage;
