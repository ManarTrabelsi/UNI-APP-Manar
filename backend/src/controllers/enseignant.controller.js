const Enseignement = require("../models/Enseignement");
const ECUE = require("../models/ECUE");

exports.mesModules = async (req, res) => {
  try {
    const enseignantId = req.user._id;
    
    const enseignements = await Enseignement.find({
      enseignant: enseignantId,
      actif: true
    }).populate("ecue");
    
    const modules = enseignements.map(e => e.ecue).filter(e => e && e.actif === true);
    
    // Renvoyer directement le tableau
    res.json(modules);
  } catch (error) {
    console.error("Erreur mesModules:", error);
    res.status(500).json([]);
  }
};

// ========== STATS ENSEIGNANT ==========
exports.stats = async (req, res) => {
  try {
    const enseignantId = req.user._id;
    
    const modules = await Enseignement.find({ enseignant: enseignantId, actif: true });
    const devoirs = await require("../models/Assignment").find({ enseignant: enseignantId });
    const etudiants = 24; // À calculer
    
    res.json({
      modules: modules.length,
      devoirs: devoirs.length,
      etudiants: etudiants
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};