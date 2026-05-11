const User = require("../models/User");
const Certificate = require("../models/Certificate");

// ========== STATISTIQUES PUBLIQUES ==========
exports.getPublicStats = async (req, res) => {
  try {
    // Compter les étudiants
    const totalEtudiants = await User.countDocuments({ role: "etudiant" });

    // Compter les certificats générés
    const totalCertificats = await Certificate.countDocuments({ statut: "genere" });

    // Calculer le taux de disponibilité (simulé à 99.9% pour l'instant)
    const disponibilite = 99.9;

    res.json({
      success: true,
      stats: {
        etudiants: totalEtudiants,
        certificats: totalCertificats,
        disponibilite: disponibilite
      }
    });

  } catch (error) {
    console.error("Erreur récupération stats publiques:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getPublicStats: exports.getPublicStats
};
