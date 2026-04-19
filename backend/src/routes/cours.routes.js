const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Cours = require("../models/Cours");
const ECUE = require("../models/ECUE");

// Configuration multer pour les fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../../uploads/cours");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// ========== MES COURS (enseignant) ==========
router.get("/mes-cours", proteger, autoriser("enseignant"), async (req, res) => {
  try {
    const cours = await Cours.find({ enseignant: req.user._id })
      .populate("ecue", "codeECUE nom")
      .sort({ createdAt: -1 });
    
    res.json({ success: true, count: cours.length, cours });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== LISTER TOUS LES COURS ==========
router.get("/", proteger, async (req, res) => {
  try {
    const { ecue, visible } = req.query;
    const filter = {};
    if (ecue) filter.ecue = ecue;
    if (visible !== undefined) filter.visible = visible === "true";
    
    // Les étudiants ne voient que les cours visibles
    if (req.user.role === "etudiant") {
      filter.visible = true;
    }
    
    const cours = await Cours.find(filter)
      .populate("enseignant", "nom prenom")
      .populate("ecue", "codeECUE nom")
      .sort({ createdAt: -1 });
    
    res.json({ success: true, count: cours.length, cours });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== DÉPOSER UN COURS ==========
router.post("/", proteger, autoriser("enseignant"), upload.single("fichier"), async (req, res) => {
  try {
    const { titre, description, ecue, typeFichier } = req.body;
    
    const ecueExists = await ECUE.findById(ecue);
    if (!ecueExists) {
      return res.status(404).json({ success: false, message: "ECUE non trouvé" });
    }
    
    const cours = await Cours.create({
      titre,
      description,
      ecue,
      enseignant: req.user._id,
      fichierSupport: req.file ? `/uploads/cours/${req.file.filename}` : null,
      typeFichier: typeFichier || "pdf"
    });
    
    res.status(201).json({ success: true, message: "Cours déposé", cours });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== VOIR UN COURS (incrémente les vues) ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id)
      .populate("enseignant", "nom prenom")
      .populate("ecue", "codeECUE nom");
    
    if (!cours) {
      return res.status(404).json({ success: false, message: "Cours non trouvé" });
    }
    
    // Incrémenter les vues
    cours.nombreVues += 1;
    await cours.save();
    
    res.json({ success: true, cours });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== SUPPRIMER UN COURS ==========
router.delete("/:id", proteger, autoriser("enseignant", "admin"), async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id);
    if (!cours) {
      return res.status(404).json({ success: false, message: "Cours non trouvé" });
    }
    
    // Vérifier les droits
    if (cours.enseignant.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Non autorisé" });
    }
    
    // Supprimer le fichier
    if (cours.fichierSupport) {
      const filePath = path.join(__dirname, "../../", cours.fichierSupport);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    
    await cours.deleteOne();
    res.json({ success: true, message: "Cours supprimé" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;