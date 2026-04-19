const { validationResult } = require("express-validator");
const Filiere = require("../models/Filiere");
const Niveau = require("../models/Niveau");
const User = require("../models/User");

// ========== CRÉER UNE FILIÈRE ==========
exports.creerFiliere = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { code, nom, departement, directeur, description } = req.body;

    // Vérifier si le directeur existe et a le bon rôle
    if (directeur) {
      const directeurUser = await User.findById(directeur);
      if (!directeurUser) {
        return res.status(404).json({
          success: false,
          message: "Directeur non trouvé",
        });
      }
      if (!["chef_departement", "admin"].includes(directeurUser.role)) {
        return res.status(400).json({
          success: false,
          message: "Le directeur doit avoir le rôle 'chef_departement' ou 'admin'",
        });
      }
    }

    const filiere = await Filiere.create({
      code,
      nom,
      departement,
      directeur: directeur || null,
      description: description || "",
    });

    await filiere.populate("directeur", "nom prenom email");

    res.status(201).json({
      success: true,
      message: "Filière créée avec succès",
      filiere,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Ce code filière existe déjà",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER TOUTES LES FILIÈRES ==========
exports.listerFilieres = async (req, res) => {
  try {
    const { departement, actif, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (departement) filtre.departement = departement;
    if (actif !== undefined) filtre.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Filiere.countDocuments(filtre);

    const filieres = await Filiere.find(filtre)
      .populate("directeur", "nom prenom email")
      .sort({ code: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      filieres,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UNE FILIÈRE PAR ID ==========
exports.uneFiliere = async (req, res) => {
  try {
    const filiere = await Filiere.findById(req.params.id)
      .populate("directeur", "nom prenom email")
      .populate({
        path: "niveaux",
        populate: {
          path: "groupes",
        },
      });

    if (!filiere) {
      return res.status(404).json({
        success: false,
        message: "Filière introuvable",
      });
    }

    res.json({ success: true, filiere });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID de filière invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UNE FILIÈRE ==========
exports.modifierFiliere = async (req, res) => {
  try {
    const { code, nom, departement, directeur, description, actif } = req.body;

    // Vérifier le directeur si modifié
    if (directeur) {
      const directeurUser = await User.findById(directeur);
      if (!directeurUser) {
        return res.status(404).json({
          success: false,
          message: "Directeur non trouvé",
        });
      }
      if (!["chef_departement", "admin"].includes(directeurUser.role)) {
        return res.status(400).json({
          success: false,
          message: "Le directeur doit avoir le rôle 'chef_departement' ou 'admin'",
        });
      }
    }

    const filiere = await Filiere.findByIdAndUpdate(
      req.params.id,
      {
        code,
        nom,
        departement,
        directeur,
        description,
        actif,
      },
      { new: true, runValidators: true }
    ).populate("directeur", "nom prenom email");

    if (!filiere) {
      return res.status(404).json({
        success: false,
        message: "Filière introuvable",
      });
    }

    res.json({
      success: true,
      message: "Filière modifiée avec succès",
      filiere,
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID de filière invalide",
      });
    }
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Ce code filière existe déjà",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UNE FILIÈRE ==========
exports.supprimerFiliere = async (req, res) => {
  try {
    const filiere = await Filiere.findById(req.params.id);

    if (!filiere) {
      return res.status(404).json({
        success: false,
        message: "Filière introuvable",
      });
    }

    // Vérifier s'il y a des niveaux associés
    const niveauxAssocies = await Niveau.countDocuments({ filiere: req.params.id });
    if (niveauxAssocies > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${niveauxAssocies} niveau(x) sont associés à cette filière`,
      });
    }

    await filiere.deleteOne();

    res.json({
      success: true,
      message: "Filière supprimée avec succès",
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID de filière invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== STATISTIQUES PAR FILIÈRE ==========
exports.statsFiliere = async (req, res) => {
  try {
    const filiereId = req.params.id;

    // Vérifier que la filière existe
    const filiere = await Filiere.findById(filiereId);
    if (!filiere) {
      return res.status(404).json({
        success: false,
        message: "Filière introuvable",
      });
    }

    // Récupérer tous les niveaux de cette filière
    const niveaux = await Niveau.find({ filiere: filiereId }).populate("groupes");

    let totalEtudiants = 0;
    let totalGroupes = 0;
    let totalEnseignants = 0;

    for (const niveau of niveaux) {
      for (const groupe of niveau.groupes || []) {
        totalGroupes++;
        const Inscription = require("../models/Inscription");
        const inscrits = await Inscription.countDocuments({
          groupe: groupe._id,
          statut: "active",
        });
        totalEtudiants += inscrits;
      }
    }

    res.json({
      success: true,
      stats: {
        filiere: filiere.nom,
        code: filiere.code,
        departement: filiere.departement,
        nombreNiveaux: niveaux.length,
        nombreGroupes: totalGroupes,
        nombreEtudiants: totalEtudiants,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};