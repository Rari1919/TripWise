import "./Logo.css";

function Logo({ size = "md" }) {
  return (
    <div className={`logo logo--${size}`} aria-label="TripWise logo">
      <div className="logo-mark" aria-hidden="true">
        <span className="logo-circle" />
        <span className="logo-pin" />
      </div>
      <span className="logo-text">TW</span>
    </div>
  );
}

export default Logo;
