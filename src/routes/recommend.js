const express = require("express");
const { getTopRecommendations } = require("../services/recommender");

const recommendRouter = express.Router();

function badRequest(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

function normalizeFilters(body) {
  const budget = body?.budget;
  const fuel = body?.fuel;
  const fuelUsage = body?.fuelUsage;
  const priority = body?.priority;
  const types = body?.types;

  const out = {
    budget: budget == null ? null : Number(budget),
    fuel: fuel == null ? null : String(fuel).trim(),
    fuelUsage: fuelUsage == null ? null : Number(fuelUsage),
    priority: priority == null ? "balanced" : String(priority),
    types: types == null ? [] : Array.isArray(types) ? types.map(String) : [String(types)]
  };

  if (out.budget != null && (!Number.isFinite(out.budget) || out.budget <= 0)) {
    throw badRequest("`budget` must be a positive number (max price).");
  }
  if (out.fuelUsage != null && (!Number.isFinite(out.fuelUsage) || out.fuelUsage <= 0)) {
    throw badRequest("`fuelUsage` must be a positive number (max L/100km).");
  }
  if (!["budget", "fuel", "balanced"].includes(out.priority)) {
    throw badRequest("`priority` must be one of: budget, fuel, balanced.");
  }
  if (out.fuel === "") out.fuel = null;
  out.types = out.types.filter(Boolean).map((t) => t.trim()).filter(Boolean);

  return out;
}

recommendRouter.post("/", (req, res, next) => {
  try {
    const filters = normalizeFilters(req.body);
    const results = getTopRecommendations(filters, 3);
    res.json({ filters, results });
  } catch (e) {
    next(e);
  }
});

module.exports = { recommendRouter };

