const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");
const morgan  = require("morgan");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

connectDB();

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) =>
  res.json({ status: "OK", timestamp: new Date(), env: process.env.NODE_ENV })
);

app.use("/api/auth",       require("./routes/auth.routes"));
app.use("/api/demandes",   require("./routes/demandes.routes"));
app.use("/api/stats",      require("./routes/stats.routes"));
app.use("/api/users",      require("./routes/users.routes"));

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} introuvable` });
});

app.use((err, req, res, next) => {
  console.error(" Erreur :", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Erreur serveur interne",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Serveur lance sur http://localhost:${PORT}`);
  console.log(` Environnement : ${process.env.NODE_ENV}`);
});