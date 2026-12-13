// Fare rules. Everything not listed in module.exports stays private to this file.
const BASE_FARE = 50;

const ROUTES = {
  'Pune-Mumbai': 150,
  'Pune-Nashik': 210,
  'Mumbai-Goa': 590,
};

function priceFor(route, seats = 1) {
  const perSeat = ROUTES[route];
  if (perSeat === undefined) {
    throw new Error(`Unknown route: ${route}`);
  }
  return perSeat * seats; // BASE_FARE is only used by the helper below
}

function describeFare() {
  return `Base fare is ${BASE_FARE}`;
}

module.exports = { priceFor, ROUTES, describeFare };
