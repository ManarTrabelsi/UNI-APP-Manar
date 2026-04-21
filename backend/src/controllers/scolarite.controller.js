const User = require("../models/User");
const Demande = require("../models/Demande");
const Inscription = require("../models/Inscription");
const Filiere = require("../models/Filiere");

exports.getDashboardStats = async (req, res) => {
  try {
    const etudiants = await User.countDocuments({ role: "etudiant" });
    const demandesEnAttente = await Demande.countDocuments({ statut: "en_attente" });
    const inscriptions = await Inscription.countDocuments({ statut: "active" });
    const filieres = await Filiere.countDocuments();

    res.json({
      success: true,
      stats: { etudiants, demandesEnAttente, inscriptions, filieres }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};