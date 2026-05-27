const configuredApiUrl = import.meta.env.VITE_API_URL;
const configuredApiOrigin = import.meta.env.VITE_API_ORIGIN;

export const API_BASE_URL =
  configuredApiUrl ||
  (configuredApiOrigin
    ? `${configuredApiOrigin.replace(/\/$/, "")}/api`
    : "http://localhost:8080/api");

export const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, "");
