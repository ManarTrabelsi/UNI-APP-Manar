const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Evaluation = require("../models/Evaluation");
const ECUE = require("../models/ECUE");
const Groupe = require("../models/Groupe");

// ========== LISTER LES ÉVALUATIONS ==========
router.get("/", proteger, autoriser("enseignant", "scolarite", "admin"), async (req, res) => {
  try {
    const { ecue, groupe, type } = req.query;
    const filter = {};
    if (ecue) filter.ecue = ecue;
    if (groupe) filter.groupe = groupe;
    if (type) filter.type = type;
    
    const evaluations = await Evaluation.find(filter)
      .populate("ecue", "codeECUE nom")
      .populate("groupe", "nom")
      .sort({ date: -1 });
    
    res.json({ success: true, count: evaluations.length, evaluations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== CRÉER UNE ÉVALUATION ==========
router.post("/", proteger, autoriser("enseignant", "scolarite"), async (req, res) => {
  try {
    const { ecue, groupe, type, titre, date, coefficient, bareme } = req.body;
    
    const ecueExists = await ECUE.findById(ecue);
    if (!ecueExists) {
      return res.status(404).json({ success: false, message: "ECUE non trouvé" });
    }
    
    const groupeExists = await Groupe.findById(groupe);
    if (!groupeExists) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    
    const evaluation = await Evaluation.create({
      ecue, groupe, type, titre, date, coefficient: coefficient || 1, bareme: bareme || 20
    });
    
    res.status(201).json({ success: true, message: "Évaluation créée", evaluation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== MODIFIER UNE ÉVALUATION ==========
router.put("/:id", proteger, autoriser("enseignant", "scolarite"), async (req, res) => {
  try {
    const evaluation = await Evaluation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!evaluation) {
      return res.status(404).json({ success: false, message: "Évaluation non trouvée" });
    }
    res.json({ success: true, message: "Évaluation modifiée", evaluation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== SUPPRIMER UNE ÉVALUATION ==========
router.delete("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const evaluation = await Evaluation.findByIdAndDelete(req.params.id);
    if (!evaluation) {
      return res.status(404).json({ success: false, message: "Évaluation non trouvée" });
    }
    res.json({ success: true, message: "Évaluation supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== ÉVALUATIONS PAR ECUE ET GROUPE ==========
router.get("/ecue/:ecueId/groupe/:groupeId", proteger, async (req, res) => {
  try {
    const evaluations = await Evaluation.find({
      ecue: req.params.ecueId,
      groupe: req.params.groupeId,
      actif: true
    }).sort({ date: 1 });
    
    res.json({ success: true, count: evaluations.length, evaluations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;