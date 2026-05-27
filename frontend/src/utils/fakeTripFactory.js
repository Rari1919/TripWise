import { faker } from "@faker-js/faker";

const statuses = ["UPCOMING", "ACTIVE", "COMPLETED"];

const randomStatus = () => statuses[faker.number.int({ min: 0, max: statuses.length - 1 })];

const randomDatePair = () => {
  const start = faker.date.soon({ days: 120 });
  const end = faker.date.soon({ days: 12, refDate: start });

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10)
  };
};

const makeDescription = () =>
  `Trip generated for demo: ${faker.word.words({ count: { min: 5, max: 8 } })}.`;

export const generateFakeTripPayload = () => {
  const { startDate, endDate } = randomDatePair();

  return {
    name: faker.location.city() + " Escape",
    destination: `${faker.location.city()}, ${faker.location.country()}`,
    startDate,
    endDate,
    budget: faker.number.int({ min: 300, max: 5000 }),
    status: randomStatus(),
    description: makeDescription()
  };
};

export const generateFakeTripsPayload = (count = 5) =>
  Array.from({ length: count }, () => generateFakeTripPayload());
