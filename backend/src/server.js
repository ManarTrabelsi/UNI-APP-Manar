require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");

// Import des routes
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
const coursRoutes = require("./routes/cours.routes");
const actualiteRoutes = require("./routes/actualite.routes");
const demandeRoutes = require("./routes/demande.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Routes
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

// Route de test
app.get("/", (req, res) => {
  res.json({ message: "API ISSAT SO est opérationnelle !" });
});

// Route 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route non trouvée" });
});

// Connexion MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connecté"))
  .catch(err => console.error("❌ Erreur MongoDB:", err.message));

// Démarrage du serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});