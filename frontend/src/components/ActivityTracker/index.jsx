import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { setCookie } from "../../utils/cookies";

function ActivityTracker() {
  const location = useLocation();

  useEffect(() => {
    setCookie("tw_last_route", location.pathname);
    setCookie("tw_last_activity", new Date().toISOString());
  }, [location.pathname]);

  return null;
}

export default ActivityTracker;
