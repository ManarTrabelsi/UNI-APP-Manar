const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");
const crypto = require("crypto");

const genererToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// ========== INSCRIPTION ==========
exports.inscription = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { nom, prenom, email, motDePasse, role, telephone, cin } = req.body;

    // Vérifier si l'email existe déjà
    const existant = await User.findOne({ email });
    if (existant) {
      return res.status(400).json({
        success: false,
        message: "Un compte avec cet email existe déjà",
      });
    }

    // Vérifier le CIN si fourni
    if (cin) {
      const cinExistant = await User.findOne({ cin });
      if (cinExistant) {
        return res.status(400).json({
          success: false,
          message: "Ce CIN est déjà utilisé",
        });
      }
    }

    // Restreindre les rôles à l'inscription (seul admin peut créer admin)
    let roleFinal = role || "etudiant";
    if (roleFinal === "admin" && req.user?.role !== "admin") {
      roleFinal = "etudiant";
    }

    const user = await User.create({
      nom,
      prenom,
      email,
      motDePasse,
      role: roleFinal,
      telephone: telephone || null,
      cin: cin || null,
    });

    const token = genererToken(user._id);

    res.status(201).json({
      success: true,
      message: "Compte créé avec succès",
      token,
      user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Cet email est déjà utilisé",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== CONNEXION ==========
exports.connexion = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { email, motDePasse } = req.body;

    const user = await User.findOne({ email }).select("+motDePasse");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email ou mot de passe incorrect",
      });
    }

    if (!user.actif) {
      return res.status(403).json({
        success: false,
        message: "Compte désactivé, contactez l'administration",
      });
    }

    const ok = await user.verifierMotDePasse(motDePasse);
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: "Email ou mot de passe incorrect",
      });
    }

    // Mettre à jour la dernière connexion
    user.derniereConnexion = new Date();
    await user.save();

    const token = genererToken(user._id);
    user.motDePasse = undefined;

    res.json({
      success: true,
      message: "Connexion réussie",
      token,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== PROFIL CONNECTÉ ==========
exports.moi = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "inscriptions",
        populate: {
          path: "groupe",
          populate: {
            path: "niveau",
            populate: { path: "filiere" },
          },
        },
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable",
      });
    }

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== CHANGER MOT DE PASSE ==========
exports.changerMotDePasse = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { ancienMotDePasse, nouveauMotDePasse } = req.body;

    const user = await User.findById(req.user._id).select("+motDePasse");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable",
      });
    }

    const ok = await user.verifierMotDePasse(ancienMotDePasse);
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: "Ancien mot de passe incorrect",
      });
    }

    if (ancienMotDePasse === nouveauMotDePasse) {
      return res.status(400).json({
        success: false,
        message: "Le nouveau mot de passe doit être différent de l'ancien",
      });
    }

    user.motDePasse = nouveauMotDePasse;
    await user.save();

    const token = genererToken(user._id);

    res.json({
      success: true,
      message: "Mot de passe modifié avec succès",
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER PROFIL ==========
exports.modifierProfil = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { nom, prenom, telephone, adresse } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { nom, prenom, telephone, adresse },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: "Profil mis à jour",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== DEMANDER REINITIALISATION MOT DE PASSE ==========
exports.demanderReinitialisation = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Aucun compte associé à cet email",
      });
    }

    // Générer un token de réinitialisation
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    await user.save();

    // Ici, envoyer email avec le lien de réinitialisation
    // TODO: Implémenter l'envoi d'email

    res.json({
      success: true,
      message: "Un email de réinitialisation a été envoyé",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== REINITIALISER MOT DE PASSE ==========
exports.reinitialiserMotDePasse = async (req, res) => {
  try {
    const { token, nouveauMotDePasse } = req.body;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Token invalide ou expiré",
      });
    }

    user.motDePasse = nouveauMotDePasse;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: "Mot de passe réinitialisé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};