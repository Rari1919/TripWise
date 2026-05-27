import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../api/authApi";
import "../styles/auth.css";

function PasswordRecoveryPage() {
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const requestReset = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const response = await authApi.requestPasswordRecovery(email);
      setResetToken(response.resetToken);
      setMessage("Reset token generated for lab demo. Use it below.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await authApi.resetPassword({ resetToken, newPassword });
      setMessage("Password reset successfully. You can now log in.");
      setNewPassword("");
    } catch (resetError) {
      setError(resetError.message);
    }
  };

  return (
    <section className="auth-page auth-page--split">
      <form className="auth-panel" onSubmit={requestReset}>
        <div>
          <h2>Password Recovery</h2>
          <p>Generate a short-lived reset token for the lab demo.</p>
        </div>

        <label className="auth-field">
          <span>Email</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>

        <button className="button primary" type="submit">
          Request reset token
        </button>
      </form>

      <form className="auth-panel" onSubmit={resetPassword}>
        <label className="auth-field">
          <span>Reset token</span>
          <input value={resetToken} onChange={(event) => setResetToken(event.target.value)} />
        </label>

        <label className="auth-field">
          <span>New password</span>
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </label>

        {message && <p className="auth-success">{message}</p>}
        {error && <p className="auth-error">{error}</p>}

        <button className="button primary" type="submit">
          Reset password
        </button>
        <Link to="/login">Back to login</Link>
      </form>
    </section>
  );
}

export default PasswordRecoveryPage;
