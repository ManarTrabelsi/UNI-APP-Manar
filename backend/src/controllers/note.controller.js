const { validationResult } = require("express-validator");
const Note = require("../models/Note");
const Evaluation = require("../models/Evaluation");
const User = require("../models/User");
const Inscription = require("../models/Inscription");

// ========== PUBLIER UNE NOTE ==========
exports.publierNote = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { etudiant, evaluation, valeur, commentaire } = req.body;

    // Vérifier que l'étudiant existe
    const etudiantUser = await User.findById(etudiant);
    if (!etudiantUser || etudiantUser.role !== "etudiant") {
      return res.status(404).json({
        success: false,
        message: "Étudiant introuvable ou rôle invalide",
      });
    }

    // Vérifier que l'évaluation existe
    const evaluationExists = await Evaluation.findById(evaluation);
    if (!evaluationExists) {
      return res.status(404).json({
        success: false,
        message: "Évaluation introuvable",
      });
    }

    // Vérifier que l'étudiant est inscrit dans le groupe de l'évaluation
    const inscription = await Inscription.findOne({
      etudiant,
      groupe: evaluationExists.groupe,
      statut: "active",
    });

    if (!inscription) {
      return res.status(400).json({
        success: false,
        message: "L'étudiant n'est pas inscrit dans le groupe de cette évaluation",
      });
    }

    // Vérifier si une note existe déjà
    const noteExistante = await Note.findOne({ etudiant, evaluation });
    if (noteExistante) {
      return res.status(400).json({
        success: false,
        message: "Une note existe déjà pour cet étudiant et cette évaluation",
      });
    }

    const note = await Note.create({
      etudiant,
      evaluation,
      valeur,
      publiePar: req.user._id,
      commentaire: commentaire || "",
    });

    await note.populate("etudiant", "nom prenom email");
    await note.populate("evaluation", "titre type date coefficient");
    await note.populate("publiePar", "nom prenom");

    res.status(201).json({
      success: true,
      message: "Note publiée avec succès",
      note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES NOTES ==========
exports.listerNotes = async (req, res) => {
  try {
    const { etudiant, evaluation, ecue, groupe, page = 1, limit = 50 } = req.query;

    let evaluationIds = [];
    if (ecue || groupe) {
      const evalFiltre = {};
      if (ecue) evalFiltre.ecue = ecue;
      if (groupe) evalFiltre.groupe = groupe;
      const evaluations = await Evaluation.find(evalFiltre).select("_id");
      evaluationIds = evaluations.map(e => e._id);
    }

    const filtre = {};
    if (etudiant) filtre.etudiant = etudiant;
    if (evaluation) filtre.evaluation = evaluation;
    if (evaluationIds.length > 0) filtre.evaluation = { $in: evaluationIds };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Note.countDocuments(filtre);

    const notes = await Note.find(filtre)
      .populate("etudiant", "nom prenom email")
      .populate({
        path: "evaluation",
        populate: {
          path: "ecue",
          select: "codeECUE nom",
        },
      })
      .populate("publiePar", "nom prenom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MES NOTES (ÉTUDIANT CONNECTÉ) ==========
exports.mesNotes = async (req, res) => {
  try {
    const { semestre, ecue, anneeUniversitaire } = req.query;

    // Récupérer toutes les notes de l'étudiant
    let notesQuery = Note.find({ etudiant: req.user._id })
      .populate({
        path: "evaluation",
        populate: [
          { path: "ecue", populate: { path: "ue" } },
          { path: "groupe" },
        ],
      })
      .sort({ "evaluation.date": -1 });

    const notes = await notesQuery;

    // Filtrer par semestre si demandé
    let filteredNotes = notes;
    if (semestre) {
      filteredNotes = filteredNotes.filter(n => n.evaluation?.ecue?.ue?.semestre === semestre);
    }
    if (ecue) {
      filteredNotes = filteredNotes.filter(n => n.evaluation?.ecue?._id.toString() === ecue);
    }

    // Grouper par ECUE
    const parECUE = {};
    for (const note of filteredNotes) {
      const ecueId = note.evaluation?.ecue?._id?.toString();
      if (ecueId) {
        if (!parECUE[ecueId]) {
          parECUE[ecueId] = {
            ecue: note.evaluation.ecue,
            notes: [],
            moyenne: null,
          };
        }
        parECUE[ecueId].notes.push(note);
      }
    }

    // Calculer les moyennes par ECUE
    for (const ecueId in parECUE) {
      const notesECUE = parECUE[ecueId].notes;
      const somme = notesECUE.reduce((acc, n) => acc + n.valeur, 0);
      const totalCoeff = notesECUE.reduce((acc, n) => acc + (n.evaluation?.coefficient || 1), 0);
      parECUE[ecueId].moyenne = totalCoeff > 0 ? (somme / totalCoeff).toFixed(2) : null;
    }

    res.json({
      success: true,
      total: filteredNotes.length,
      parECUE,
      toutesLesNotes: filteredNotes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UNE NOTE ==========
exports.modifierNote = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { valeur, commentaire } = req.body;

    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note introuvable",
      });
    }

    note.valeur = valeur !== undefined ? valeur : note.valeur;
    note.commentaire = commentaire !== undefined ? commentaire : note.commentaire;
    note.publiePar = req.user._id;
    note.datePublication = new Date();

    await note.save();

    await note.populate("etudiant", "nom prenom email");
    await note.populate("evaluation", "titre type");
    await note.populate("publiePar", "nom prenom");

    res.json({
      success: true,
      message: "Note modifiée avec succès",
      note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UNE NOTE ==========
exports.supprimerNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note introuvable",
      });
    }

    await note.deleteOne();

    res.json({
      success: true,
      message: "Note supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== NOTES D'UNE ÉVALUATION ==========
exports.notesParEvaluation = async (req, res) => {
  try {
    const { evaluationId } = req.params;

    const evaluation = await Evaluation.findById(evaluationId);
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: "Évaluation introuvable",
      });
    }

    const notes = await Note.find({ evaluation: evaluationId })
      .populate("etudiant", "nom prenom email")
      .sort({ valeur: -1 });

    const stats = {
      total: notes.length,
      moyenne: notes.length > 0
        ? (notes.reduce((sum, n) => sum + n.valeur, 0) / notes.length).toFixed(2)
        : null,
      min: notes.length > 0 ? Math.min(...notes.map(n => n.valeur)) : null,
      max: notes.length > 0 ? Math.max(...notes.map(n => n.valeur)) : null,
      tauxReussite: notes.length > 0
        ? ((notes.filter(n => n.valeur >= 10).length / notes.length) * 100).toFixed(1)
        : null,
    };

    res.json({
      success: true,
      evaluation: {
        id: evaluation._id,
        titre: evaluation.titre,
        type: evaluation.type,
        date: evaluation.date,
        coefficient: evaluation.coefficient,
      },
      stats,
      notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== PUBLIER NOTES EN MASSE ==========
exports.publierNotesMassives = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { evaluationId, notes } = req.body;
    // notes = [{ etudiantId, valeur, commentaire }]

    const evaluation = await Evaluation.findById(evaluationId);
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: "Évaluation introuvable",
      });
    }

    const results = {
      success: 0,
      errors: 0,
      details: [],
    };

    for (const item of notes) {
      try {
        const noteExistante = await Note.findOne({
          etudiant: item.etudiantId,
          evaluation: evaluationId,
        });

        if (noteExistante) {
          noteExistante.valeur = item.valeur;
          noteExistante.commentaire = item.commentaire || "";
          noteExistante.publiePar = req.user._id;
          await noteExistante.save();
          results.success++;
          results.details.push({ etudiant: item.etudiantId, status: "updated" });
        } else {
          await Note.create({
            etudiant: item.etudiantId,
            evaluation: evaluationId,
            valeur: item.valeur,
            commentaire: item.commentaire || "",
            publiePar: req.user._id,
          });
          results.success++;
          results.details.push({ etudiant: item.etudiantId, status: "created" });
        }
      } catch (err) {
        results.errors++;
        results.details.push({ etudiant: item.etudiantId, status: "error", error: err.message });
      }
    }

    res.json({
      success: true,
      message: `${results.success} notes publiées, ${results.errors} erreurs`,
      results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};