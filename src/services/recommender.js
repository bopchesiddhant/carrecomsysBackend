const { loadCars } = require("./carData");

function clamp01(x) {
  if (!Number.isFinite(x)) return 0;
  return Math.max(0, Math.min(1, x));
}

function normLowerIsBetter(value, best, worst) {
  if (!Number.isFinite(value) || !Number.isFinite(best) || !Number.isFinite(worst) || best === worst) {
    return 0.5;
  }
  return clamp01((worst - value) / (worst - best));
}

function normalizeType(t) {
  return String(t || "").trim().toLowerCase();
}

function normalizeFuel(f) {
  return String(f || "").trim().toLowerCase();
}

function denomRange(min, max) {
  const d = Number(max) - Number(min);
  return Number.isFinite(d) && d > 0 ? d : 1;
}

function matchesFilters(car, filters) {
  if (filters.budget != null) {
    if (!Number.isFinite(car.price) || car.price > filters.budget) return false;
  }
  if (filters.fuel != null) {
    const wantedFuel = normalizeFuel(filters.fuel);
    if (wantedFuel && normalizeFuel(car.fuel) !== wantedFuel) return false;
  }
  if (filters.fuelUsage != null) {
    if (!Number.isFinite(car.fuelUsage) || car.fuelUsage > filters.fuelUsage) return false;
  }
  if (filters.types?.length) {
    const carType = normalizeType(car.type);
    const wanted = new Set(filters.types.map(normalizeType));
    if (!wanted.has(carType)) return false;
  }
  return true;
}

function scoreCar(car, filters, stats) {
  const priceScore = normLowerIsBetter(car.price, stats.minPrice, stats.maxPrice);
  const fuelScore = normLowerIsBetter(car.fuelUsage, stats.minFuelUsage, stats.maxFuelUsage);

  if (filters.priority === "budget") return 0.75 * priceScore + 0.25 * fuelScore;
  if (filters.priority === "fuel") return 0.25 * priceScore + 0.75 * fuelScore;
  return 0.5 * priceScore + 0.5 * fuelScore; // balanced
}

function nearMissPenalty(car, filters, stats) {
  // 0 = perfect match, higher = further from the user's constraints
  let penalty = 0;

  if (filters.budget != null) {
    const over = Number(car.price) - Number(filters.budget);
    if (Number.isFinite(over) && over > 0) {
      penalty += clamp01(over / denomRange(stats.minPrice, stats.maxPrice));
    }
  }

  if (filters.fuelUsage != null) {
    const over = Number(car.fuelUsage) - Number(filters.fuelUsage);
    if (Number.isFinite(over) && over > 0) {
      penalty += clamp01(over / denomRange(stats.minFuelUsage, stats.maxFuelUsage));
    }
  }

  if (filters.fuel != null) {
    const wantedFuel = normalizeFuel(filters.fuel);
    if (wantedFuel && normalizeFuel(car.fuel) !== wantedFuel) penalty += 0.35;
  }

  if (filters.types?.length) {
    const wanted = new Set(filters.types.map(normalizeType));
    const carType = normalizeType(car.type);
    if (carType && !wanted.has(carType)) penalty += 0.5;
  }

  return penalty;
}

function computeStats(cars) {
  let minPrice = Infinity;
  let maxPrice = -Infinity;
  let minFuelUsage = Infinity;
  let maxFuelUsage = -Infinity;

  for (const c of cars) {
    if (Number.isFinite(c.price)) {
      minPrice = Math.min(minPrice, c.price);
      maxPrice = Math.max(maxPrice, c.price);
    }
    if (Number.isFinite(c.fuelUsage)) {
      minFuelUsage = Math.min(minFuelUsage, c.fuelUsage);
      maxFuelUsage = Math.max(maxFuelUsage, c.fuelUsage);
    }
  }

  if (!Number.isFinite(minPrice)) minPrice = 0;
  if (!Number.isFinite(maxPrice)) maxPrice = 1;
  if (!Number.isFinite(minFuelUsage)) minFuelUsage = 0;
  if (!Number.isFinite(maxFuelUsage)) maxFuelUsage = 1;

  return { minPrice, maxPrice, minFuelUsage, maxFuelUsage };
}

function getTopRecommendations(filters, limit = 3) {
  const cars = loadCars();
  const stats = computeStats(cars);
  const take = Math.max(1, Number(limit) || 3);

  const scored = cars.map((car) => {
    const score = scoreCar(car, filters, stats);
    const isMatch = matchesFilters(car, filters);
    const penalty = isMatch ? 0 : nearMissPenalty(car, filters, stats);

    return {
      ...car,
      score,
      isFallback: !isMatch,
      _rankScore: score - penalty
    };
  });

  scored.sort((a, b) => b._rankScore - a._rankScore);

  // Always return up to `take` cars:
  // - strict matches come first (isFallback: false)
  // - if fewer than `take` match, fill remaining slots with closest alternatives (isFallback: true)
  const results = [];
  for (const car of scored) {
    if (!car.isFallback) results.push(car);
    if (results.length >= take) break;
  }
  if (results.length < take) {
    for (const car of scored) {
      if (car.isFallback) results.push(car);
      if (results.length >= take) break;
    }
  }

  return results.slice(0, take).map(({ _rankScore, ...car }) => car);
}

module.exports = { getTopRecommendations };

