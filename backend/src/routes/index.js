const express = require("express");
const router = express.Router();

// Importer toutes les routes
const authRoutes = require("./auth.routes");
const filiereRoutes = require("./filiere.routes");
const niveauRoutes = require("./niveau.routes");
const groupeRoutes = require("./groupe.routes");
const ueRoutes = require("./ue.routes");
const ecueRoutes = require("./ecue.routes");
const enseignementRoutes = require("./enseignement.routes");
const evaluationRoutes = require("./evaluation.routes");
const inscriptionRoutes = require("./inscription.routes");
const noteRoutes = require("./note.routes");
const resultatRoutes = require("./resultat.routes");
const coursRoutes = require("./cours.routes");
const actualiteRoutes = require("./actualite.routes");
const demandeRoutes = require("./demande.routes");
const adminRoutes = require("./admin.routes");
const assignmentRoutes = require("./assignment.routes");

// Monter les routes
router.use("/auth", authRoutes);
router.use("/filieres", filiereRoutes);
router.use("/niveaux", niveauRoutes);
router.use("/groupes", groupeRoutes);
router.use("/ues", ueRoutes);
router.use("/ecues", ecueRoutes);
router.use("/enseignements", enseignementRoutes);
router.use("/evaluations", evaluationRoutes);
router.use("/inscriptions", inscriptionRoutes);
router.use("/notes", noteRoutes);
router.use("/resultats", resultatRoutes);
router.use("/cours", coursRoutes);
router.use("/actualites", actualiteRoutes);
router.use("/demandes", demandeRoutes);
router.use("/admin", adminRoutes);
router.use("/assignments", assignmentRoutes);

// Route d'accueil
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "API ISSAT SO",
    version: "2.0.0",
    endpoints: {
      auth: "/api/auth",
      filieres: "/api/filieres",
      niveaux: "/api/niveaux",
      groupes: "/api/groupes",
      ues: "/api/ues",
      ecues: "/api/ecues",
      enseignements: "/api/enseignements",
      evaluations: "/api/evaluations",
      inscriptions: "/api/inscriptions",
      notes: "/api/notes",
      resultats: "/api/resultats",
      cours: "/api/cours",
      actualites: "/api/actualites",
      demandes: "/api/demandes",
      admin: "/api/admin"
    }
  });
});

module.exports = router;