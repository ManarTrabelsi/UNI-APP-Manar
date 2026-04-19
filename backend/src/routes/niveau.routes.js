const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Niveau = require("../models/Niveau");
const Filiere = require("../models/Filiere");

// ========== GET tous les niveaux ==========
router.get("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { filiere, cycle } = req.query;
    const filter = {};
    if (filiere) filter.filiere = filiere;
    if (cycle) filter.cycle = cycle;
    
    const niveaux = await Niveau.find(filter).populate("filiere", "code nom");
    res.json({ success: true, count: niveaux.length, niveaux });
  } catch (error) {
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
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== POST créer un niveau ==========
router.post("/", proteger, autoriser("admin"), async (req, res) => {
  try {
    const { nom, cycle, filiere, semestreDebut, semestreFin } = req.body;
    
    const filiereExists = await Filiere.findById(filiere);
    if (!filiereExists) {
      return res.status(404).json({ success: false, message: "Filière non trouvée" });
    }
    
    const niveau = await Niveau.create({
      nom, cycle, filiere, semestreDebut, semestreFin,
      creditTotal: 60, seuilValidation: 10
    });
    
    res.status(201).json({ success: true, message: "Niveau créé", niveau });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;