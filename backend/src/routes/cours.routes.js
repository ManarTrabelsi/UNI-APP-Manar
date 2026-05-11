/**
 * Routes cours étudiant enrichies
 * - Cours groupés par UE > ECUE
 * - Accès aux fichiers PDF/supports
 * - Incrémentation des vues
 */
const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Cours = require("../models/Cours");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");
const Inscription = require("../models/Inscription");
const Niveau = require("../models/Niveau");

// ========== MES COURS (étudiant connecté - groupés par matière) ==========
router.get("/mes-cours", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    // Trouver l'inscription active
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      statut: "active",
    }).populate({
      path: "groupe",
      populate: { path: "niveau" },
    });

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Aucune inscription active trouvée",
      });
    }

    const niveauId = inscription.groupe.niveau._id;

    // Récupérer toutes les UE du niveau
    const ues = await UE.find({ niveau: niveauId, actif: true }).sort({
      semestre: 1,
      codeUE: 1,
    });

    const result = [];

    for (const ue of ues) {
      // Récupérer les ECUE de chaque UE
      const ecues = await ECUE.find({ ue: ue._id, actif: true }).sort({
        codeECUE: 1,
      });

      const ecuesAvecCours = [];

      for (const ecue of ecues) {
        // Récupérer les cours visibles de chaque ECUE
        const cours = await Cours.find({ ecue: ecue._id, visible: true })
          .populate("enseignant", "nom prenom email")
          .sort({ createdAt: -1 });

        ecuesAvecCours.push({
          id: ecue._id,
          codeECUE: ecue.codeECUE,
          nom: ecue.nom,
          regime: ecue.regime,
          coefficient: ecue.coefficient,
          cmHeures: ecue.cmHeures,
          tdHeures: ecue.tdHeures,
          tpHeures: ecue.tpHeures,
          totalCours: cours.length,
          cours: cours.map((c) => ({
            id: c._id,
            titre: c.titre,
            description: c.description,
            typeFichier: c.typeFichier,
            fichierSupport: c.fichierSupport,
            nombreVues: c.nombreVues,
            enseignant: c.enseignant,
            createdAt: c.createdAt,
          })),
        });
      }

      if (ecuesAvecCours.length > 0) {
        result.push({
          id: ue._id,
          codeUE: ue.codeUE,
          nom: ue.nom,
          credits: ue.credits,
          semestre: ue.semestre,
          ecues: ecuesAvecCours,
          totalCours: ecuesAvecCours.reduce((sum, e) => sum + e.totalCours, 0),
        });
      }
    }

    res.json({
      success: true,
      niveau: inscription.groupe.niveau?.nom,
      groupe: inscription.groupe.nom,
      anneeUniversitaire: inscription.anneeUniversitaire,
      totalUEs: result.length,
      cours: result,
    });
  } catch (error) {
    console.error("Erreur GET /cours/mes-cours:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== COURS D'UN ECUE SPÉCIFIQUE ==========
router.get("/ecue/:ecueId", proteger, async (req, res) => {
  try {
    const ecue = await ECUE.findById(req.params.ecueId).populate(
      "ue",
      "codeUE nom semestre"
    );
    if (!ecue) {
      return res.status(404).json({ success: false, message: "ECUE introuvable" });
    }

    const filtre = { ecue: req.params.ecueId };
    // Étudiants : uniquement visibles
    if (req.user.role === "etudiant") {
      filtre.visible = true;
    }

    const cours = await Cours.find(filtre)
      .populate("enseignant", "nom prenom email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      ecue: {
        id: ecue._id,
        codeECUE: ecue.codeECUE,
        nom: ecue.nom,
        regime: ecue.regime,
        ue: ecue.ue,
      },
      total: cours.length,
      cours,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== VOIR UN COURS (incrémente les vues) ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id)
      .populate("enseignant", "nom prenom email")
      .populate({ path: "ecue", select: "codeECUE nom", populate: { path: "ue", select: "codeUE nom" } });

    if (!cours) {
      return res.status(404).json({ success: false, message: "Cours introuvable" });
    }

    // Vérifier visibilité pour étudiant
    if (req.user.role === "etudiant" && !cours.visible) {
      return res.status(403).json({ success: false, message: "Ce cours n'est pas accessible" });
    }

    cours.nombreVues += 1;
    await cours.save();

    res.json({ success: true, cours });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID cours invalide" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== LISTER TOUS LES COURS (admin/enseignant) ==========
router.get("/", proteger, async (req, res) => {
  try {
    const { ecue, enseignant, visible, page = 1, limit = 20 } = req.query;
    const filtre = {};
    if (ecue) filtre.ecue = ecue;
    if (enseignant) filtre.enseignant = enseignant;
    if (visible !== undefined) filtre.visible = visible === "true";
    if (req.user.role === "etudiant") filtre.visible = true;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Cours.countDocuments(filtre);

    const cours = await Cours.find(filtre)
      .populate("enseignant", "nom prenom email")
      .populate("ecue", "codeECUE nom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      cours,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== MES COURS (enseignant) ==========
router.get("/enseignant/mes-cours", proteger, autoriser("enseignant"), async (req, res) => {
  try {
    const cours = await Cours.find({ enseignant: req.user._id })
      .populate("ecue", "codeECUE nom")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: cours.length, cours });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== DÉPOSER UN COURS (enseignant/admin) ==========
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../../uploads/cours");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

router.post(
  "/",
  proteger,
  autoriser("enseignant", "admin"),
  upload.single("fichier"),
  async (req, res) => {
    try {
      const { titre, description, ecue, typeFichier } = req.body;

      const ecueExists = await ECUE.findById(ecue);
      if (!ecueExists) {
        return res.status(404).json({ success: false, message: "ECUE introuvable" });
      }

      const cours = await Cours.create({
        titre,
        description: description || "",
        ecue,
        enseignant: req.user._id,
        fichierSupport: req.file ? `/uploads/cours/${req.file.filename}` : null,
        typeFichier: typeFichier || "pdf",
        visible: true,
      });

      await cours.populate("enseignant", "nom prenom");
      await cours.populate("ecue", "codeECUE nom");

      // 🔔 Envoyer notification aux étudiants
      const { notifierNouveauCours } = require("../services/notification.service");
      const io = req.app.get("io");
      if (io) {
        notifierNouveauCours(io, cours).catch(err => 
          console.error("Erreur notification cours:", err)
        );
      }

      res.status(201).json({ success: true, message: "Cours déposé", cours });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// ========== MODIFIER UN COURS ==========
router.put("/:id", proteger, autoriser("enseignant", "admin"), async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id);
    if (!cours) {
      return res.status(404).json({ success: false, message: "Cours introuvable" });
    }
    if (
      cours.enseignant.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ success: false, message: "Non autorisé" });
    }

    const { titre, description, visible, typeFichier } = req.body;
    cours.titre = titre || cours.titre;
    cours.description = description !== undefined ? description : cours.description;
    cours.visible = visible !== undefined ? visible : cours.visible;
    cours.typeFichier = typeFichier || cours.typeFichier;
    await cours.save();

    res.json({ success: true, message: "Cours modifié", cours });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== SUPPRIMER UN COURS ==========
router.delete("/:id", proteger, autoriser("enseignant", "admin"), async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id);
    if (!cours) {
      return res.status(404).json({ success: false, message: "Cours introuvable" });
    }
    if (
      cours.enseignant.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ success: false, message: "Non autorisé" });
    }

    if (cours.fichierSupport) {
      const filePath = path.join(__dirname, "../../", cours.fichierSupport);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await cours.deleteOne();
    res.json({ success: true, message: "Cours supprimé" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;