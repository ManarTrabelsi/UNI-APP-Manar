const express  = require("express");
const router   = express.Router();
const { body } = require("express-validator");
const { proteger, autoriser } = require("../middleware/auth.middleware");
const ctrl = require("../controllers/notes.controller");

router.get("/mes-notes",
  proteger,
  autoriser("etudiant"),
  ctrl.mesNotes
);

router.get("/",
  proteger,
  autoriser("agent_scolarite","admin"),
  ctrl.listerNotes
);

router.post("/",
  proteger,
  autoriser("agent_scolarite","admin"),
  [
    body("etudiant")
      .notEmpty().withMessage("L'étudiant est requis")
      .isMongoId().withMessage("ID étudiant invalide"),
    body("module")
      .notEmpty().withMessage("Le module est requis").trim(),
    body("note")
      .isFloat({ min: 0, max: 20 }).withMessage("Note entre 0 et 20"),
    body("type")
      .optional()
      .isIn(["examen","controle","tp","projet"]).withMessage("Type invalide"),
    body("semestre")
      .optional()
      .isIn(["S1","S2","S3","S4","S5","S6"]).withMessage("Semestre invalide"),
  ],
  ctrl.publierNote
);

router.patch("/:id",
  proteger,
  autoriser("agent_scolarite","admin"),
  [
    body("note")
      .optional()
      .isFloat({ min: 0, max: 20 }).withMessage("Note entre 0 et 20"),
  ],
  ctrl.modifierNote
);

router.delete("/:id",
  proteger,
  autoriser("agent_scolarite","admin"),
  ctrl.supprimerNote
);

module.exports = router;