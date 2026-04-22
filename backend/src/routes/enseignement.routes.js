const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Enseignement = require("../models/Enseignement");
const User = require("../models/User");
const ECUE = require("../models/ECUE");
const Groupe = require("../models/Groupe");

// ========== MES ENSEIGNEMENTS (enseignant connecté) ==========
router.get("/mes-enseignements", proteger, autoriser("enseignant"), async (req, res) => {
  try {
    const enseignements = await Enseignement.find({ enseignant: req.user._id, actif: true })
      .populate("ecue", "codeECUE nom coefficient regime")
      .populate("groupe", "nom");
    
    res.json({ success: true, count: enseignements.length, enseignements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== LISTER TOUS LES ENSEIGNEMENTS ==========
router.get("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { enseignant, ecue, semestre, anneeUniversitaire } = req.query;
    const filter = {};
    if (enseignant) filter.enseignant = enseignant;
    if (ecue) filter.ecue = ecue;
    if (semestre) filter.semestre = semestre;
    if (anneeUniversitaire) filter.anneeUniversitaire = anneeUniversitaire;
    
    const enseignements = await Enseignement.find(filter)
      .populate("enseignant", "nom prenom email")
      .populate("ecue", "codeECUE nom")
      .populate("groupe", "nom");
    
    res.json({ success: true, count: enseignements.length, enseignements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== AFFECTER UN ENSEIGNANT ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { enseignant, ecue, groupe, semestre, anneeUniversitaire } = req.body;
    
    const enseignantExists = await User.findById(enseignant);
    if (!enseignantExists || enseignantExists.role !== "enseignant") {
      return res.status(404).json({ success: false, message: "Enseignant non trouvé" });
    }
    
    const ecueExists = await ECUE.findById(ecue);
    if (!ecueExists) {
      return res.status(404).json({ success: false, message: "ECUE non trouvé" });
    }
    
    const groupeExists = await Groupe.findById(groupe);
    if (!groupeExists) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    
    const enseignement = await Enseignement.create({
      enseignant, ecue, groupe, semestre, anneeUniversitaire
    });
    
    res.status(201).json({ success: true, message: "Enseignant affecté", enseignement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== SUPPRIMER UN ENSEIGNEMENT ==========
router.delete("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const enseignement = await Enseignement.findByIdAndDelete(req.params.id);
    if (!enseignement) {
      return res.status(404).json({ success: false, message: "Enseignement non trouvé" });
    }
    res.json({ success: true, message: "Enseignement supprimé" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;