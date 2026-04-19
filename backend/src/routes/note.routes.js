const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Note = require("../models/Note");
const Evaluation = require("../models/Evaluation");
const User = require("../models/User");

// ========== MES NOTES (étudiant) ==========
router.get("/mes-notes", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    const notes = await Note.find({ etudiant: req.user._id })
      .populate({
        path: "evaluation",
        populate: { path: "ecue", select: "codeECUE nom" }
      })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, count: notes.length, notes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PUBLIER UNE NOTE ==========
router.post("/", proteger, autoriser("enseignant", "scolarite"), async (req, res) => {
  try {
    const { etudiant, evaluation, valeur, commentaire } = req.body;
    
    const evaluationExists = await Evaluation.findById(evaluation);
    if (!evaluationExists) {
      return res.status(404).json({ success: false, message: "Évaluation non trouvée" });
    }
    
    const note = await Note.create({
      etudiant, evaluation, valeur, commentaire,
      publiePar: req.user._id
    });
    
    res.status(201).json({ success: true, message: "Note publiée", note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== MODIFIER UNE NOTE ==========
router.put("/:id", proteger, autoriser("enseignant", "scolarite"), async (req, res) => {
  try {
    const { valeur, commentaire } = req.body;
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { valeur, commentaire, publiePar: req.user._id, datePublication: Date.now() },
      { new: true }
    );
    if (!note) {
      return res.status(404).json({ success: false, message: "Note non trouvée" });
    }
    res.json({ success: true, message: "Note modifiée", note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;