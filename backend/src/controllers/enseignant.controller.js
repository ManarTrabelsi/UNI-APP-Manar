const Enseignement = require("../models/Enseignement");
const ECUE = require("../models/ECUE");

exports.mesModules = async (req, res) => {
  try {
    console.log('📚 [mesModules] Requête reçue');
    console.log('👤 Enseignant ID:', req.user._id);
    console.log('👤 Enseignant:', req.user.nom, req.user.prenom);
    
    const enseignantId = req.user._id;
    
    // Chercher les enseignements assignés à cet enseignant
    const enseignements = await Enseignement.find({
      enseignant: enseignantId,
      actif: true
    }).populate("ecue");
    
    console.log('📋 Enseignements assignés:', enseignements.length);
    
    // Retourner uniquement les modules assignés
    const modules = enseignements
      .map(e => e.ecue)
      .filter(e => e && e.actif === true);
    
    console.log('✅ Modules assignés:', modules.length);
    console.log('📦 Modules:', modules.map(m => ({ 
      id: m._id, 
      code: m.codeECUE, 
      nom: m.nom 
    })));
    
    // Renvoyer directement le tableau
    res.status(200).json(modules);
  } catch (error) {
    console.error("❌ Erreur mesModules:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message,
      data: [] 
    });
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