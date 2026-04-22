const { validationResult } = require("express-validator");
const UE = require("../models/UE");
const Niveau = require("../models/Niveau");
const ECUE = require("../models/ECUE");

// ========== CRÉER UNE UE ==========
exports.creerUE = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { codeUE, nom, credits, coefficient, semestre, niveau } = req.body;

    // Vérifier que le niveau existe
    const niveauExists = await Niveau.findById(niveau);
    if (!niveauExists) {
      return res.status(404).json({
        success: false,
        message: "Niveau introuvable",
      });
    }

    // Vérifier que le semestre est cohérent avec le niveau
    const numSemestre = parseInt(semestre.substring(1));
    const numDebut = parseInt(niveauExists.semestreDebut.substring(1));
    const numFin = parseInt(niveauExists.semestreFin.substring(1));

    if (numSemestre < numDebut || numSemestre > numFin) {
      return res.status(400).json({
        success: false,
        message: `Le semestre ${semestre} n'est pas dans la plage du niveau (${niveauExists.semestreDebut} à ${niveauExists.semestreFin})`,
      });
    }

    const ue = await UE.create({
      codeUE,
      nom,
      credits,
      coefficient,
      semestre,
      niveau,
    });

    await ue.populate("niveau", "nom cycle");

    res.status(201).json({
      success: true,
      message: "UE créée avec succès",
      ue,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Ce code UE existe déjà",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES UE ==========
exports.listerUEs = async (req, res) => {
  try {
    const { niveau, semestre, actif, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (niveau) filtre.niveau = niveau;
    if (semestre) filtre.semestre = semestre;
    if (actif !== undefined) filtre.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await UE.countDocuments(filtre);

    const ues = await UE.find(filtre)
      .populate("niveau", "nom cycle")
      .sort({ semestre: 1, codeUE: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      ues,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UNE UE ==========
exports.uneUE = async (req, res) => {
  try {
    const ue = await UE.findById(req.params.id)
      .populate("niveau", "nom cycle filiere")
      .populate({
        path: "ecues",
        match: { actif: true },
        select: "codeECUE nom coefficient regime cmHeures tdHeures tpHeures",
      });

    if (!ue) {
      return res.status(404).json({
        success: false,
        message: "UE introuvable",
      });
    }

    res.json({ success: true, ue });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID d'UE invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UNE UE ==========
exports.modifierUE = async (req, res) => {
  try {
    const { codeUE, nom, credits, coefficient, semestre, niveau, actif } = req.body;

    if (niveau) {
      const niveauExists = await Niveau.findById(niveau);
      if (!niveauExists) {
        return res.status(404).json({
          success: false,
          message: "Niveau introuvable",
        });
      }
    }

    const ue = await UE.findByIdAndUpdate(
      req.params.id,
      { codeUE, nom, credits, coefficient, semestre, niveau, actif },
      { new: true, runValidators: true }
    ).populate("niveau", "nom cycle");

    if (!ue) {
      return res.status(404).json({
        success: false,
        message: "UE introuvable",
      });
    }

    res.json({
      success: true,
      message: "UE modifiée avec succès",
      ue,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Ce code UE existe déjà",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UNE UE ==========
exports.supprimerUE = async (req, res) => {
  try {
    const ue = await UE.findById(req.params.id);

    if (!ue) {
      return res.status(404).json({
        success: false,
        message: "UE introuvable",
      });
    }

    // Vérifier les ECUE associés
    const ecuesAssocies = await ECUE.countDocuments({ ue: req.params.id });
    if (ecuesAssocies > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${ecuesAssocies} ECUE(s) sont associés à cette UE`,
      });
    }

    await ue.deleteOne();

    res.json({
      success: true,
      message: "UE supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};