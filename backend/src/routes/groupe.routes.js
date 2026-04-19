const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Groupe = require("../models/Groupe");
const Niveau = require("../models/Niveau");

// ========== GET tous les groupes ==========
router.get("/", proteger, autoriser("admin", "scolarite", "enseignant"), async (req, res) => {
  try {
    const { niveau, anneeUniversitaire } = req.query;
    const filter = {};
    if (niveau) filter.niveau = niveau;
    if (anneeUniversitaire) filter.anneeUniversitaire = anneeUniversitaire;
    
    const groupes = await Groupe.find(filter).populate("niveau", "nom cycle");
    res.json({ success: true, count: groupes.length, groupes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET un groupe par ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const groupe = await Groupe.findById(req.params.id).populate("niveau", "nom cycle filiere");
    if (!groupe) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    res.json({ success: true, groupe });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== POST créer un groupe ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { nom, niveau, anneeUniversitaire, capaciteMax } = req.body;
    
    const niveauExists = await Niveau.findById(niveau);
    if (!niveauExists) {
      return res.status(404).json({ success: false, message: "Niveau non trouvé" });
    }
    
    const groupe = await Groupe.create({
      nom, niveau, anneeUniversitaire, capaciteMax: capaciteMax || 40
    });
    
    res.status(201).json({ success: true, message: "Groupe créé", groupe });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;