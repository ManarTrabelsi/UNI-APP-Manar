const { validationResult } = require("express-validator");
const Inscription = require("../models/Inscription");
const User = require("../models/User");
const Groupe = require("../models/Groupe");
const Niveau = require("../models/Niveau");
const Resultat = require("../models/Resultat");

// ========== INSCRIRE UN ÉTUDIANT ==========
exports.inscrireEtudiant = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { etudiant, groupe, anneeUniversitaire } = req.body;

    // Vérifier que l'étudiant existe et a le bon rôle
    const etudiantUser = await User.findById(etudiant);
    if (!etudiantUser) {
      return res.status(404).json({
        success: false,
        message: "Étudiant introuvable",
      });
    }
    if (etudiantUser.role !== "etudiant") {
      return res.status(400).json({
        success: false,
        message: "L'utilisateur doit avoir le rôle 'étudiant'",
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

    // Vérifier la capacité du groupe
    if (!groupeExists.placeDisponible()) {
      return res.status(400).json({
        success: false,
        message: `Groupe complet (capacité max: ${groupeExists.capaciteMax})`,
      });
    }

    // Vérifier si l'étudiant n'est pas déjà inscrit cette année
    const annee = anneeUniversitaire || groupeExists.anneeUniversitaire;
    const inscriptionExistante = await Inscription.findOne({
      etudiant,
      anneeUniversitaire: annee,
    });

    if (inscriptionExistante) {
      return res.status(400).json({
        success: false,
        message: `L'étudiant est déjà inscrit pour l'année ${annee}`,
      });
    }

    // Créer l'inscription
    const inscription = await Inscription.create({
      etudiant,
      groupe,
      anneeUniversitaire: annee,
      dateInscription: new Date(),
      statut: "active",
    });

    // Mettre à jour l'effectif du groupe
    groupeExists.effectifActuel += 1;
    await groupeExists.save();

    await inscription.populate("etudiant", "nom prenom email cin");
    await inscription.populate({
      path: "groupe",
      populate: {
        path: "niveau",
        populate: { path: "filiere" },
      },
    });

    res.status(201).json({
      success: true,
      message: "Étudiant inscrit avec succès",
      inscription,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Cette inscription existe déjà",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES INSCRIPTIONS ==========
exports.listerInscriptions = async (req, res) => {
  try {
    const { etudiant, groupe, niveau, anneeUniversitaire, statut, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (etudiant) filtre.etudiant = etudiant;
    if (groupe) filtre.groupe = groupe;
    if (anneeUniversitaire) filtre.anneeUniversitaire = anneeUniversitaire;
    if (statut) filtre.statut = statut;

    // Filtre par niveau via groupe
    let groupesIds = [];
    if (niveau) {
      const groupes = await Groupe.find({ niveau }).select("_id");
      groupesIds = groupes.map(g => g._id);
      filtre.groupe = { $in: groupesIds };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Inscription.countDocuments(filtre);

    const inscriptions = await Inscription.find(filtre)
      .populate("etudiant", "nom prenom email cin")
      .populate({
        path: "groupe",
        populate: {
          path: "niveau",
          populate: { path: "filiere" },
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      inscriptions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UNE INSCRIPTION ==========
exports.uneInscription = async (req, res) => {
  try {
    const inscription = await Inscription.findById(req.params.id)
      .populate("etudiant", "nom prenom email cin telephone")
      .populate({
        path: "groupe",
        populate: {
          path: "niveau",
          populate: { path: "filiere" },
        },
      })
      .populate({
        path: "resultats",
        options: { sort: { semestre: 1 } },
      });

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Inscription introuvable",
      });
    }

    res.json({ success: true, inscription });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID d'inscription invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER LE STATUT D'UNE INSCRIPTION ==========
exports.modifierStatutInscription = async (req, res) => {
  try {
    const { statut } = req.body;

    const inscription = await Inscription.findByIdAndUpdate(
      req.params.id,
      { statut },
      { new: true, runValidators: true }
    );

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Inscription introuvable",
      });
    }

    res.json({
      success: true,
      message: `Statut d'inscription mis à jour : ${statut}`,
      inscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== RÉINSCRIPTION POUR L'ANNÉE SUIVANTE ==========
exports.reinscrire = async (req, res) => {
  try {
    const { id } = req.params;
    const { nouveauGroupe, anneeUniversitaire } = req.body;

    const ancienneInscription = await Inscription.findById(id);
    if (!ancienneInscription) {
      return res.status(404).json({
        success: false,
        message: "Inscription introuvable",
      });
    }

    // Vérifier que l'étudiant a validé son année
    if (!ancienneInscription.valide && !ancienneInscription.redoublement) {
      return res.status(400).json({
        success: false,
        message: "L'étudiant n'a pas validé son année et ne peut pas être réinscrit",
      });
    }

    // Vérifier le nouveau groupe
    const groupe = await Groupe.findById(nouveauGroupe);
    if (!groupe) {
      return res.status(404).json({
        success: false,
        message: "Groupe cible introuvable",
      });
    }

    // Vérifier la capacité
    if (!groupe.placeDisponible()) {
      return res.status(400).json({
        success: false,
        message: "Groupe cible complet",
      });
    }

    // Créer la nouvelle inscription
    const nouvelleInscription = await Inscription.create({
      etudiant: ancienneInscription.etudiant,
      groupe: nouveauGroupe,
      anneeUniversitaire: anneeUniversitaire || groupe.anneeUniversitaire,
      statut: "reinscrite",
    });

    // Mettre à jour l'ancienne inscription
    ancienneInscription.statut = "terminee";
    await ancienneInscription.save();

    // Mettre à jour l'effectif du nouveau groupe
    groupe.effectifActuel += 1;
    await groupe.save();

    res.status(201).json({
      success: true,
      message: "Réinscription effectuée avec succès",
      inscription: nouvelleInscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MES INSCRIPTIONS (ÉTUDIANT) ==========
exports.mesInscriptions = async (req, res) => {
  try {
    const inscriptions = await Inscription.find({ etudiant: req.user._id })
      .populate({
        path: "groupe",
        populate: {
          path: "niveau",
          populate: { path: "filiere" },
        },
      })
      .sort({ anneeUniversitaire: -1 });

    res.json({
      success: true,
      count: inscriptions.length,
      inscriptions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};