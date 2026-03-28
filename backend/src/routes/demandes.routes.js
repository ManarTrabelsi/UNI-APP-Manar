const express  = require("express");
const router   = express.Router();
const { body } = require("express-validator");
const { proteger, autoriser } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const ctrl   = require("../controllers/demandes.controller");

router.post("/",
  proteger,
  autoriser("etudiant"),
  upload.single("fichierJoint"),
  [
    body("type")
      .isIn(["attestation_inscription","releve_notes","reclamation","autre"])
      .withMessage("Type invalide"),
    body("description")
      .isLength({ min: 10, max: 500 })
      .withMessage("Description : entre 10 et 500 caracteres")
      .trim(),
  ],
  ctrl.creerDemande
);

router.get("/mes-demandes",
  proteger,
  autoriser("etudiant"),
  ctrl.mesDemandes
);

router.get("/",
  proteger,
  autoriser("agent_scolarite","admin"),
  ctrl.toutesLesDemandes
);

router.get("/:id",
  proteger,
  autoriser("etudiant","agent_scolarite","admin"),
  ctrl.uneDemande
);

router.put("/:id",
  proteger,
  autoriser("etudiant"),
  upload.single("fichierJoint"),
  [
    body("type").optional()
      .isIn(["attestation_inscription","releve_notes","reclamation","autre"])
      .withMessage("Type invalide"),
    body("description").optional()
      .isLength({ min: 10, max: 500 })
      .withMessage("Description : entre 10 et 500 caracteres")
      .trim(),
  ],
  ctrl.modifierDemande
);

router.patch("/:id/statut",
  proteger,
  autoriser("agent_scolarite","admin"),
  [
    body("statut")
      .isIn(["en_cours","traitee","refusee"])
      .withMessage("Statut invalide"),
    body("commentaireAgent").optional()
      .isLength({ max: 300 })
      .withMessage("Commentaire max 300 caracteres"),
  ],
  ctrl.changerStatut
);

router.delete("/:id",
  proteger,
  autoriser("etudiant","admin"),
  ctrl.supprimerDemande
);

module.exports = router;