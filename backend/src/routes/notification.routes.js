const express = require("express");
const router = express.Router();
const { proteger } = require("../middleware/auth.middleware");
const {
  mesNotifications,
  marquerLue,
  marquerToutesLues,
  compterNonLues,
} = require("../controllers/notification.controller");

// Toutes les routes nécessitent une authentification
router.use(proteger);

// ========== ROUTES ==========
router.get("/", mesNotifications);
router.get("/count", compterNonLues);
router.put("/:id/lire", marquerLue);
router.put("/lire-toutes", marquerToutesLues);

module.exports = router;
