const express = require("express");
const router = express.Router();
const publicController = require("../controllers/public.controller");

// Route publique pour les statistiques (pas besoin d'authentification)
router.get("/stats", publicController.getPublicStats);

module.exports = router;
