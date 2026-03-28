const express  = require("express");
const router   = express.Router();
const { body } = require("express-validator");
const { inscription, connexion, moi } = require("../controllers/auth.controller");
const { proteger } = require("../middleware/auth.middleware");

router.post(
  "/inscription",
  [
    body("nom")         .notEmpty()          .withMessage("Le nom est requis"),
    body("prenom")      .notEmpty()          .withMessage("Le prenom est requis"),
    body("email")       .isEmail()           .withMessage("Email invalide")
                        .normalizeEmail(),
    body("motDePasse")  .isLength({ min: 6 }).withMessage("Mot de passe min 6 caracteres"),
    body("role")        .optional()
                        .isIn(["etudiant","enseignant","agent_scolarite","admin"])
                        .withMessage("Role invalide"),
  ],
  inscription
);

router.post(
  "/connexion",
  [
    body("email")      .isEmail()    .withMessage("Email invalide").normalizeEmail(),
    body("motDePasse") .notEmpty()   .withMessage("Mot de passe requis"),
  ],
  connexion
);

router.get("/moi", proteger, moi);

module.exports = router;