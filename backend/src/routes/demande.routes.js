const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Demande = require("../models/Demande");

// Configuration multer pour les fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../../uploads/demandes");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// ========== MES DEMANDES (étudiant) ==========
router.get("/mes-demandes", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    const demandes = await Demande.find({ etudiant: req.user._id })
      .populate("traitePar", "nom prenom")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: demandes.length, demandes });
  } catch (error) {
    console.error("Erreur GET /mes-demandes:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== CRÉER UNE DEMANDE (avec fichier) ==========
router.post("/", proteger, autoriser("etudiant"), upload.single("fichierJoint"), async (req, res) => {
  try {
    const { type, description } = req.body;
    
    if (!type || !description) {
      return res.status(400).json({ 
        success: false, 
        message: "Le type et la description sont requis" 
      });
    }
    
    const fichierJoint = req.file ? `/uploads/demandes/${req.file.filename}` : null;
    
    const demande = await Demande.create({
      etudiant: req.user._id,
      type,
      description,
      fichierJoint,
      statut: "en_attente"
    });
    
    await demande.populate("etudiant", "nom prenom email");
    
    res.status(201).json({ 
      success: true, 
      message: "Demande créée avec succès", 
      demande 
    });
  } catch (error) {
    console.error("Erreur POST /demandes:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== OBTENIR UNE DEMANDE PAR ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const demande = await Demande.findById(req.params.id)
      .populate("etudiant", "nom prenom email")
      .populate("traitePar", "nom prenom");
    
    if (!demande) {
      return res.status(404).json({ success: false, message: "Demande non trouvée" });
    }
    
    // Vérifier les droits d'accès
    if (req.user.role === "etudiant" && demande.etudiant._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Accès refusé" });
    }
    
    res.json({ success: true, demande });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }
    console.error("Erreur GET /demandes/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== MODIFIER UNE DEMANDE ==========
router.put("/:id", proteger, autoriser("etudiant"), upload.single("fichierJoint"), async (req, res) => {
  try {
    const { type, description } = req.body;
    
    const demande = await Demande.findById(req.params.id);
    if (!demande) {
      return res.status(404).json({ success: false, message: "Demande non trouvée" });
    }
    
    // Vérifier que c'est bien l'étudiant propriétaire
    if (demande.etudiant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Non autorisé" });
    }
    
    // Vérifier que la demande n'est pas déjà traitée
    if (demande.statut !== "en_attente") {
      return res.status(400).json({ 
        success: false, 
        message: "Impossible de modifier une demande déjà traitée" 
      });
    }
    
    // Gérer le nouveau fichier
    if (req.file) {
      if (demande.fichierJoint) {
        const oldFile = path.join(__dirname, "../../", demande.fichierJoint);
        if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
      }
      demande.fichierJoint = `/uploads/demandes/${req.file.filename}`;
    }
    
    demande.type = type || demande.type;
    demande.description = description || demande.description;
    await demande.save();
    
    res.json({ 
      success: true, 
      message: "Demande modifiée avec succès", 
      demande 
    });
  } catch (error) {
    console.error("Erreur PUT /demandes/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== TOUTES LES DEMANDES (admin) ==========
router.get("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { statut, type, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (statut) filter.statut = statut;
    if (type) filter.type = type;
    
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Demande.countDocuments(filter);
    
    let demandes = await Demande.find(filter)
      .populate("etudiant", "nom prenom email")
      .populate("traitePar", "nom prenom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    // Filtrer par recherche si nécessaire
    if (search) {
      demandes = demandes.filter(d => 
        d.etudiant?.nom?.toLowerCase().includes(search.toLowerCase()) ||
        d.etudiant?.prenom?.toLowerCase().includes(search.toLowerCase()) ||
        d.etudiant?.email?.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    res.json({ 
      success: true, 
      total, 
      page: Number(page), 
      totalPages: Math.ceil(total / Number(limit)),
      count: demandes.length, 
      demandes 
    });
  } catch (error) {
    console.error("Erreur GET /demandes:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== CHANGER STATUT ==========
router.patch("/:id/statut", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { statut, commentaireAgent } = req.body;
    
    if (!statut) {
      return res.status(400).json({ success: false, message: "Le statut est requis" });
    }
    
    const demande = await Demande.findById(req.params.id);
    if (!demande) {
      return res.status(404).json({ success: false, message: "Demande non trouvée" });
    }
    
    demande.statut = statut;
    demande.commentaireAgent = commentaireAgent || "";
    demande.traitePar = req.user._id;
    demande.dateTraitement = new Date();
    await demande.save();
    
    await demande.populate("etudiant", "nom prenom email");
    await demande.populate("traitePar", "nom prenom");
    
    res.json({ 
      success: true, 
      message: `Statut changé à ${statut}`, 
      demande 
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }
    console.error("Erreur PATCH /demandes/:id/statut:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== SUPPRIMER UNE DEMANDE ==========
router.delete("/:id", proteger, async (req, res) => {
  try {
    const demande = await Demande.findById(req.params.id);
    if (!demande) {
      return res.status(404).json({ success: false, message: "Demande non trouvée" });
    }
    
    // Vérifier les droits
    if (req.user.role === "etudiant") {
      if (demande.etudiant.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: "Accès refusé" });
      }
      if (demande.statut !== "en_attente") {
        return res.status(400).json({ 
          success: false, 
          message: "Impossible de supprimer une demande déjà traitée" 
        });
      }
    }
    
    // Supprimer le fichier joint
    if (demande.fichierJoint) {
      const filePath = path.join(__dirname, "../../", demande.fichierJoint);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    
    await demande.deleteOne();
    
    res.json({ 
      success: true, 
      message: "Demande supprimée avec succès" 
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }
    console.error("Erreur DELETE /demandes/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== STATISTIQUES DES DEMANDES ==========
router.get("/stats/globales", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const total = await Demande.countDocuments();
    const enAttente = await Demande.countDocuments({ statut: "en_attente" });
    const enCours = await Demande.countDocuments({ statut: "en_cours" });
    const traitees = await Demande.countDocuments({ statut: "traitee" });
    const refusees = await Demande.countDocuments({ statut: "refusee" });
    
    const parType = await Demande.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);
    
    res.json({
      success: true,
      stats: {
        total,
        enAttente,
        enCours,
        traitees,
        refusees,
        tauxTraitement: total > 0 ? ((traitees + refusees) / total * 100).toFixed(1) : 0
      },
      parType
    });
  } catch (error) {
    console.error("Erreur GET /stats/globales:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;