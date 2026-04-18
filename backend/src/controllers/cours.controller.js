const { validationResult } = require("express-validator");
const Cours = require("../models/Cours");
const User  = require("../models/User");
const path  = require("path");
const fs    = require("fs");

exports.deposerCours = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const { titre, description, module, niveau } = req.body;

    const fichierSupport = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const cours = await Cours.create({
      titre,
      description,
      module,
      niveau,
      enseignant:    req.user._id,
      fichierSupport,
    });

    await cours.populate("enseignant", "nom prenom email");

    res.status(201).json({
      success: true,
      message: "Cours déposé avec succès",
      cours,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listerCours = async (req, res) => {
  try {
    const { module, niveau, page = 1, limit = 10 } = req.query;

    const filtre = {};
    if (req.user.role === "etudiant") filtre.visible = true;
    if (module) filtre.module = module;
    if (niveau) filtre.niveau = niveau;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Cours.countDocuments(filtre);

    const cours = await Cours.find(filtre)
      .populate("enseignant", "nom prenom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success:    true,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      cours,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.mesCours = async (req, res) => {
  try {
    const { module, page = 1, limit = 10 } = req.query;
    const filtre = { enseignant: req.user._id };
    if (module) filtre.module = module;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Cours.countDocuments(filtre);

    const cours = await Cours.find(filtre)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success:    true,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      cours,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.mesModules = async (req, res) => {
  try {
    const modules = await Cours.distinct("module", {
      enseignant: req.user._id,
    });

    const details = await Promise.all(
      modules.map(async (mod) => {
        const count = await Cours.countDocuments({
          enseignant: req.user._id,
          module:     mod,
        });
        return { module: mod, nombreCours: count };
      })
    );

    res.json({ success: true, modules: details });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listeEtudiants = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const filtre = { role: "etudiant", actif: true };
    if (search) {
      filtre.$or = [
        { nom:    { $regex: search, $options: "i" } },
        { prenom: { $regex: search, $options: "i" } },
        { email:  { $regex: search, $options: "i" } },
      ];
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(filtre);

    const etudiants = await User.find(filtre)
      .select("nom prenom email createdAt")
      .sort({ nom: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success:    true,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      etudiants,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifierCours = async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id);
    if (!cours)
      return res.status(404).json({ success: false, message: "Cours introuvable" });

    if (cours.enseignant.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Accès refusé" });

    const { titre, description, module, niveau, visible } = req.body;

    if (req.file && cours.fichierSupport) {
      const ancien = path.join(__dirname, "../../", cours.fichierSupport);
      if (fs.existsSync(ancien)) fs.unlinkSync(ancien);
    }

    cours.titre       = titre       || cours.titre;
    cours.description = description !== undefined ? description : cours.description;
    cours.module      = module      || cours.module;
    cours.niveau      = niveau      || cours.niveau;
    cours.visible     = visible     !== undefined ? visible : cours.visible;
    if (req.file) cours.fichierSupport = `/uploads/${req.file.filename}`;

    await cours.save();
    await cours.populate("enseignant", "nom prenom email");

    res.json({ success: true, message: "Cours modifié", cours });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.supprimerCours = async (req, res) => {
  try {
    const cours = await Cours.findById(req.params.id);
    if (!cours)
      return res.status(404).json({ success: false, message: "Cours introuvable" });

    if (
      req.user.role !== "admin" &&
      cours.enseignant.toString() !== req.user._id.toString()
    )
      return res.status(403).json({ success: false, message: "Accès refusé" });

    if (cours.fichierSupport) {
      const fichier = path.join(__dirname, "../../", cours.fichierSupport);
      if (fs.existsSync(fichier)) fs.unlinkSync(fichier);
    }

    await cours.deleteOne();
    res.json({ success: true, message: "Cours supprimé" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};