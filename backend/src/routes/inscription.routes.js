const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Inscription = require("../models/Inscription");
const User = require("../models/User");
const Groupe = require("../models/Groupe");

// ========== MES INSCRIPTIONS (étudiant) ==========
router.get("/mes-inscriptions", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    const inscriptions = await Inscription.find({ etudiant: req.user._id })
      .populate({
        path: "groupe",
        populate: { path: "niveau", populate: { path: "filiere" } }
      })
      .sort({ anneeUniversitaire: -1 });
    
    res.json({ success: true, count: inscriptions.length, inscriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== LISTER TOUTES LES INSCRIPTIONS ==========
router.get("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { groupe, anneeUniversitaire, statut } = req.query;
    const filter = {};
    if (groupe) filter.groupe = groupe;
    if (anneeUniversitaire) filter.anneeUniversitaire = anneeUniversitaire;
    if (statut) filter.statut = statut;
    
    const inscriptions = await Inscription.find(filter)
      .populate("etudiant", "nom prenom email")
      .populate({
        path: "groupe",
        populate: { path: "niveau", populate: { path: "filiere" } }
      });
    
    res.json({ success: true, count: inscriptions.length, inscriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== INSCRIRE UN ÉTUDIANT ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { etudiant, groupe, anneeUniversitaire } = req.body;
    
    const etudiantExists = await User.findById(etudiant);
    if (!etudiantExists || etudiantExists.role !== "etudiant") {
      return res.status(404).json({ success: false, message: "Étudiant non trouvé" });
    }
    
    const groupeExists = await Groupe.findById(groupe);
    if (!groupeExists) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    
    // Vérifier si déjà inscrit cette année
    const existing = await Inscription.findOne({
      etudiant,
      anneeUniversitaire: anneeUniversitaire || groupeExists.anneeUniversitaire
    });
    
    if (existing) {
      return res.status(400).json({ success: false, message: "Déjà inscrit cette année" });
    }
    
    const inscription = await Inscription.create({
      etudiant,
      groupe,
      anneeUniversitaire: anneeUniversitaire || groupeExists.anneeUniversitaire
    });
    
    // Augmenter l'effectif du groupe
    groupeExists.effectifActuel += 1;
    await groupeExists.save();
    
    res.status(201).json({ success: true, message: "Étudiant inscrit", inscription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== MODIFIER STATUT INSCRIPTION ==========
router.patch("/:id/statut", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { statut } = req.body;
    const inscription = await Inscription.findByIdAndUpdate(
      req.params.id,
      { statut },
      { new: true }
    );
    if (!inscription) {
      return res.status(404).json({ success: false, message: "Inscription non trouvée" });
    }
    res.json({ success: true, message: "Statut mis à jour", inscription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;