import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { authApi } from "../api/authApi";
import { clearAuthSession, readAuthSession, saveAuthSession } from "../api/authStorage";

const AuthContext = createContext(null);
const DEFAULT_INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000;
const ACTIVITY_EVENTS = ["click", "keydown", "mousemove", "touchstart"];

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readAuthSession);
  const [error, setError] = useState("");
  const timeoutRef = useRef(null);

  const storeSession = (nextSession) => {
    setSession(nextSession);
    saveAuthSession(nextSession);
  };

  const login = async (credentials) => {
    setError("");
    const nextSession = await authApi.login(credentials);
    storeSession(nextSession);
    return nextSession.user;
  };

  const register = async (payload) => {
    setError("");
    const nextSession = await authApi.register(payload);
    storeSession(nextSession);
    return nextSession.user;
  };

  const logout = async () => {
    try {
      if (session?.token) {
        await authApi.logout();
      }
    } catch {
      // Local logout still protects the browser session if the API is unavailable.
    } finally {
      setSession(null);
      clearAuthSession();
    }
  };

  useEffect(() => {
    if (!session?.token) {
      return undefined;
    }

    const timeoutMs = session.inactivityTimeoutMs ?? DEFAULT_INACTIVITY_TIMEOUT_MS;
    const resetTimer = () => {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => {
        logout();
      }, timeoutMs);
    };

    const reportActivity = () => {
      resetTimer();
      authApi.refreshActivity().catch(() => {});
    };

    resetTimer();
    ACTIVITY_EVENTS.forEach((eventName) =>
      window.addEventListener(eventName, reportActivity, { passive: true })
    );

    return () => {
      window.clearTimeout(timeoutRef.current);
      ACTIVITY_EVENTS.forEach((eventName) =>
        window.removeEventListener(eventName, reportActivity)
      );
    };
  }, [session?.token]);

  const hasPermission = (permission) =>
    session?.user?.permissions?.includes(permission) ?? false;

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      error,
      setError,
      login,
      register,
      logout,
      hasPermission
    }),
    [session, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
