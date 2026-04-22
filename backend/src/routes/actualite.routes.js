const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Actualite = require("../models/Actualite");

// ========== LISTER LES ACTUALITÉS ==========
router.get("/", proteger, async (req, res) => {
  try {
    const filter = {};
    
    // Pour les étudiants/enseignants, ne voir que les actualités visibles et non expirées
    if (req.user.role === "etudiant" || req.user.role === "enseignant") {
      filter.visible = true;
      filter.$or = [
        { dateExpiration: null },
        { dateExpiration: { $gte: new Date() } }
      ];
    }
    
    const actualites = await Actualite.find(filter)
      .populate("auteur", "nom prenom")
      .sort({ createdAt: -1 });
    
    res.json({ success: true, count: actualites.length, actualites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== ACTUALITÉS RÉCENTES (publique) ==========
router.get("/recentes", async (req, res) => {
  try {
    const actualites = await Actualite.find({
      visible: true,
      $or: [{ dateExpiration: null }, { dateExpiration: { $gte: new Date() } }]
    })
      .populate("auteur", "nom prenom")
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.json({ success: true, count: actualites.length, actualites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PUBLIER UNE ACTUALITÉ ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { titre, contenu, categorie, dateExpiration, visible } = req.body;
    
    const actualite = await Actualite.create({
      titre, contenu, categorie, dateExpiration,
      visible: visible !== undefined ? visible : true,
      auteur: req.user._id
    });
    
    res.status(201).json({ success: true, message: "Actualité publiée", actualite });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== MODIFIER UNE ACTUALITÉ ==========
router.put("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const actualite = await Actualite.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!actualite) {
      return res.status(404).json({ success: false, message: "Actualité non trouvée" });
    }
    res.json({ success: true, message: "Actualité modifiée", actualite });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== SUPPRIMER UNE ACTUALITÉ ==========
router.delete("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const actualite = await Actualite.findByIdAndDelete(req.params.id);
    if (!actualite) {
      return res.status(404).json({ success: false, message: "Actualité non trouvée" });
    }
    res.json({ success: true, message: "Actualité supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;