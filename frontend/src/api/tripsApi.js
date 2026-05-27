import { API_BASE_URL } from "./config";
import { authHeaders } from "./authStorage";

const parseResponse = async (response) => {
  if (response.status === 204) {
    return null;
  }

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.message || "TripWise API request failed.");
  }
  return body;
};

export const tripsApi = {
  async listTrips() {
    const response = await fetch(`${API_BASE_URL}/trips?page=1&limit=1000`, {
      headers: authHeaders()
    });
    const body = await parseResponse(response);
    return body.items;
  },

  async createTrip(trip) {
    const response = await fetch(`${API_BASE_URL}/trips`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(trip)
    });
    return parseResponse(response);
  },

  async updateTrip(id, trip) {
    const response = await fetch(`${API_BASE_URL}/trips/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(trip)
    });
    return parseResponse(response);
  },

  async deleteTrip(id) {
    const response = await fetch(`${API_BASE_URL}/trips/${id}`, {
      method: "DELETE",
      headers: authHeaders()
    });
    return parseResponse(response);
  }
};
