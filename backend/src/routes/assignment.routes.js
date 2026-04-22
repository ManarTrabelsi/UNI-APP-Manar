const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { proteger, autoriser } = require("../middleware/auth.middleware");
const assignmentController = require("../controllers/assignment.controller");

// Configuration multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../../uploads/submissions");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

// Routes étudiant
router.get("/mes-devoirs", proteger, autoriser("etudiant"), assignmentController.mesAssignments);
router.get("/:id", proteger, assignmentController.detailAssignment);
router.post(
  "/:id/soumettre",
  proteger,
  autoriser("etudiant"),
  upload.single("fichier"),
  assignmentController.soumettreAssignment
);
// ========== ROUTES ENSEIGNANT ==========
// Récupérer les devoirs de l'enseignant
router.get("/enseignant/mes-devoirs", proteger, autoriser("enseignant"), assignmentController.mesDevoirsEnseignant);

// Récupérer les soumissions d'un devoir
router.get("/:id/soumissions", proteger, autoriser("enseignant"), assignmentController.getSoumissions);

// Noter une soumission
router.put("/soumissions/:id/noter", proteger, autoriser("enseignant"), assignmentController.noterSoumission);
// Routes enseignant/admin
router.post(
  "/",
  proteger,
  autoriser("enseignant", "admin"),
  upload.single("fichierConsigne"),
  assignmentController.creerAssignment
);

module.exports = router;