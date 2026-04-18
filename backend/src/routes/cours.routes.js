const express  = require("express");
const router   = express.Router();
const { body } = require("express-validator");
const { proteger, autoriser } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const ctrl   = require("../controllers/cours.controller");

const MODULES_VALIDES = [
  "mathematiques","informatique","physique","electronique",
  "automatique","reseaux","base_de_donnees","genie_logiciel","autre",
];
const NIVEAUX_VALIDES = ["L1","L2","L3","M1","M2"];

router.post("/",
  proteger,
  autoriser("enseignant"),
  upload.single("fichierSupport"),
  [
    body("titre")
      .notEmpty().withMessage("Le titre est requis")
      .isLength({ max: 100 }).withMessage("Maximum 100 caractères")
      .trim(),
    body("module")
      .isIn(MODULES_VALIDES).withMessage("Module invalide"),
    body("niveau")
      .optional()
      .isIn(NIVEAUX_VALIDES).withMessage("Niveau invalide"),
    body("description")
      .optional()
      .isLength({ max: 500 }).withMessage("Maximum 500 caractères")
      .trim(),
  ],
  ctrl.deposerCours
);

router.get("/mes-cours",
  proteger,
  autoriser("enseignant"),
  ctrl.mesCours
);

router.get("/mes-modules",
  proteger,
  autoriser("enseignant"),
  ctrl.mesModules
);

router.get("/etudiants",
  proteger,
  autoriser("enseignant", "admin"),
  ctrl.listeEtudiants
);

router.get("/",
  proteger,
  autoriser("etudiant","enseignant","agent_scolarite","admin"),
  ctrl.listerCours
);

router.put("/:id",
  proteger,
  autoriser("enseignant","admin"),
  upload.single("fichierSupport"),
  [
    body("titre").optional().notEmpty().trim(),
    body("module").optional().isIn(MODULES_VALIDES),
    body("niveau").optional().isIn(NIVEAUX_VALIDES),
  ],
  ctrl.modifierCours
);

router.delete("/:id",
  proteger,
  autoriser("enseignant","admin"),
  ctrl.supprimerCours
);

module.exports = router;