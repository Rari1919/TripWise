import { Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import ActivityTracker from "./components/ActivityTracker";
import NetworkStatus from "./components/NetworkStatus";
import HomePage from "./pages/HomePage";
import TripsPage from "./pages/TripsPage";
import TripDetailPage from "./pages/TripDetailPage";
import TripCreatePage from "./pages/TripCreatePage";
import TripEditPage from "./pages/TripEditPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PasswordRecoveryPage from "./pages/PasswordRecoveryPage";
import ChatPage from "./pages/ChatPage";
import "./styles/layout.css";

function App() {
  return (
    <div className="app">
      <ActivityTracker />
      <NetworkStatus />
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/trips/new" element={<TripCreatePage />} />
          <Route path="/trips/:id" element={<TripDetailPage />} />
          <Route path="/trips/:id/edit" element={<TripEditPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/password-recovery" element={<PasswordRecoveryPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
