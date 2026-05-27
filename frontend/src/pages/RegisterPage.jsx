import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

const initialForm = {
  username: "",
  displayName: "",
  email: "",
  password: "",
  mfaCode: ""
};

function RegisterPage() {
  const navigate = useNavigate();
  const { register, error, setError } = useAuth();
  const [form, setForm] = useState(initialForm);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await register(form);
      navigate("/trips");
    } catch (registerError) {
      setError(registerError.message);
    }
  };

  return (
    <section className="auth-page">
      <form className="auth-panel" onSubmit={handleSubmit}>
        <div>
          <h2>Register</h2>
          <p>New accounts receive the normal USER role by default.</p>
        </div>

        <label className="auth-field">
          <span>Username</span>
          <input name="username" value={form.username} onChange={handleChange} />
        </label>

        <label className="auth-field">
          <span>Display name</span>
          <input name="displayName" value={form.displayName} onChange={handleChange} />
        </label>

        <label className="auth-field">
          <span>Email</span>
          <input name="email" type="email" value={form.email} onChange={handleChange} />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="At least 8 chars, letters and numbers"
          />
        </label>

        <label className="auth-field">
          <span>MFA code</span>
          <input
            name="mfaCode"
            inputMode="numeric"
            value={form.mfaCode}
            onChange={handleChange}
            placeholder="6 digits"
          />
        </label>

        {error && <p className="auth-error">{error}</p>}

        <button className="button primary" type="submit">
          Create secure account
        </button>
        <Link to="/login">Back to login</Link>
      </form>
    </section>
  );
}

export default RegisterPage;
