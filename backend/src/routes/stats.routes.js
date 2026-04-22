const express = require("express");
const router  = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const ctrl = require("../controllers/stats.controller");


router.get("/resume",                proteger, autoriser("admin"), ctrl.resumeGlobal);
router.get("/demandes",              proteger, autoriser("admin"), ctrl.statsDemandesParStatut);
router.get("/demandes-par-type",     proteger, autoriser("admin"), ctrl.statsDemandesParType);
router.get("/utilisateurs",          proteger, autoriser("admin"), ctrl.statsUtilisateurs);
router.get("/demandes-par-mois",     proteger, autoriser("admin"), ctrl.demandesParMois);
router.get("/temps-traitement-moyen",proteger, autoriser("admin"), ctrl.tempsTraitementMoyen);

module.exports = router;