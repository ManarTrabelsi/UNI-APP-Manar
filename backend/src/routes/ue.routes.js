const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const UE = require("../models/UE");
const Niveau = require("../models/Niveau");

// ========== GET toutes les UE ==========
router.get("/", proteger, async (req, res) => {
  try {
    const { niveau, semestre } = req.query;
    const filter = {};
    if (niveau) filter.niveau = niveau;
    if (semestre) filter.semestre = semestre;
    
    const ues = await UE.find(filter).populate("niveau", "nom cycle");
    res.json({ success: true, count: ues.length, ues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET une UE par ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const ue = await UE.findById(req.params.id).populate("niveau", "nom cycle");
    if (!ue) {
      return res.status(404).json({ success: false, message: "UE non trouvée" });
    }
    res.json({ success: true, ue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== POST créer une UE ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { codeUE, nom, credits, coefficient, semestre, niveau } = req.body;
    
    const niveauExists = await Niveau.findById(niveau);
    if (!niveauExists) {
      return res.status(404).json({ success: false, message: "Niveau non trouvé" });
    }
    
    const ue = await UE.create({ codeUE, nom, credits, coefficient, semestre, niveau });
    res.status(201).json({ success: true, message: "UE créée", ue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;