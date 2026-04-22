const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const enseignantController = require("../controllers/enseignant.controller");

// Toutes les routes enseignant
router.get("/mes-modules", proteger, autoriser("enseignant"), enseignantController.mesModules);
router.get("/stats", proteger, autoriser("enseignant"), enseignantController.stats);

module.exports = router;