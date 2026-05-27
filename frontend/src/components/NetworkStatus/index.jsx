import { useEffect, useState } from "react";
import "./NetworkStatus.css";

function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (isOnline) {
    return null;
  }

  return (
    <div className="network-status" role="status" aria-live="polite">
      Offline mode active. You can use cached pages and data already loaded.
    </div>
  );
}

export default NetworkStatus;
