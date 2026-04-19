const { validationResult } = require("express-validator");
const Niveau = require("../models/Niveau");
const Filiere = require("../models/Filiere");
const UE = require("../models/UE");
const Groupe = require("../models/Groupe");

// ========== CRÉER UN NIVEAU ==========
exports.creerNiveau = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { nom, cycle, filiere, semestreDebut, semestreFin, creditTotal, seuilValidation } = req.body;

    // Vérifier que la filière existe
    const filiereExists = await Filiere.findById(filiere);
    if (!filiereExists) {
      return res.status(404).json({
        success: false,
        message: "Filière introuvable",
      });
    }

    // Vérifier que semestreDebut <= semestreFin
    const numSemestre = (s) => parseInt(s.substring(1));
    if (numSemestre(semestreDebut) > numSemestre(semestreFin)) {
      return res.status(400).json({
        success: false,
        message: "Le semestre de début doit être inférieur ou égal au semestre de fin",
      });
    }

    const niveau = await Niveau.create({
      nom,
      cycle,
      filiere,
      semestreDebut,
      semestreFin,
      creditTotal: creditTotal || 60,
      seuilValidation: seuilValidation || 10,
    });

    await niveau.populate("filiere", "code nom");

    res.status(201).json({
      success: true,
      message: "Niveau créé avec succès",
      niveau,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Ce niveau existe déjà pour cette filière",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES NIVEAUX ==========
exports.listerNiveaux = async (req, res) => {
  try {
    const { filiere, cycle, actif, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (filiere) filtre.filiere = filiere;
    if (cycle) filtre.cycle = cycle;
    if (actif !== undefined) filtre.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Niveau.countDocuments(filtre);

    const niveaux = await Niveau.find(filtre)
      .populate("filiere", "code nom departement")
      .sort({ filiere: 1, semestreDebut: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      niveaux,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UN NIVEAU ==========
exports.unNiveau = async (req, res) => {
  try {
    const niveau = await Niveau.findById(req.params.id)
      .populate("filiere", "code nom departement")
      .populate({
        path: "groupes",
        match: { actif: true },
      })
      .populate({
        path: "ues",
        match: { actif: true },
        select: "codeUE nom credits semestre",
      });

    if (!niveau) {
      return res.status(404).json({
        success: false,
        message: "Niveau introuvable",
      });
    }

    res.json({ success: true, niveau });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID de niveau invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UN NIVEAU ==========
exports.modifierNiveau = async (req, res) => {
  try {
    const { nom, cycle, filiere, semestreDebut, semestreFin, creditTotal, seuilValidation, actif } = req.body;

    // Vérifier la filière si modifiée
    if (filiere) {
      const filiereExists = await Filiere.findById(filiere);
      if (!filiereExists) {
        return res.status(404).json({
          success: false,
          message: "Filière introuvable",
        });
      }
    }

    // Vérifier les semestres
    if (semestreDebut && semestreFin) {
      const numSemestre = (s) => parseInt(s.substring(1));
      if (numSemestre(semestreDebut) > numSemestre(semestreFin)) {
        return res.status(400).json({
          success: false,
          message: "Le semestre de début doit être inférieur ou égal au semestre de fin",
        });
      }
    }

    const niveau = await Niveau.findByIdAndUpdate(
      req.params.id,
      {
        nom,
        cycle,
        filiere,
        semestreDebut,
        semestreFin,
        creditTotal,
        seuilValidation,
        actif,
      },
      { new: true, runValidators: true }
    ).populate("filiere", "code nom");

    if (!niveau) {
      return res.status(404).json({
        success: false,
        message: "Niveau introuvable",
      });
    }

    res.json({
      success: true,
      message: "Niveau modifié avec succès",
      niveau,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UN NIVEAU ==========
exports.supprimerNiveau = async (req, res) => {
  try {
    const niveau = await Niveau.findById(req.params.id);

    if (!niveau) {
      return res.status(404).json({
        success: false,
        message: "Niveau introuvable",
      });
    }

    // Vérifier les dépendances
    const groupesAssocies = await Groupe.countDocuments({ niveau: req.params.id });
    if (groupesAssocies > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${groupesAssocies} groupe(s) sont associés à ce niveau`,
      });
    }

    const uesAssociees = await UE.countDocuments({ niveau: req.params.id });
    if (uesAssociees > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${uesAssociees} UE(s) sont associées à ce niveau`,
      });
    }

    await niveau.deleteOne();

    res.json({
      success: true,
      message: "Niveau supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};