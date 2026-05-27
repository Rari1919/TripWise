import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

function LoginPage() {
  const navigate = useNavigate();
  const { login, setError, error } = useAuth();
  const [credentials, setCredentials] = useState({
    username: "admin",
    password: "admin123",
    mfaCode: "123456"
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setCredentials((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await login(credentials);
      navigate("/chat");
    } catch (loginError) {
      setError(loginError.message);
    }
  };

  return (
    <section className="auth-page">
      <form className="auth-panel" onSubmit={handleSubmit}>
        <div>
          <h2>Login</h2>
          <p>Use password + MFA code to receive a role-aware token.</p>
        </div>

        <label className="auth-field">
          <span>Username</span>
          <input name="username" value={credentials.username} onChange={handleChange} />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <input
            name="password"
            type="password"
            value={credentials.password}
            onChange={handleChange}
          />
        </label>

        <label className="auth-field">
          <span>MFA code</span>
          <input
            name="mfaCode"
            inputMode="numeric"
            value={credentials.mfaCode}
            onChange={handleChange}
          />
        </label>

        {error && <p className="auth-error">{error}</p>}

        <button className="button primary" type="submit" onClick={handleSubmit}>
          Login
        </button>

        <div className="demo-users">
          <button
            className="button ghost"
            type="button"
            onClick={() =>
              setCredentials({ username: "admin", password: "admin123", mfaCode: "123456" })
            }
          >
            Admin demo
          </button>
          <button
            className="button ghost"
            type="button"
            onClick={() =>
              setCredentials({ username: "user", password: "user123", mfaCode: "654321" })
            }
          >
            User demo
          </button>
        </div>

        <div className="auth-links">
          <Link to="/register">Create account</Link>
          <Link to="/password-recovery">Forgot password?</Link>
        </div>
      </form>
    </section>
  );
}

export default LoginPage;
