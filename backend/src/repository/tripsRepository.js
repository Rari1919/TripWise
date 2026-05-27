import { Op, fn, col } from "sequelize";
import { Trip } from "../models/Trip.js";
import { seedTrips } from "../data/seedTrips.js";
import { sequelize } from "../database/sequelize.js";

const toPlain = (model) => (model ? model.get({ plain: true }) : null);

const buildWhere = ({ status, destination, search } = {}) => {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (destination) {
    where.destination = { [Op.like]: `%${destination}%` };
  }

  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { destination: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } }
    ];
  }

  return where;
};

export const listTrips = async ({ limit, offset, filters }) => {
  const where = buildWhere(filters);
  const { rows, count } = await Trip.findAndCountAll({
    where,
    order: [["id", "ASC"]],
    limit,
    offset
  });

  return {
    rows: rows.map(toPlain),
    count
  };
};

export const getTripById = async (id) => toPlain(await Trip.findByPk(id));

export const createTrip = async (tripData) => toPlain(await Trip.create(tripData));

export const updateTrip = async (id, tripData) => {
  const trip = await Trip.findByPk(id);
  if (!trip) {
    return null;
  }

  await trip.update(tripData);
  return toPlain(trip);
};

export const deleteTrip = async (id) => {
  const deletedCount = await Trip.destroy({ where: { id } });
  return deletedCount > 0;
};

export const getStats = async () => {
  const totalTrips = await Trip.count();
  const totalBudget = Number((await Trip.sum("budget")) ?? 0);
  const byStatusRows = await Trip.findAll({
    attributes: ["status", [fn("COUNT", col("status")), "count"]],
    group: ["status"],
    raw: true
  });

  const byStatus = { UPCOMING: 0, ACTIVE: 0, COMPLETED: 0 };
  byStatusRows.forEach((row) => {
    byStatus[row.status] = Number(row.count);
  });

  return {
    totalTrips,
    totalBudget,
    averageBudget: totalTrips === 0 ? 0 : totalBudget / totalTrips,
    byStatus
  };
};

export const resetStore = async (seed = seedTrips) => {
  await sequelize.sync({ force: true });
  await Trip.bulkCreate(seed);
};
