const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const scolariteController = require("../controllers/scolarite.controller");

// Toutes les routes nécessitent le rôle admin ou scolarite
const requireScolarite = [proteger, autoriser("admin", "scolarite")];

// ========== AFFECTATION DES MODULES ==========

// Affecter des modules à un enseignant
router.post("/affecter-modules", requireScolarite, scolariteController.affecterModules);

// Récupérer les affectations d'un enseignant
router.get("/affectations/:enseignantId", requireScolarite, scolariteController.getAffectations);

// Supprimer une affectation
router.delete("/affectations/:affectationId", requireScolarite, scolariteController.supprimerAffectation);

// Liste tous les enseignants avec leurs modules
router.get("/enseignants-modules", requireScolarite, scolariteController.getEnseignantsModules);

// Récupérer tous les modules disponibles
router.get("/modules-disponibles", requireScolarite, scolariteController.getModulesDisponibles);

module.exports = router;
