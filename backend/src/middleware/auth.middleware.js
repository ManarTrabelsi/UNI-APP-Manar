const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Middleware de protection des routes
 * Vérifie le token JWT et attache l'utilisateur à req.user
 */
exports.proteger = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Accès refusé : token manquant ou mal formé",
      });
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Token expiré, veuillez vous reconnecter",
        });
      }
      return res.status(401).json({
        success: false,
        message: "Token invalide",
      });
    }

    const user = await User.findById(decoded.id).select("-motDePasse");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Utilisateur introuvable",
      });
    }

    if (!user.actif) {
      return res.status(403).json({
        success: false,
        message: "Compte désactivé, contactez l'administration",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur serveur dans l'authentification",
    });
  }
};

/**
 * Middleware d'autorisation par rôle
 * @param {...string} roles - Rôles autorisés
 */
exports.autoriser = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Non authentifié",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Accès refusé : rôle '${req.user.role}' non autorisé. Rôles requis : ${roles.join(", ")}`,
      });
    }

    next();
  };
};