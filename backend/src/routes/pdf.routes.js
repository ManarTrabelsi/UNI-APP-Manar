const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const {
  genererReleve,
  telechargerReleve,
  genererAttestation
} = require("../controllers/pdf.controller");

// ========== ROUTES ÉTUDIANT ==========
router.get("/mon-releve", proteger, autoriser("etudiant"), genererReleve);
router.get("/mon-attestation", proteger, autoriser("etudiant"), genererAttestation);

// ========== ROUTES ADMIN/SCOLARITÉ ==========
router.get("/releve/:etudiantId", proteger, autoriser("admin", "scolarite"), genererReleve);
router.get("/attestation/:etudiantId", proteger, autoriser("admin", "scolarite"), genererAttestation);
router.get("/telecharger/:filename", proteger, telechargerReleve);

module.exports = router;