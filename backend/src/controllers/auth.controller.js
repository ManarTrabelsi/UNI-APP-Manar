const jwt  = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");

const genererToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

exports.inscription = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const { nom, prenom, email, motDePasse, role } = req.body;

    const existant = await User.findOne({ email });
    if (existant)
      return res.status(400).json({ success: false, message: "Un compte avec cet email existe deja" });

    const user  = await User.create({ nom, prenom, email, motDePasse, role });
    const token = genererToken(user._id);

    res.status(201).json({ success: true, message: "Compte cree avec succes", token, user });
  } catch (error) {
    if (error.code === 11000)
      return res.status(400).json({ success: false, message: "Cet email est deja utilise" });
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.connexion = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const { email, motDePasse } = req.body;

    const user = await User.findOne({ email }).select("+motDePasse");

    if (!user)
      return res.status(401).json({ success: false, message: "Email ou mot de passe incorrect" });

    if (!user.actif)
      return res.status(403).json({ success: false, message: "Compte desactive, contactez l'administration" });

    const ok = await user.verifierMotDePasse(motDePasse);
    if (!ok)
      return res.status(401).json({ success: false, message: "Email ou mot de passe incorrect" });

    const token = genererToken(user._id);
    user.motDePasse = undefined;

    res.json({ success: true, message: "Connexion reussie", token, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.moi = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user)
      return res.status(404).json({ success: false, message: "Utilisateur introuvable" });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.changerMotDePasse = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const { ancienMotDePasse, nouveauMotDePasse } = req.body;

    const user = await User.findById(req.user._id).select("+motDePasse");
    if (!user)
      return res.status(404).json({ success: false, message: "Utilisateur introuvable" });

    const ok = await user.verifierMotDePasse(ancienMotDePasse);
    if (!ok)
      return res.status(401).json({ success: false, message: "Ancien mot de passe incorrect" });

    if (ancienMotDePasse === nouveauMotDePasse)
      return res.status(400).json({ success: false, message: "Le nouveau mot de passe doit etre different de l'ancien" });

    user.motDePasse = nouveauMotDePasse;
    await user.save();

    const token = genererToken(user._id);
    res.json({ success: true, message: "Mot de passe modifie avec succes", token });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifierProfil = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty())
    return res.status(400).json({ success: false, erreurs: erreurs.array() });

  try {
    const { nom, prenom } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { nom, prenom },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: "Profil mis a jour", user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};