const { validationResult } = require("express-validator");
const Note = require("../models/Note");
const User = require("../models/User");

exports.publierNote = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const { etudiant, module, note, type, semestre, anneeUniversitaire, commentaire } = req.body;

    const user = await User.findById(etudiant);
    if (!user || user.role !== "etudiant")
      return res.status(404).json({ success: false, message: "Étudiant introuvable" });

    const existante = await Note.findOne({ etudiant, module, type, semestre, anneeUniversitaire });
    if (existante)
      return res.status(400).json({
        success: false,
        message: "Une note existe déjà pour cet étudiant, ce module et ce semestre",
      });

    const nouvelleNote = await Note.create({
      etudiant,
      module,
      note,
      type,
      semestre,
      anneeUniversitaire,
      commentaire,
      publiePar: req.user._id,
    });

    await nouvelleNote.populate("etudiant", "nom prenom email");
    await nouvelleNote.populate("publiePar", "nom prenom");

    res.status(201).json({ success: true, message: "Note publiée", note: nouvelleNote });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listerNotes = async (req, res) => {
  try {
    const { module, semestre, etudiant, page = 1, limit = 20 } = req.query;

    const filtre = {};
    if (module)   filtre.module   = module;
    if (semestre) filtre.semestre = semestre;
    if (etudiant) filtre.etudiant = etudiant;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Note.countDocuments(filtre);

    const notes = await Note.find(filtre)
      .populate("etudiant",  "nom prenom email")
      .populate("publiePar", "nom prenom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success:    true,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      notes,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.mesNotes = async (req, res) => {
  try {
    const { semestre, module } = req.query;
    const filtre = { etudiant: req.user._id };
    if (semestre) filtre.semestre = semestre;
    if (module)   filtre.module   = module;

    const notes = await Note.find(filtre)
      .populate("publiePar", "nom prenom")
      .sort({ semestre: 1, module: 1 });

    const moyenne = notes.length > 0
      ? (notes.reduce((acc, n) => acc + n.note, 0) / notes.length).toFixed(2)
      : null;

    res.json({ success: true, count: notes.length, moyenne, notes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifierNote = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const note = await Note.findById(req.params.id);
    if (!note)
      return res.status(404).json({ success: false, message: "Note introuvable" });

    const { note: valeur, commentaire } = req.body;
    note.note        = valeur      !== undefined ? valeur      : note.note;
    note.commentaire = commentaire !== undefined ? commentaire : note.commentaire;
    note.publiePar   = req.user._id;

    await note.save();
    await note.populate("etudiant", "nom prenom email");

    res.json({ success: true, message: "Note modifiée", note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.supprimerNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note)
      return res.status(404).json({ success: false, message: "Note introuvable" });

    await note.deleteOne();
    res.json({ success: true, message: "Note supprimée" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};