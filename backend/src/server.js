require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

// ── Routes ──
const authRoutes = require("./routes/auth.routes");
const filiereRoutes = require("./routes/filiere.routes");
const niveauRoutes = require("./routes/niveau.routes");
const groupeRoutes = require("./routes/groupe.routes");
const ueRoutes = require("./routes/ue.routes");
const ecueRoutes = require("./routes/ecue.routes");
const inscriptionRoutes = require("./routes/inscription.routes");
const enseignementRoutes = require("./routes/enseignement.routes");
const evaluationRoutes = require("./routes/evaluation.routes");
const noteRoutes = require("./routes/note.routes");
const resultatRoutes = require("./routes/resultat.routes");
const coursRoutes = require("./routes/cours.routes");          // ← route enrichie
const actualiteRoutes = require("./routes/actualite.routes");
const demandeRoutes = require("./routes/demande.routes");
const adminRoutes = require("./routes/admin.routes");
const pdfRoutes = require("./routes/pdf.routes");
const userRoutes = require("./routes/users.routes");
const emploiDuTempsRoutes = require("./routes/emploiDuTemps.routes"); // ← NOUVEAU
const assignmentRoutes = require("./routes/assignment.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const enseignantRoutes = require("./routes/enseignant.routes");

const app = express();

// ── Middlewares ──
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(morgan("dev"));

// Servir les fichiers statiques (uploads : cours, demandes, releves, attestations…)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// ── Montage des routes ──
app.use("/api/auth", authRoutes);
app.use("/api/filieres", filiereRoutes);
app.use("/api/niveaux", niveauRoutes);
app.use("/api/groupes", groupeRoutes);
app.use("/api/ues", ueRoutes);
app.use("/api/ecues", ecueRoutes);
app.use("/api/inscriptions", inscriptionRoutes);
app.use("/api/enseignements", enseignementRoutes);
app.use("/api/evaluations", evaluationRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/resultats", resultatRoutes);
app.use("/api/cours", coursRoutes);
app.use("/api/actualites", actualiteRoutes);
app.use("/api/demandes", demandeRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/pdf", pdfRoutes);
app.use("/api/users", userRoutes);
app.use("/api/emploi-du-temps", emploiDuTempsRoutes); // ← NOUVEAU
app.use("/api/assignments", assignmentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/enseignant", enseignantRoutes);

// ── Route de santé ──
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "API ISSAT SO est opérationnelle !",
    version: "2.1.0",
  });
});

// ── Gestion d'erreurs globale ──
app.use((err, req, res, next) => {
  console.error("❌ Erreur globale:", err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Erreur interne du serveur",
  });
});

// ── 404 ──
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} non trouvée`,
  });
});

// ── Connexion MongoDB ──
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connecté"))
  .catch((err) => {
    console.error("❌ Erreur MongoDB:", err.message);
    process.exit(1);
  });

// ── Démarrage ──
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📝 Mode: ${process.env.NODE_ENV || "development"}`);
});