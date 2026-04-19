const { validationResult } = require("express-validator");
const Demande = require("../models/Demande");
const User = require("../models/User");
const Inscription = require("../models/Inscription");
const path = require("path");
const fs = require("fs");

// ========== CRÉER UNE DEMANDE ==========
exports.creerDemande = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { type, description } = req.body;

    const fichierJoint = req.file ? `/uploads/${req.file.filename}` : null;

    const demande = await Demande.create({
      etudiant: req.user._id,
      type,
      description,
      fichierJoint,
    });

    await demande.populate("etudiant", "nom prenom email");

    res.status(201).json({
      success: true,
      message: "Demande soumise avec succès",
      demande,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MES DEMANDES (ÉTUDIANT) ==========
exports.mesDemandes = async (req, res) => {
  try {
    const { statut, type } = req.query;

    const filtre = { etudiant: req.user._id };
    if (statut) filtre.statut = statut;
    if (type) filtre.type = type;

    const demandes = await Demande.find(filtre)
      .populate("traitePar", "nom prenom")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: demandes.length,
      demandes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER TOUTES LES DEMANDES (ADMIN/SCOLARITÉ) ==========
exports.toutesLesDemandes = async (req, res) => {
  try {
    const { statut, type, page = 1, limit = 10, search } = req.query;

    const filtre = {};
    if (statut) filtre.statut = statut;
    if (type) filtre.type = type;

    if (search) {
      const users = await User.find({
        $or: [
          { nom: { $regex: search, $options: "i" } },
          { prenom: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      }).select("_id");
      filtre.etudiant = { $in: users.map(u => u._id) };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Demande.countDocuments(filtre);

    const demandes = await Demande.find(filtre)
      .populate("etudiant", "nom prenom email")
      .populate("traitePar", "nom prenom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      demandes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UNE DEMANDE ==========
exports.uneDemande = async (req, res) => {
  try {
    const demande = await Demande.findById(req.params.id)
      .populate("etudiant", "nom prenom email")
      .populate("traitePar", "nom prenom");

    if (!demande) {
      return res.status(404).json({
        success: false,
        message: "Demande introuvable",
      });
    }

    // Vérifier les droits d'accès
    if (req.user.role === "etudiant" && demande.etudiant._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Accès refusé",
      });
    }

    res.json({ success: true, demande });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID de demande invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UNE DEMANDE ==========
exports.modifierDemande = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const demande = await Demande.findById(req.params.id);

    if (!demande) {
      return res.status(404).json({
        success: false,
        message: "Demande introuvable",
      });
    }

    // Vérifier que c'est bien l'étudiant propriétaire
    if (demande.etudiant.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez modifier que vos propres demandes",
      });
    }

    // Vérifier que la demande n'est pas déjà traitée
    if (demande.statut !== "en_attente") {
      return res.status(400).json({
        success: false,
        message: "Impossible de modifier une demande déjà prise en charge",
      });
    }

    const { type, description } = req.body;

    // Gérer le nouveau fichier
    if (req.file && demande.fichierJoint) {
      const ancienFichier = path.join(__dirname, "../../", demande.fichierJoint);
      if (fs.existsSync(ancienFichier)) {
        fs.unlinkSync(ancienFichier);
      }
    }

    demande.type = type || demande.type;
    demande.description = description || demande.description;
    if (req.file) demande.fichierJoint = `/uploads/${req.file.filename}`;

    await demande.save();
    await demande.populate("etudiant", "nom prenom email");

    res.json({
      success: true,
      message: "Demande modifiée avec succès",
      demande,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== CHANGER LE STATUT D'UNE DEMANDE ==========
exports.changerStatut = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { statut, commentaireAgent } = req.body;

    const demande = await Demande.findById(req.params.id);
    if (!demande) {
      return res.status(404).json({
        success: false,
        message: "Demande introuvable",
      });
    }

    if (demande.statut === "traitee" || demande.statut === "refusee") {
      return res.status(400).json({
        success: false,
        message: `Impossible de modifier une demande déjà '${demande.statut}'`,
      });
    }

    demande.statut = statut;
    demande.commentaireAgent = commentaireAgent || "";
    demande.traitePar = req.user._id;
    demande.dateTraitement = new Date();

    await demande.save();
    await demande.populate("etudiant", "nom prenom email");
    await demande.populate("traitePar", "nom prenom");

    res.json({
      success: true,
      message: `Demande marquée '${statut}'`,
      demande,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UNE DEMANDE ==========
exports.supprimerDemande = async (req, res) => {
  try {
    const demande = await Demande.findById(req.params.id);

    if (!demande) {
      return res.status(404).json({
        success: false,
        message: "Demande introuvable",
      });
    }

    // Vérifier les droits
    if (req.user.role === "etudiant") {
      if (demande.etudiant.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Accès refusé",
        });
      }
      if (demande.statut !== "en_attente") {
        return res.status(400).json({
          success: false,
          message: "Impossible d'annuler une demande déjà prise en charge",
        });
      }
    }

    // Supprimer le fichier joint
    if (demande.fichierJoint) {
      const cheminFichier = path.join(__dirname, "../../", demande.fichierJoint);
      if (fs.existsSync(cheminFichier)) {
        fs.unlinkSync(cheminFichier);
      }
    }

    await demande.deleteOne();

    res.json({
      success: true,
      message: "Demande supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== STATISTIQUES DES DEMANDES ==========
exports.statsDemandes = async (req, res) => {
  try {
    const total = await Demande.countDocuments();
    const enAttente = await Demande.countDocuments({ statut: "en_attente" });
    const enCours = await Demande.countDocuments({ statut: "en_cours" });
    const traitees = await Demande.countDocuments({ statut: "traitee" });
    const refusees = await Demande.countDocuments({ statut: "refusee" });

    const parType = await Demande.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      stats: {
        total,
        enAttente,
        enCours,
        traitees,
        refusees,
        tauxTraitement: total > 0 ? ((traitees + refusees) / total * 100).toFixed(1) : 0,
      },
      parType,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};