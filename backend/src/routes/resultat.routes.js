const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const {
  calculerECUE,
  calculerUE,
  calculerSemestre,
  calculerAnnee,
  sauvegarderResultats,
  genererReleve,
  monReleve,
  classementGroupe,
  mesResultats,
} = require("../controllers/resultat.controller");

// ========== ROUTES ÉTUDIANT ==========
router.get("/mes-resultats", proteger, autoriser("etudiant"), mesResultats);
router.get("/mon-releve", proteger, autoriser("etudiant"), monReleve);
router.get("/mon-releve/:anneeUniversitaire", proteger, autoriser("etudiant"), monReleve);

// ========== ROUTES ADMIN/SCOLARITÉ ==========
router.post("/sauvegarder", proteger, autoriser("admin", "scolarite"), sauvegarderResultats);
router.get("/releve/:etudiantId", proteger, autoriser("admin", "scolarite"), genererReleve);
router.get("/classement/groupe/:groupeId/annee/:anneeUniversitaire", 
  proteger, 
  autoriser("admin", "scolarite", "enseignant"), 
  classementGroupe
);

// ========== ROUTES DE CALCUL DÉTAILLÉ ==========
router.get("/calcul/ecue/:etudiantId/:ecueId/:inscriptionId", 
  proteger, 
  autoriser("admin", "scolarite"), 
  calculerECUE
);
router.get("/calcul/ue/:etudiantId/:ueId/:inscriptionId", 
  proteger, 
  autoriser("admin", "scolarite"), 
  calculerUE
);
router.get("/calcul/semestre/:etudiantId/:inscriptionId/:semestre", 
  proteger, 
  autoriser("admin", "scolarite"), 
  calculerSemestre
);
router.get("/calcul/annee/:etudiantId/:inscriptionId", 
  proteger, 
  autoriser("admin", "scolarite"), 
  calculerAnnee
);

module.exports = router;