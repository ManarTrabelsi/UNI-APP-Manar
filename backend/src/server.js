const express        = require("express");
const cors           = require("cors");
const helmet         = require("helmet");
const morgan         = require("morgan");
const rateLimit      = require("express-rate-limit");
const mongoSanitize  = require("express-mongo-sanitize");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

connectDB();

app.use(helmet());

app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

const limiterGlobal = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      100,
  message:  { success: false, message: "Trop de requetes, reessayez dans 15 minutes" },
  standardHeaders: true,
  legacyHeaders:   false,
});

const limiterAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      10,
  message:  { success: false, message: "Trop de tentatives, reessayez dans 15 minutes" },
  standardHeaders: true,
  legacyHeaders:   false,
});

app.use(limiterGlobal);
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());
app.use("/uploads", express.static("uploads"));

app.get("/health", (req, res) =>
  res.json({ status: "OK", timestamp: new Date(), env: process.env.NODE_ENV })
);

app.use("/api/auth",     limiterAuth, require("./routes/auth.routes"));
app.use("/api/demandes",             require("./routes/demandes.routes"));
app.use("/api/stats",                require("./routes/stats.routes"));
app.use("/api/users",                require("./routes/users.routes"));

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} introuvable` });
});

app.use((err, req, res, next) => {
  console.error("ERREUR :", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Erreur serveur interne",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serveur lance sur http://localhost:${PORT}`);
  console.log(`Environnement : ${process.env.NODE_ENV}`);
});