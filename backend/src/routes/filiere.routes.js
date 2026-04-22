const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Filiere = require("../models/Filiere");

// ========== GET toutes les filières (protégé) ==========
router.get("/", proteger, autoriser("admin", "scolarite", "chef_departement"), async (req, res) => {
  try {
    const filieres = await Filiere.find().populate("directeur", "nom prenom");
    res.json({ success: true, count: filieres.length, filieres });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET une filière par ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const filiere = await Filiere.findById(req.params.id).populate("directeur", "nom prenom");
    if (!filiere) {
      return res.status(404).json({ success: false, message: "Filière non trouvée" });
    }
    res.json({ success: true, filiere });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== POST créer une filière (admin seulement) ==========
router.post("/", proteger, autoriser("admin"), async (req, res) => {
  try {
    const { code, nom, departement, description } = req.body;
    
    const existing = await Filiere.findOne({ code });
    if (existing) {
      return res.status(400).json({ success: false, message: "Ce code existe déjà" });
    }
    
    const filiere = await Filiere.create({ code, nom, departement, description });
    res.status(201).json({ success: true, message: "Filière créée", filiere });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PUT modifier une filière ==========
router.put("/:id", proteger, autoriser("admin"), async (req, res) => {
  try {
    const filiere = await Filiere.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!filiere) {
      return res.status(404).json({ success: false, message: "Filière non trouvée" });
    }
    res.json({ success: true, message: "Filière modifiée", filiere });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== DELETE supprimer une filière ==========
router.delete("/:id", proteger, autoriser("admin"), async (req, res) => {
  try {
    const filiere = await Filiere.findByIdAndDelete(req.params.id);
    if (!filiere) {
      return res.status(404).json({ success: false, message: "Filière non trouvée" });
    }
    res.json({ success: true, message: "Filière supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET route publique pour tester ==========
router.get("/public/liste", async (req, res) => {
  try {
    const filieres = await Filiere.find().select("code nom");
    res.json({ success: true, filieres });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;