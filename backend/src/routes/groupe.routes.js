const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Groupe = require("../models/Groupe");
const Niveau = require("../models/Niveau");
const Inscription = require("../models/Inscription");
const User = require("../models/User");

// ========== GET tous les groupes ==========
router.get("/", proteger, autoriser("admin", "scolarite", "enseignant"), async (req, res) => {
  try {
    const { niveau, anneeUniversitaire, actif } = req.query;
    const filter = {};
    if (niveau) filter.niveau = niveau;
    if (anneeUniversitaire) filter.anneeUniversitaire = anneeUniversitaire;
    if (actif !== undefined) filter.actif = actif === "true";
    
    const groupes = await Groupe.find(filter)
      .populate("niveau", "nom cycle")
      .sort({ nom: 1 });
    
    res.json({ success: true, count: groupes.length, groupes });
  } catch (error) {
    console.error("Erreur GET /groupes:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET un groupe par ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const groupe = await Groupe.findById(req.params.id)
      .populate("niveau", "nom cycle filiere");
    
    if (!groupe) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    
    res.json({ success: true, groupe });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID de groupe invalide" });
    }
    console.error("Erreur GET /groupes/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET les étudiants d'un groupe ==========
router.get("/:id/etudiants", proteger, autoriser("admin", "scolarite", "enseignant"), async (req, res) => {
  try {
    const groupe = await Groupe.findById(req.params.id);
    if (!groupe) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    
    const inscriptions = await Inscription.find({ 
      groupe: req.params.id, 
      statut: "active" 
    }).populate("etudiant", "nom prenom email");
    
    const etudiants = inscriptions.map(ins => ins.etudiant);
    
    res.json({ success: true, count: etudiants.length, etudiants });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID de groupe invalide" });
    }
    console.error("Erreur GET /groupes/:id/etudiants:", error);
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
    
    // Vérifier si un groupe avec le même nom existe déjà pour ce niveau et année
    const existingGroupe = await Groupe.findOne({ 
      nom, 
      niveau, 
      anneeUniversitaire 
    });
    if (existingGroupe) {
      return res.status(400).json({ 
        success: false, 
        message: "Un groupe avec ce nom existe déjà pour ce niveau et cette année" 
      });
    }
    
    const groupe = await Groupe.create({
      nom,
      niveau,
      anneeUniversitaire: anneeUniversitaire || new Date().getFullYear() + "-" + (new Date().getFullYear() + 1),
      capaciteMax: capaciteMax || 40,
      effectifActuel: 0,
      actif: true
    });
    
    await groupe.populate("niveau", "nom cycle");
    
    res.status(201).json({ success: true, message: "Groupe créé avec succès", groupe });
  } catch (error) {
    console.error("Erreur POST /groupes:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PUT modifier un groupe ==========
router.put("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { nom, niveau, anneeUniversitaire, capaciteMax, actif } = req.body;
    
    const groupe = await Groupe.findById(req.params.id);
    if (!groupe) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    
    if (niveau && niveau !== groupe.niveau.toString()) {
      const niveauExists = await Niveau.findById(niveau);
      if (!niveauExists) {
        return res.status(404).json({ success: false, message: "Niveau non trouvé" });
      }
    }
    
    // Vérifier l'unicité du nom
    if (nom && nom !== groupe.nom) {
      const existingGroupe = await Groupe.findOne({ 
        nom, 
        niveau: niveau || groupe.niveau, 
        anneeUniversitaire: anneeUniversitaire || groupe.anneeUniversitaire 
      });
      if (existingGroupe && existingGroupe._id.toString() !== req.params.id) {
        return res.status(400).json({ 
          success: false, 
          message: "Un groupe avec ce nom existe déjà" 
        });
      }
    }
    
    const updatedGroupe = await Groupe.findByIdAndUpdate(
      req.params.id,
      {
        nom: nom || groupe.nom,
        niveau: niveau || groupe.niveau,
        anneeUniversitaire: anneeUniversitaire || groupe.anneeUniversitaire,
        capaciteMax: capaciteMax !== undefined ? capaciteMax : groupe.capaciteMax,
        actif: actif !== undefined ? actif : groupe.actif
      },
      { new: true, runValidators: true }
    ).populate("niveau", "nom cycle");
    
    res.json({ success: true, message: "Groupe modifié avec succès", groupe: updatedGroupe });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID de groupe invalide" });
    }
    console.error("Erreur PUT /groupes/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== DELETE supprimer un groupe ==========
router.delete("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const groupe = await Groupe.findById(req.params.id);
    if (!groupe) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    
    // Vérifier s'il y a des inscriptions
    const inscriptions = await Inscription.countDocuments({ groupe: req.params.id });
    if (inscriptions > 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Impossible de supprimer : ${inscriptions} étudiant(s) sont inscrits dans ce groupe` 
      });
    }
    
    await Groupe.deleteOne({ _id: req.params.id });
    
    res.json({ success: true, message: "Groupe supprimé avec succès" });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID de groupe invalide" });
    }
    console.error("Erreur DELETE /groupes/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;