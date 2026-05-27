export const setCookie = (name, value, days = 365) => {
  if (typeof document === "undefined") {
    return;
  }
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
};

export const getCookie = (name) => {
  if (typeof document === "undefined") {
    return "";
  }
  const prefix = `${name}=`;
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith(prefix));
  if (!cookie) {
    return "";
  }
  return decodeURIComponent(cookie.slice(prefix.length));
};
