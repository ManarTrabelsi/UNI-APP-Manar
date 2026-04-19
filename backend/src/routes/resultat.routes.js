const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Resultat = require("../models/Resultat");
const Inscription = require("../models/Inscription");

// ========== MES RÉSULTATS (étudiant) ==========
router.get("/mes-resultats", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    const inscriptions = await Inscription.find({ etudiant: req.user._id })
      .populate({
        path: "groupe",
        populate: { path: "niveau", populate: { path: "filiere" } }
      });
    
    const resultats = await Resultat.find({ etudiant: req.user._id })
      .populate("ecue", "codeECUE nom")
      .populate("ue", "codeUE nom credits")
      .sort({ semestre: 1, type: 1 });
    
    // Grouper par année universitaire
    const parAnnee = {};
    for (const res of resultats) {
      if (!parAnnee[res.anneeUniversitaire]) {
        parAnnee[res.anneeUniversitaire] = [];
      }
      parAnnee[res.anneeUniversitaire].push(res);
    }
    
    res.json({
      success: true,
      inscriptions,
      resultats: parAnnee,
      total: resultats.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== RÉSULTATS D'UNE INSCRIPTION ==========
router.get("/inscription/:inscriptionId", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const resultats = await Resultat.find({ inscription: req.params.inscriptionId })
      .populate("ecue", "codeECUE nom coefficient regime")
      .populate("ue", "codeUE nom credits")
      .sort({ semestre: 1, type: 1 });
    
    res.json({ success: true, count: resultats.length, resultats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;