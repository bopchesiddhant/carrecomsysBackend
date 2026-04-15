const express = require("express");
const cors = require("cors");

const { recommendRouter } = require("./routes/recommend");

function createApp() {
  const app = express();

  app.use(cors())
  app.use(express.json({ limit: "256kb" }));

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/recommend", recommendRouter);

  // Basic error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const status = Number(err?.status) || 500;
    res.status(status).json({
      error: {
        message: status === 500 ? "Internal Server Error" : String(err?.message || "Error")
      }
    });
  });

  return app;
}

module.exports = { createApp };

