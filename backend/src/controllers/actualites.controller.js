const { validationResult } = require("express-validator");
const Actualite = require("../models/Actualite");

exports.publierActualite = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const { titre, contenu, categorie, dateExpiration, visible } = req.body;

    const actualite = await Actualite.create({
      titre,
      contenu,
      categorie,
      dateExpiration: dateExpiration || null,
      visible:        visible !== undefined ? visible : true,
      auteur:         req.user._id,
    });

    await actualite.populate("auteur", "nom prenom role");

    res.status(201).json({
      success: true,
      message: "Actualité publiée",
      actualite,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listerActualites = async (req, res) => {
  try {
    const { categorie, page = 1, limit = 10 } = req.query;

    const filtre = {};
    if (["etudiant", "enseignant"].includes(req.user.role)) {
      filtre.visible = true;
      filtre.$or = [
        { dateExpiration: null },
        { dateExpiration: { $gte: new Date() } },
      ];
    }
    if (categorie) filtre.categorie = categorie;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Actualite.countDocuments(filtre);

    const actualites = await Actualite.find(filtre)
      .populate("auteur", "nom prenom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success:    true,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      actualites,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifierActualite = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const actualite = await Actualite.findById(req.params.id);
    if (!actualite)
      return res.status(404).json({ success: false, message: "Actualité introuvable" });

    const { titre, contenu, categorie, dateExpiration, visible } = req.body;

    actualite.titre          = titre          || actualite.titre;
    actualite.contenu        = contenu        || actualite.contenu;
    actualite.categorie      = categorie      || actualite.categorie;
    actualite.dateExpiration = dateExpiration !== undefined ? dateExpiration : actualite.dateExpiration;
    actualite.visible        = visible        !== undefined ? visible : actualite.visible;

    await actualite.save();
    await actualite.populate("auteur", "nom prenom");

    res.json({ success: true, message: "Actualité modifiée", actualite });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.supprimerActualite = async (req, res) => {
  try {
    const actualite = await Actualite.findById(req.params.id);
    if (!actualite)
      return res.status(404).json({ success: false, message: "Actualité introuvable" });

    await actualite.deleteOne();
    res.json({ success: true, message: "Actualité supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleVisible = async (req, res) => {
  try {
    const actualite = await Actualite.findById(req.params.id);
    if (!actualite)
      return res.status(404).json({ success: false, message: "Actualité introuvable" });

    actualite.visible = !actualite.visible;
    await actualite.save();

    res.json({
      success: true,
      message: `Actualité ${actualite.visible ? "publiée" : "masquée"}`,
      actualite,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};