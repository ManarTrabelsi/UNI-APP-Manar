const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Niveau = require("../models/Niveau");
const Filiere = require("../models/Filiere");

// ========== GET tous les niveaux ==========
router.get("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { filiere, cycle, actif, page = 1, limit = 100 } = req.query;
    const filter = {};
    if (filiere) filter.filiere = filiere;
    if (cycle) filter.cycle = cycle;
    if (actif !== undefined) filter.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Niveau.countDocuments(filter);

    const niveaux = await Niveau.find(filter)
      .populate("filiere", "code nom")
      .sort({ nom: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      niveaux,
    });
  } catch (error) {
    console.error("Erreur GET /niveaux:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET un niveau par ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const niveau = await Niveau.findById(req.params.id).populate("filiere", "code nom");
    if (!niveau) {
      return res.status(404).json({ success: false, message: "Niveau non trouvé" });
    }
    res.json({ success: true, niveau });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID de niveau invalide" });
    }
    console.error("Erreur GET /niveaux/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== POST créer un niveau ==========
router.post("/", proteger, autoriser("admin"), async (req, res) => {
  try {
    const { nom, cycle, filiere, semestreDebut, semestreFin, creditTotal, seuilValidation } = req.body;
    
    const filiereExists = await Filiere.findById(filiere);
    if (!filiereExists) {
      return res.status(404).json({ success: false, message: "Filière non trouvée" });
    }
    
    // Vérifier si le niveau existe déjà pour cette filière
    const existing = await Niveau.findOne({ nom, filiere });
    if (existing) {
      return res.status(400).json({ success: false, message: "Ce niveau existe déjà pour cette filière" });
    }
    
    const niveau = await Niveau.create({
      nom,
      cycle,
      filiere,
      semestreDebut,
      semestreFin,
      creditTotal: creditTotal || 60,
      seuilValidation: seuilValidation || 10,
      actif: true
    });
    
    await niveau.populate("filiere", "code nom");
    
    res.status(201).json({ success: true, message: "Niveau créé avec succès", niveau });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Ce niveau existe déjà pour cette filière" });
    }
    console.error("Erreur POST /niveaux:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PUT modifier un niveau ==========
router.put("/:id", proteger, autoriser("admin"), async (req, res) => {
  try {
    const { nom, cycle, filiere, semestreDebut, semestreFin, creditTotal, seuilValidation, actif } = req.body;
    
    const niveau = await Niveau.findById(req.params.id);
    if (!niveau) {
      return res.status(404).json({ success: false, message: "Niveau non trouvé" });
    }
    
    // Vérifier la filière si modifiée
    if (filiere && filiere !== niveau.filiere.toString()) {
      const filiereExists = await Filiere.findById(filiere);
      if (!filiereExists) {
        return res.status(404).json({ success: false, message: "Filière non trouvée" });
      }
    }
    
    // Vérifier l'unicité du nom pour cette filière
    if (nom && nom !== niveau.nom) {
      const existing = await Niveau.findOne({ 
        nom, 
        filiere: filiere || niveau.filiere 
      });
      if (existing && existing._id.toString() !== req.params.id) {
        return res.status(400).json({ success: false, message: "Ce niveau existe déjà pour cette filière" });
      }
    }
    
    const updatedNiveau = await Niveau.findByIdAndUpdate(
      req.params.id,
      {
        nom: nom || niveau.nom,
        cycle: cycle || niveau.cycle,
        filiere: filiere || niveau.filiere,
        semestreDebut: semestreDebut || niveau.semestreDebut,
        semestreFin: semestreFin || niveau.semestreFin,
        creditTotal: creditTotal !== undefined ? creditTotal : niveau.creditTotal,
        seuilValidation: seuilValidation !== undefined ? seuilValidation : niveau.seuilValidation,
        actif: actif !== undefined ? actif : niveau.actif
      },
      { new: true, runValidators: true }
    ).populate("filiere", "code nom");
    
    res.json({ success: true, message: "Niveau modifié avec succès", niveau: updatedNiveau });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID de niveau invalide" });
    }
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Ce niveau existe déjà pour cette filière" });
    }
    console.error("Erreur PUT /niveaux/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== DELETE supprimer un niveau ==========
router.delete("/:id", proteger, autoriser("admin"), async (req, res) => {
  try {
    const niveau = await Niveau.findById(req.params.id);
    if (!niveau) {
      return res.status(404).json({ success: false, message: "Niveau non trouvé" });
    }
    
    // Vérifier les dépendances (groupes, UE)
    const Groupe = require("../models/Groupe");
    const UE = require("../models/UE");
    
    const groupesAssocies = await Groupe.countDocuments({ niveau: req.params.id });
    if (groupesAssocies > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${groupesAssocies} groupe(s) sont associés à ce niveau`
      });
    }
    
    const uesAssociees = await UE.countDocuments({ niveau: req.params.id });
    if (uesAssociees > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${uesAssociees} UE(s) sont associées à ce niveau`
      });
    }
    
    await niveau.deleteOne();
    
    res.json({ success: true, message: "Niveau supprimé avec succès" });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID de niveau invalide" });
    }
    console.error("Erreur DELETE /niveaux/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;