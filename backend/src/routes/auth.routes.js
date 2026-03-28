const express  = require("express");
const router   = express.Router();
const { body } = require("express-validator");
const { proteger } = require("../middleware/auth.middleware");
const {
  inscription,
  connexion,
  moi,
  changerMotDePasse,
  modifierProfil,
} = require("../controllers/auth.controller");

router.post("/inscription", [
  body("nom")        .notEmpty()           .withMessage("Le nom est requis").trim(),
  body("prenom")     .notEmpty()           .withMessage("Le prenom est requis").trim(),
  body("email")      .isEmail()            .withMessage("Email invalide").normalizeEmail(),
  body("motDePasse") .isLength({ min: 6 }) .withMessage("Mot de passe minimum 6 caracteres"),
  body("role").optional()
    .isIn(["etudiant","enseignant","agent_scolarite","admin"])
    .withMessage("Role invalide"),
], inscription);

router.post("/connexion", [
  body("email")      .isEmail()   .withMessage("Email invalide").normalizeEmail(),
  body("motDePasse") .notEmpty()  .withMessage("Mot de passe requis"),
], connexion);

router.get("/moi", proteger, moi);

router.patch("/changer-mot-de-passe", proteger, [
  body("ancienMotDePasse")  .notEmpty()           .withMessage("Ancien mot de passe requis"),
  body("nouveauMotDePasse") .isLength({ min: 6 }) .withMessage("Nouveau mot de passe minimum 6 caracteres"),
], changerMotDePasse);

router.patch("/modifier-profil", proteger, [
  body("nom")    .notEmpty().withMessage("Le nom est requis").trim(),
  body("prenom") .notEmpty().withMessage("Le prenom est requis").trim(),
], modifierProfil);

module.exports = router;