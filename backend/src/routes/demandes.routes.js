const express  = require("express");
const router   = express.Router();
const { body } = require("express-validator");
const { proteger, autoriser } = require("../middleware/auth.middleware");
const ctrl = require("../controllers/demandes.controller");

router.post(
  "/",
  proteger,
  autoriser("etudiant"),
  [
    body("type")
      .isIn(["attestation_inscription", "releve_notes", "reclamation", "autre"])
      .withMessage("Type invalide"),
    body("description")
      .isLength({ min: 10, max: 500 })
      .withMessage("La description doit avoir entre 10 et 500 caracteres")
      .trim(),
  ],
  ctrl.creerDemande
);

router.get(
  "/mes-demandes",
  proteger,
  autoriser("etudiant"),
  ctrl.mesDemandes
);

router.get(
  "/",
  proteger,
  autoriser("agent_scolarite", "admin"),
  ctrl.toutesLesDemandes
);

router.get(
  "/:id",
  proteger,
  autoriser("etudiant", "agent_scolarite", "admin"),
  ctrl.uneDemande
);

router.patch(
  "/:id/statut",
  proteger,
  autoriser("agent_scolarite", "admin"),
  [
    body("statut")
      .isIn(["en_cours", "traitee", "refusee"])
      .withMessage("Statut invalide"),
    body("commentaireAgent")
      .optional()
      .isLength({ max: 300 })
      .withMessage("Commentaire max 300 caracteres"),
  ],
  ctrl.changerStatut
);

router.delete(
  "/:id",
  proteger,
  autoriser("etudiant", "admin"),
  ctrl.supprimerDemande
);

module.exports = router;