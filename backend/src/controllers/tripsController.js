import * as service from "../services/tripsService.js";

const parseId = (rawId) => Number.parseInt(rawId, 10);

export const listTrips = async (req, res) => {
  const { page, limit, status, destination, search } = req.query;
  const response = await service.getTripsPage({
    page,
    limit,
    status,
    destination,
    search
  });
  res.status(200).json(response);
};

export const getTripById = async (req, res) => {
  const id = parseId(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "Trip id must be a number." });
  }

  const trip = await service.getTrip(id);
  if (!trip) {
    return res.status(404).json({ message: "Trip not found." });
  }

  return res.status(200).json(trip);
};

export const createTrip = async (req, res) => {
  const result = await service.addTrip(req.body);
  if (!result.ok) {
    return res.status(400).json({ message: "Validation failed.", errors: result.errors });
  }
  return res.status(201).json(result.value);
};

export const updateTrip = async (req, res) => {
  const id = parseId(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "Trip id must be a number." });
  }

  const result = await service.editTrip(id, req.body);
  if (!result.ok && result.notFound) {
    return res.status(404).json({ message: "Trip not found." });
  }
  if (!result.ok) {
    return res.status(400).json({ message: "Validation failed.", errors: result.errors });
  }
  return res.status(200).json(result.value);
};

export const deleteTrip = async (req, res) => {
  const id = parseId(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "Trip id must be a number." });
  }

  const deleted = await service.removeTrip(id);
  if (!deleted) {
    return res.status(404).json({ message: "Trip not found." });
  }
  return res.status(204).send();
};

export const getStats = async (_req, res) => {
  const stats = await service.getTripStatistics();
  res.status(200).json(stats);
};
