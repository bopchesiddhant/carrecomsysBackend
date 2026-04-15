const path = require("path");
const fs = require("fs");

let cachedCars = null;

function loadCars() {
  if (cachedCars) return cachedCars;

  const carsPath = path.join(__dirname, "..", "..", "data", "cars.json");
  const raw = fs.readFileSync(carsPath, "utf8");
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error("cars.json must be an array of cars.");
  }

  cachedCars = parsed;
  return cachedCars;
}

module.exports = { loadCars };

