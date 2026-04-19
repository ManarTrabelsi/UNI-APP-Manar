const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Demande = require("../models/Demande");

// ========== MES DEMANDES (étudiant) ==========
router.get("/mes-demandes", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    const demandes = await Demande.find({ etudiant: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: demandes.length, demandes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== CRÉER UNE DEMANDE ==========
router.post("/", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    const { type, description } = req.body;
    const demande = await Demande.create({
      etudiant: req.user._id,
      type,
      description
    });
    res.status(201).json({ success: true, message: "Demande créée", demande });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== TOUTES LES DEMANDES (admin) ==========
router.get("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { statut, type } = req.query;
    const filter = {};
    if (statut) filter.statut = statut;
    if (type) filter.type = type;
    
    const demandes = await Demande.find(filter)
      .populate("etudiant", "nom prenom email")
      .populate("traitePar", "nom prenom")
      .sort({ createdAt: -1 });
    
    res.json({ success: true, count: demandes.length, demandes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== CHANGER STATUT ==========
router.patch("/:id/statut", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { statut, commentaireAgent } = req.body;
    const demande = await Demande.findByIdAndUpdate(
      req.params.id,
      { statut, commentaireAgent, traitePar: req.user._id, dateTraitement: Date.now() },
      { new: true }
    );
    if (!demande) {
      return res.status(404).json({ success: false, message: "Demande non trouvée" });
    }
    res.json({ success: true, message: `Statut changé à ${statut}`, demande });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;