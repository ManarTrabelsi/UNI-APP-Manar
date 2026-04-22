const { validationResult } = require("express-validator");
const Groupe = require("../models/Groupe");
const Niveau = require("../models/Niveau");
const Inscription = require("../models/Inscription");
const Enseignement = require("../models/Enseignement");

// ========== CRÉER UN GROUPE ==========
exports.creerGroupe = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { nom, niveau, anneeUniversitaire, capaciteMax } = req.body;

    // Vérifier que le niveau existe
    const niveauExists = await Niveau.findById(niveau);
    if (!niveauExists) {
      return res.status(404).json({
        success: false,
        message: "Niveau introuvable",
      });
    }

    const groupe = await Groupe.create({
      nom,
      niveau,
      anneeUniversitaire: anneeUniversitaire || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
      capaciteMax: capaciteMax || 40,
      effectifActuel: 0,
    });

    await groupe.populate("niveau");

    res.status(201).json({
      success: true,
      message: "Groupe créé avec succès",
      groupe,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Ce groupe existe déjà pour ce niveau et cette année",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES GROUPES ==========
exports.listerGroupes = async (req, res) => {
  try {
    const { niveau, anneeUniversitaire, actif, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (niveau) filtre.niveau = niveau;
    if (anneeUniversitaire) filtre.anneeUniversitaire = anneeUniversitaire;
    if (actif !== undefined) filtre.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Groupe.countDocuments(filtre);

    const groupes = await Groupe.find(filtre)
      .populate({
        path: "niveau",
        populate: { path: "filiere", select: "code nom" },
      })
      .sort({ nom: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      groupes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UN GROUPE ==========
exports.unGroupe = async (req, res) => {
  try {
    const groupe = await Groupe.findById(req.params.id)
      .populate({
        path: "niveau",
        populate: { path: "filiere", select: "code nom" },
      })
      .populate({
        path: "etudiants",
        populate: {
          path: "etudiant",
          select: "nom prenom email cin",
        },
      })
      .populate({
        path: "enseignements",
        populate: {
          path: "ecue",
          select: "codeECUE nom",
        },
      });

    if (!groupe) {
      return res.status(404).json({
        success: false,
        message: "Groupe introuvable",
      });
    }

    res.json({ success: true, groupe });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID de groupe invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UN GROUPE ==========
exports.modifierGroupe = async (req, res) => {
  try {
    const { nom, niveau, anneeUniversitaire, capaciteMax, actif } = req.body;

    if (niveau) {
      const niveauExists = await Niveau.findById(niveau);
      if (!niveauExists) {
        return res.status(404).json({
          success: false,
          message: "Niveau introuvable",
        });
      }
    }

    const groupe = await Groupe.findByIdAndUpdate(
      req.params.id,
      { nom, niveau, anneeUniversitaire, capaciteMax, actif },
      { new: true, runValidators: true }
    ).populate("niveau");

    if (!groupe) {
      return res.status(404).json({
        success: false,
        message: "Groupe introuvable",
      });
    }

    res.json({
      success: true,
      message: "Groupe modifié avec succès",
      groupe,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UN GROUPE ==========
exports.supprimerGroupe = async (req, res) => {
  try {
    const groupe = await Groupe.findById(req.params.id);

    if (!groupe) {
      return res.status(404).json({
        success: false,
        message: "Groupe introuvable",
      });
    }

    // Vérifier les inscriptions
    const inscriptions = await Inscription.countDocuments({ groupe: req.params.id });
    if (inscriptions > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${inscriptions} étudiant(s) sont inscrits dans ce groupe`,
      });
    }

    // Vérifier les enseignements
    const enseignements = await Enseignement.countDocuments({ groupe: req.params.id });
    if (enseignements > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${enseignements} enseignement(s) sont associés à ce groupe`,
      });
    }

    await groupe.deleteOne();

    res.json({
      success: true,
      message: "Groupe supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES ÉTUDIANTS D'UN GROUPE ==========
exports.etudiantsDuGroupe = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Inscription.countDocuments({
      groupe: req.params.id,
      statut: "active",
    });

    const inscriptions = await Inscription.find({
      groupe: req.params.id,
      statut: "active",
    })
      .populate("etudiant", "nom prenom email cin telephone")
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      etudiants: inscriptions.map(i => i.etudiant),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};