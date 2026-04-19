const { validationResult } = require("express-validator");
const Enseignement = require("../models/Enseignement");
const User = require("../models/User");
const ECUE = require("../models/ECUE");
const Groupe = require("../models/Groupe");

// ========== AFFECTER UN ENSEIGNANT ==========
exports.affecterEnseignant = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { enseignant, ecue, groupe, semestre, anneeUniversitaire } = req.body;

    // Vérifier que l'enseignant existe et a le bon rôle
    const enseignantUser = await User.findById(enseignant);
    if (!enseignantUser) {
      return res.status(404).json({
        success: false,
        message: "Enseignant introuvable",
      });
    }
    if (!["enseignant", "admin"].includes(enseignantUser.role)) {
      return res.status(400).json({
        success: false,
        message: "L'utilisateur doit avoir le rôle 'enseignant' ou 'admin'",
      });
    }

    // Vérifier que l'ECUE existe
    const ecueExists = await ECUE.findById(ecue);
    if (!ecueExists) {
      return res.status(404).json({
        success: false,
        message: "ECUE introuvable",
      });
    }

    // Vérifier que le groupe existe
    const groupeExists = await Groupe.findById(groupe);
    if (!groupeExists) {
      return res.status(404).json({
        success: false,
        message: "Groupe introuvable",
      });
    }

    const enseignement = await Enseignement.create({
      enseignant,
      ecue,
      groupe,
      semestre,
      anneeUniversitaire,
    });

    await enseignement.populate("enseignant", "nom prenom email");
    await enseignement.populate("ecue", "codeECUE nom");
    await enseignement.populate("groupe", "nom");

    res.status(201).json({
      success: true,
      message: "Enseignant affecté avec succès",
      enseignement,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Cet enseignant est déjà affecté à cet ECUE pour ce groupe et semestre",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES ENSEIGNEMENTS ==========
exports.listerEnseignements = async (req, res) => {
  try {
    const { enseignant, ecue, groupe, semestre, anneeUniversitaire, actif, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (enseignant) filtre.enseignant = enseignant;
    if (ecue) filtre.ecue = ecue;
    if (groupe) filtre.groupe = groupe;
    if (semestre) filtre.semestre = semestre;
    if (anneeUniversitaire) filtre.anneeUniversitaire = anneeUniversitaire;
    if (actif !== undefined) filtre.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Enseignement.countDocuments(filtre);

    const enseignements = await Enseignement.find(filtre)
      .populate("enseignant", "nom prenom email")
      .populate("ecue", "codeECUE nom coefficient regime")
      .populate("groupe", "nom")
      .sort({ anneeUniversitaire: -1, semestre: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      enseignements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MES ENSEIGNEMENTS (ENSEIGNANT CONNECTÉ) ==========
exports.mesEnseignements = async (req, res) => {
  try {
    const { semestre, anneeUniversitaire, actif } = req.query;

    const filtre = { enseignant: req.user._id };
    if (semestre) filtre.semestre = semestre;
    if (anneeUniversitaire) filtre.anneeUniversitaire = anneeUniversitaire;
    if (actif !== undefined) filtre.actif = actif === "true";

    const enseignements = await Enseignement.find(filtre)
      .populate("ecue", "codeECUE nom coefficient regime cmHeures tdHeures tpHeures")
      .populate("groupe", "nom")
      .sort({ semestre: 1, "ecue.codeECUE": 1 });

    // Grouper par semestre
    const grouped = {};
    for (const ens of enseignements) {
      if (!grouped[ens.semestre]) {
        grouped[ens.semestre] = [];
      }
      grouped[ens.semestre].push(ens);
    }

    res.json({
      success: true,
      total: enseignements.length,
      parSemestre: grouped,
      enseignements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UN ENSEIGNEMENT ==========
exports.unEnseignement = async (req, res) => {
  try {
    const enseignement = await Enseignement.findById(req.params.id)
      .populate("enseignant", "nom prenom email telephone")
      .populate("ecue", "codeECUE nom coefficient regime cmHeures tdHeures tpHeures formuleCalcul")
      .populate("groupe", "nom");

    if (!enseignement) {
      return res.status(404).json({
        success: false,
        message: "Enseignement introuvable",
      });
    }

    res.json({ success: true, enseignement });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID d'enseignement invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UN ENSEIGNEMENT ==========
exports.modifierEnseignement = async (req, res) => {
  try {
    const { enseignant, ecue, groupe, semestre, anneeUniversitaire, actif } = req.body;

    if (enseignant) {
      const enseignantUser = await User.findById(enseignant);
      if (!enseignantUser || !["enseignant", "admin"].includes(enseignantUser.role)) {
        return res.status(400).json({
          success: false,
          message: "Enseignant invalide",
        });
      }
    }

    if (ecue) {
      const ecueExists = await ECUE.findById(ecue);
      if (!ecueExists) {
        return res.status(404).json({
          success: false,
          message: "ECUE introuvable",
        });
      }
    }

    if (groupe) {
      const groupeExists = await Groupe.findById(groupe);
      if (!groupeExists) {
        return res.status(404).json({
          success: false,
          message: "Groupe introuvable",
        });
      }
    }

    const enseignement = await Enseignement.findByIdAndUpdate(
      req.params.id,
      { enseignant, ecue, groupe, semestre, anneeUniversitaire, actif },
      { new: true, runValidators: true }
    );

    if (!enseignement) {
      return res.status(404).json({
        success: false,
        message: "Enseignement introuvable",
      });
    }

    res.json({
      success: true,
      message: "Enseignement modifié avec succès",
      enseignement,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UN ENSEIGNEMENT ==========
exports.supprimerEnseignement = async (req, res) => {
  try {
    const enseignement = await Enseignement.findById(req.params.id);

    if (!enseignement) {
      return res.status(404).json({
        success: false,
        message: "Enseignement introuvable",
      });
    }

    await enseignement.deleteOne();

    res.json({
      success: true,
      message: "Enseignement supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};