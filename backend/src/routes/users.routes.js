const express = require("express");
const router  = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const ctrl = require("../controllers/users.controller");


router.get("/",           proteger, autoriser("admin"), ctrl.tousLesUsers);

router.get("/:id",        proteger, autoriser("admin"), ctrl.unUser);

router.patch("/:id/actif", proteger, autoriser("admin"), ctrl.toggleActif);

router.patch("/:id/role",  proteger, autoriser("admin"), ctrl.changerRole);

router.delete("/:id",     proteger, autoriser("admin"), ctrl.supprimerUser);

module.exports = router;