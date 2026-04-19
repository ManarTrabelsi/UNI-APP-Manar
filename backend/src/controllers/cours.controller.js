const { validationResult } = require("express-validator");
const Cours = require("../models/Cours");
const ECUE = require("../models/ECUE");
const User = require("../models/User");
const Enseignement = require("../models/Enseignement");
const path = require("path");
const fs = require("fs");

// ========== DÉPOSER UN COURS ==========
exports.deposerCours = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { titre, description, ecue, typeFichier } = req.body;

    // Vérifier que l'ECUE existe
    const ecueExists = await ECUE.findById(ecue);
    if (!ecueExists) {
      return res.status(404).json({
        success: false,
        message: "ECUE introuvable",
      });
    }

    // Vérifier que l'enseignant est bien affecté à cet ECUE
    const enseignement = await Enseignement.findOne({
      enseignant: req.user._id,
      ecue,
      actif: true,
    });

    if (req.user.role !== "admin" && !enseignement) {
      return res.status(403).json({
        success: false,
        message: "Vous n'êtes pas autorisé à déposer un cours pour cet ECUE",
      });
    }

    const fichierSupport = req.file ? `/uploads/${req.file.filename}` : null;

    const cours = await Cours.create({
      titre,
      description: description || "",
      ecue,
      enseignant: req.user._id,
      fichierSupport,
      typeFichier: typeFichier || "pdf",
    });

    await cours.populate("enseignant", "nom prenom email");
    await cours.populate("ecue", "codeECUE nom");

    res.status(201).json({
      success: true,
      message: "Cours déposé avec succès",
      cours,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES COURS ==========
exports.listerCours = async (req, res) => {
  try {
    const { ecue, enseignant, visible, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (ecue) filtre.ecue = ecue;
    if (enseignant) filtre.enseignant = enseignant;
    if (visible !== undefined) filtre.visible = visible === "true";

    // Si étudiant, ne voir que les cours visibles
    if (req.user.role === "etudiant") {
      filtre.visible = true;
    }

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
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MES COURS (ENSEIGNANT CONNECTÉ) ==========
exports.mesCours = async (req, res) => {
  try {
    const { ecue, page = 1, limit = 20 } = req.query;

    const filtre = { enseignant: req.user._id };
    if (ecue) filtre.ecue = ecue;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Cours.countDocuments(filtre);

    const cours = await Cours.find(filtre)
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
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UN COURS ==========
exports.unCours = async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id)
      .populate("enseignant", "nom prenom email")
      .populate("ecue", "codeECUE nom");

    if (!cours) {
      return res.status(404).json({
        success: false,
        message: "Cours introuvable",
      });
    }

    // Incrémenter le nombre de vues
    cours.nombreVues += 1;
    await cours.save();

    res.json({ success: true, cours });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID de cours invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UN COURS ==========
exports.modifierCours = async (req, res) => {
  try {
    const { titre, description, visible, typeFichier } = req.body;

    const cours = await Cours.findById(req.params.id);
    if (!cours) {
      return res.status(404).json({
        success: false,
        message: "Cours introuvable",
      });
    }

    // Vérifier les droits
    if (cours.enseignant.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Vous n'êtes pas autorisé à modifier ce cours",
      });
    }

    // Gérer le nouveau fichier si uploadé
    if (req.file) {
      // Supprimer l'ancien fichier
      if (cours.fichierSupport) {
        const ancienFichier = path.join(__dirname, "../../", cours.fichierSupport);
        if (fs.existsSync(ancienFichier)) {
          fs.unlinkSync(ancienFichier);
        }
      }
      cours.fichierSupport = `/uploads/${req.file.filename}`;
    }

    cours.titre = titre || cours.titre;
    cours.description = description !== undefined ? description : cours.description;
    cours.visible = visible !== undefined ? visible : cours.visible;
    cours.typeFichier = typeFichier || cours.typeFichier;

    await cours.save();
    await cours.populate("enseignant", "nom prenom");
    await cours.populate("ecue", "codeECUE nom");

    res.json({
      success: true,
      message: "Cours modifié avec succès",
      cours,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UN COURS ==========
exports.supprimerCours = async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id);
    if (!cours) {
      return res.status(404).json({
        success: false,
        message: "Cours introuvable",
      });
    }

    // Vérifier les droits
    if (cours.enseignant.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Vous n'êtes pas autorisé à supprimer ce cours",
      });
    }

    // Supprimer le fichier associé
    if (cours.fichierSupport) {
      const fichier = path.join(__dirname, "../../", cours.fichierSupport);
      if (fs.existsSync(fichier)) {
        fs.unlinkSync(fichier);
      }
    }

    await cours.deleteOne();

    res.json({
      success: true,
      message: "Cours supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== COURS PAR ECUE ==========
exports.coursParECUE = async (req, res) => {
  try {
    const { ecueId } = req.params;

    const ecue = await ECUE.findById(ecueId);
    if (!ecue) {
      return res.status(404).json({
        success: false,
        message: "ECUE introuvable",
      });
    }

    const filtre = { ecue: ecueId, visible: true };
    if (req.user.role !== "etudiant") {
      delete filtre.visible;
    }

    const cours = await Cours.find(filtre)
      .populate("enseignant", "nom prenom")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      ecue: { codeECUE: ecue.codeECUE, nom: ecue.nom },
      total: cours.length,
      cours,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};