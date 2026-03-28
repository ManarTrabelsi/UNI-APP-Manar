const express  = require("express");
const router   = express.Router();
const { body } = require("express-validator");
const { proteger, autoriser } = require("../middleware/auth.middleware");
const ctrl = require("../controllers/users.controller");

router.get("/",              proteger, autoriser("admin"), ctrl.tousLesUsers);

router.get("/:id",           proteger, autoriser("admin"), ctrl.unUser);

router.patch("/:id",         proteger, autoriser("admin"), [
  body("nom")   .optional().notEmpty().withMessage("Le nom ne peut pas etre vide").trim(),
  body("prenom").optional().notEmpty().withMessage("Le prenom ne peut pas etre vide").trim(),
  body("email") .optional().isEmail() .withMessage("Email invalide").normalizeEmail(),
], ctrl.modifierUser);

router.patch("/:id/actif",   proteger, autoriser("admin"), ctrl.toggleActif);

router.patch("/:id/role",    proteger, autoriser("admin"), ctrl.changerRole);

router.delete("/:id",        proteger, autoriser("admin"), ctrl.supprimerUser);

module.exports = router;