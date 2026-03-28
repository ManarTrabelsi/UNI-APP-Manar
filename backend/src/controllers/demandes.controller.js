const { validationResult } = require("express-validator");
const Demande = require("../models/Demande");


exports.creerDemande = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({ success: false, erreurs: erreurs.array() });
  }

  try {
    const { type, description } = req.body;

    const demande = await Demande.create({
      etudiant:    req.user._id,
      type,
      description,
    });

    await demande.populate("etudiant", "nom prenom email");

    res.status(201).json({
      success: true,
      message: "Demande soumise avec succes",
      demande,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.mesDemandes = async (req, res) => {
  try {
    const { statut, type } = req.query;

    const filtre = { etudiant: req.user._id };
    if (statut) filtre.statut = statut;
    if (type)   filtre.type   = type;

    const demandes = await Demande.find(filtre)
      .populate("traitePar", "nom prenom")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count:   demandes.length,
      demandes,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.toutesLesDemandes = async (req, res) => {
  try {
    const { statut, type, page = 1, limit = 10, search } = req.query;

    const filtre = {};
    if (statut) filtre.statut = statut;
    if (type)   filtre.type   = type;

    let etudiantIds = null;
    if (search) {
      const User = require("../models/User");
      const users = await User.find({
        $or: [
          { nom:    { $regex: search, $options: "i" } },
          { prenom: { $regex: search, $options: "i" } },
          { email:  { $regex: search, $options: "i" } },
        ],
      }).select("_id");
      etudiantIds = users.map((u) => u._id);
      filtre.etudiant = { $in: etudiantIds };
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Demande.countDocuments(filtre);

    const demandes = await Demande.find(filtre)
      .populate("etudiant",  "nom prenom email role")
      .populate("traitePar", "nom prenom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success:    true,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      demandes,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.uneDemande = async (req, res) => {
  try {
    const demande = await Demande.findById(req.params.id)
      .populate("etudiant",  "nom prenom email")
      .populate("traitePar", "nom prenom");

    if (!demande) {
      return res.status(404).json({ success: false, message: "Demande introuvable" });
    }

    if (
      req.user.role === "etudiant" &&
      demande.etudiant._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: "Acces refuse" });
    }

    res.json({ success: true, demande });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.changerStatut = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({ success: false, erreurs: erreurs.array() });
  }

  try {
    const { statut, commentaireAgent } = req.body;

    const demande = await Demande.findById(req.params.id);

    if (!demande) {
      return res.status(404).json({ success: false, message: "Demande introuvable" });
    }

    if (demande.statut === "traitee" || demande.statut === "refusee") {
      return res.status(400).json({
        success: false,
        message: `Impossible de modifier une demande deja '${demande.statut}'`,
      });
    }

    demande.statut           = statut;
    demande.commentaireAgent = commentaireAgent || "";
    demande.traitePar        = req.user._id;
    demande.dateTraitement   = new Date();

    await demande.save();
    await demande.populate("etudiant", "nom prenom email");
    await demande.populate("traitePar", "nom prenom");

    res.json({
      success: true,
      message: `Demande marquee comme '${statut}'`,
      demande,
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.supprimerDemande = async (req, res) => {
  try {
    const demande = await Demande.findById(req.params.id);

    if (!demande) {
      return res.status(404).json({ success: false, message: "Demande introuvable" });
    }

    if (req.user.role === "etudiant") {
      if (demande.etudiant.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: "Acces refuse" });
      }
      if (demande.statut !== "en_attente") {
        return res.status(400).json({
          success: false,
          message: "Impossible d'annuler une demande deja en cours de traitement",
        });
      }
    }

    await demande.deleteOne();

    res.json({ success: true, message: "Demande supprimee avec succes" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};