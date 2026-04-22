const { validationResult } = require("express-validator");
const Evaluation = require("../models/Evaluation");
const ECUE = require("../models/ECUE");
const Groupe = require("../models/Groupe");
const Note = require("../models/Note");

// ========== CRÉER UNE ÉVALUATION ==========
exports.creerEvaluation = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { ecue, groupe, type, titre, date, coefficient, bareme } = req.body;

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

    const evaluation = await Evaluation.create({
      ecue,
      groupe,
      type,
      titre,
      date,
      coefficient: coefficient || 1,
      bareme: bareme || 20,
    });

    await evaluation.populate("ecue", "codeECUE nom");
    await evaluation.populate("groupe", "nom");

    res.status(201).json({
      success: true,
      message: "Évaluation créée avec succès",
      evaluation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES ÉVALUATIONS ==========
exports.listerEvaluations = async (req, res) => {
  try {
    const { ecue, groupe, type, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (ecue) filtre.ecue = ecue;
    if (groupe) filtre.groupe = groupe;
    if (type) filtre.type = type;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Evaluation.countDocuments(filtre);

    const evaluations = await Evaluation.find(filtre)
      .populate("ecue", "codeECUE nom")
      .populate("groupe", "nom")
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      evaluations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UNE ÉVALUATION ==========
exports.uneEvaluation = async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id)
      .populate("ecue", "codeECUE nom")
      .populate("groupe", "nom");

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: "Évaluation introuvable",
      });
    }

    // Récupérer les notes de cette évaluation
    const notes = await Note.find({ evaluation: req.params.id })
      .populate("etudiant", "nom prenom email")
      .populate("publiePar", "nom prenom");

    res.json({
      success: true,
      evaluation,
      notes: {
        count: notes.length,
        list: notes,
        moyenne: notes.length > 0
          ? (notes.reduce((sum, n) => sum + n.valeur, 0) / notes.length).toFixed(2)
          : null,
      },
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID d'évaluation invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UNE ÉVALUATION ==========
exports.modifierEvaluation = async (req, res) => {
  try {
    const { type, titre, date, coefficient, bareme, actif } = req.body;

    const evaluation = await Evaluation.findByIdAndUpdate(
      req.params.id,
      { type, titre, date, coefficient, bareme, actif },
      { new: true, runValidators: true }
    );

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: "Évaluation introuvable",
      });
    }

    res.json({
      success: true,
      message: "Évaluation modifiée avec succès",
      evaluation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UNE ÉVALUATION ==========
exports.supprimerEvaluation = async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: "Évaluation introuvable",
      });
    }

    // Vérifier s'il y a des notes
    const notes = await Note.countDocuments({ evaluation: req.params.id });
    if (notes > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${notes} note(s) sont associées à cette évaluation`,
      });
    }

    await evaluation.deleteOne();

    res.json({
      success: true,
      message: "Évaluation supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== ÉVALUATIONS PAR ECUE ET GROUPE ==========
exports.evaluationsParECUEGroupe = async (req, res) => {
  try {
    const { ecueId, groupeId } = req.params;

    const evaluations = await Evaluation.find({
      ecue: ecueId,
      groupe: groupeId,
      actif: true,
    }).sort({ date: 1 });

    res.json({
      success: true,
      total: evaluations.length,
      evaluations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};