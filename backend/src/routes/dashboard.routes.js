const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const { getEtudiantDashboard } = require("../controllers/dashboard.controller");

// Route dashboard étudiant
router.get("/etudiant", proteger, autoriser("etudiant"), getEtudiantDashboard);

module.exports = router;