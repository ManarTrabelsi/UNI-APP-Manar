const { validationResult } = require("express-validator");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");
const Enseignement = require("../models/Enseignement");
const Evaluation = require("../models/Evaluation");
const Cours = require("../models/Cours");

// ========== CRÉER UN ECUE ==========
exports.creerECUE = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const {
      codeECUE,
      nom,
      ue,
      coefficient,
      regime,
      formuleCalcul,
      cmHeures,
      tdHeures,
      tpHeures,
    } = req.body;

    // Vérifier que l'UE existe
    const ueExists = await UE.findById(ue);
    if (!ueExists) {
      return res.status(404).json({
        success: false,
        message: "UE parente introuvable",
      });
    }

    const ecue = await ECUE.create({
      codeECUE,
      nom,
      ue,
      coefficient,
      regime,
      formuleCalcul: formuleCalcul || "",
      cmHeures: cmHeures || 0,
      tdHeures: tdHeures || 0,
      tpHeures: tpHeures || 0,
    });

    await ecue.populate("ue", "codeUE nom credits");

    res.status(201).json({
      success: true,
      message: "ECUE créé avec succès",
      ecue,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Ce code ECUE existe déjà",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES ECUE ==========
exports.listerECUEs = async (req, res) => {
  try {
    const { ue, regime, actif, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (ue) filtre.ue = ue;
    if (regime) filtre.regime = regime;
    if (actif !== undefined) filtre.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await ECUE.countDocuments(filtre);

    const ecues = await ECUE.find(filtre)
      .populate("ue", "codeUE nom credits semestre")
      .sort({ codeECUE: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      ecues,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UN ECUE ==========
exports.unECUE = async (req, res) => {
  try {
    const ecue = await ECUE.findById(req.params.id)
      .populate("ue", "codeUE nom credits semestre coefficient")
      .populate({
        path: "enseignements",
        populate: {
          path: "enseignant",
          select: "nom prenom email",
        },
      })
      .populate({
        path: "evaluations",
        match: { actif: true },
      })
      .populate({
        path: "cours",
        match: { visible: true },
        select: "titre fichierSupport typeFichier nombreVues createdAt",
      });

    if (!ecue) {
      return res.status(404).json({
        success: false,
        message: "ECUE introuvable",
      });
    }

    res.json({ success: true, ecue });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID d'ECUE invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UN ECUE ==========
exports.modifierECUE = async (req, res) => {
  try {
    const {
      codeECUE,
      nom,
      ue,
      coefficient,
      regime,
      formuleCalcul,
      cmHeures,
      tdHeures,
      tpHeures,
      actif,
    } = req.body;

    if (ue) {
      const ueExists = await UE.findById(ue);
      if (!ueExists) {
        return res.status(404).json({
          success: false,
          message: "UE parente introuvable",
        });
      }
    }

    const ecue = await ECUE.findByIdAndUpdate(
      req.params.id,
      {
        codeECUE,
        nom,
        ue,
        coefficient,
        regime,
        formuleCalcul,
        cmHeures,
        tdHeures,
        tpHeures,
        actif,
      },
      { new: true, runValidators: true }
    ).populate("ue", "codeUE nom");

    if (!ecue) {
      return res.status(404).json({
        success: false,
        message: "ECUE introuvable",
      });
    }

    res.json({
      success: true,
      message: "ECUE modifié avec succès",
      ecue,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Ce code ECUE existe déjà",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UN ECUE ==========
exports.supprimerECUE = async (req, res) => {
  try {
    const ecue = await ECUE.findById(req.params.id);

    if (!ecue) {
      return res.status(404).json({
        success: false,
        message: "ECUE introuvable",
      });
    }

    // Vérifier les dépendances
    const enseignements = await Enseignement.countDocuments({ ecue: req.params.id });
    if (enseignements > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${enseignements} enseignement(s) sont associés à cet ECUE`,
      });
    }

    const evaluations = await Evaluation.countDocuments({ ecue: req.params.id });
    if (evaluations > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${evaluations} évaluation(s) sont associées à cet ECUE`,
      });
    }

    const cours = await Cours.countDocuments({ ecue: req.params.id });
    if (cours > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${cours} cours(s) sont associés à cet ECUE`,
      });
    }

    await ecue.deleteOne();

    res.json({
      success: true,
      message: "ECUE supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== ECUE PAR UE ==========
exports.ecuesParUE = async (req, res) => {
  try {
    const { ueId } = req.params;

    const ue = await UE.findById(ueId);
    if (!ue) {
      return res.status(404).json({
        success: false,
        message: "UE introuvable",
      });
    }

    const ecues = await ECUE.find({ ue: ueId, actif: true })
      .select("codeECUE nom coefficient regime cmHeures tdHeures tpHeures")
      .sort({ codeECUE: 1 });

    res.json({
      success: true,
      ue: { codeUE: ue.codeUE, nom: ue.nom },
      total: ecues.length,
      ecues,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};