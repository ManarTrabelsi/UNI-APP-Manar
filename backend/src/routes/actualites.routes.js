const express  = require("express");
const router   = express.Router();
const { body } = require("express-validator");
const { proteger, autoriser } = require("../middleware/auth.middleware");
const ctrl = require("../controllers/actualites.controller");

const CATEGORIES = ["evenement","examen","inscription","resultat","general"];

router.post("/",
  proteger,
  autoriser("agent_scolarite","admin"),
  [
    body("titre")
      .notEmpty().withMessage("Le titre est requis")
      .isLength({ max: 150 }).withMessage("Maximum 150 caractères")
      .trim(),
    body("contenu")
      .isLength({ min: 10, max: 2000 })
      .withMessage("Contenu : entre 10 et 2000 caractères")
      .trim(),
    body("categorie")
      .optional()
      .isIn(CATEGORIES).withMessage("Catégorie invalide"),
    body("dateExpiration")
      .optional({ nullable: true })
      .isISO8601().withMessage("Date invalide"),
  ],
  ctrl.publierActualite
);

router.get("/",
  proteger,
  ctrl.listerActualites
);

router.put("/:id",
  proteger,
  autoriser("agent_scolarite","admin"),
  [
    body("titre").optional().notEmpty().trim(),
    body("contenu").optional().isLength({ min: 10, max: 2000 }).trim(),
    body("categorie").optional().isIn(CATEGORIES),
  ],
  ctrl.modifierActualite
);

router.patch("/:id/visible",
  proteger,
  autoriser("agent_scolarite","admin"),
  ctrl.toggleVisible
);

router.delete("/:id",
  proteger,
  autoriser("agent_scolarite","admin"),
  ctrl.supprimerActualite
);

module.exports = router;