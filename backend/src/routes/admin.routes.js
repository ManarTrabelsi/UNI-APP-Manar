const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const User = require("../models/User");
const Filiere = require("../models/Filiere");
const Demande = require("../models/Demande");

// ========== DASHBOARD ADMIN ==========
router.get("/dashboard", proteger, autoriser("admin"), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEtudiants = await User.countDocuments({ role: "etudiant" });
    const totalEnseignants = await User.countDocuments({ role: "enseignant" });
    const totalFilieres = await Filiere.countDocuments();
    const demandesEnAttente = await Demande.countDocuments({ statut: "en_attente" });
    
    res.json({
      success: true,
      stats: {
        totalUsers,
        totalEtudiants,
        totalEnseignants,
        totalFilieres,
        demandesEnAttente
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== LISTER TOUS LES UTILISATEURS ==========
router.get("/users", proteger, autoriser("admin"), async (req, res) => {
  try {
    const users = await User.find().select("-motDePasse");
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;