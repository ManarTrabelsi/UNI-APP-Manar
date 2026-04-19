const {
  calculerMoyenneECUE,
  calculerMoyenneUE,
  calculerMoyenneSemestre,
  calculerMoyenneAnnuelle,
  sauvegarderTousLesResultats,
  genererReleveNotes
} = require("../services/calcul.service");
const Inscription = require("../models/Inscription");
const User = require("../models/User");

// ========== CALCULER UN ECUE SPÉCIFIQUE ==========
exports.calculerECUE = async (req, res) => {
  try {
    const { etudiantId, ecueId, inscriptionId } = req.params;
    
    const resultat = await calculerMoyenneECUE(etudiantId, ecueId, inscriptionId);
    
    res.json({
      success: true,
      resultat
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== CALCULER UNE UE SPÉCIFIQUE ==========
exports.calculerUE = async (req, res) => {
  try {
    const { etudiantId, ueId, inscriptionId } = req.params;
    
    const resultat = await calculerMoyenneUE(etudiantId, ueId, inscriptionId);
    
    res.json({
      success: true,
      resultat
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== CALCULER UN SEMESTRE ==========
exports.calculerSemestre = async (req, res) => {
  try {
    const { etudiantId, inscriptionId, semestre } = req.params;
    
    const resultat = await calculerMoyenneSemestre(etudiantId, inscriptionId, semestre);
    
    res.json({
      success: true,
      resultat
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== CALCULER L'ANNÉE COMPLÈTE ==========
exports.calculerAnnee = async (req, res) => {
  try {
    const { etudiantId, inscriptionId } = req.params;
    
    const resultat = await calculerMoyenneAnnuelle(etudiantId, inscriptionId);
    
    res.json({
      success: true,
      resultat
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== SAUVEGARDER TOUS LES RÉSULTATS ==========
exports.sauvegarderResultats = async (req, res) => {
  try {
    const { inscriptionId } = req.body;
    
    const inscription = await Inscription.findById(inscriptionId);
    if (!inscription) {
      return res.status(404).json({ success: false, message: "Inscription non trouvée" });
    }
    
    const resultat = await sauvegarderTousLesResultats(inscription.etudiant, inscriptionId);
    
    res.json(resultat);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== GENERER RELEVÉ DE NOTES ==========
exports.genererReleve = async (req, res) => {
  try {
    const { anneeUniversitaire } = req.query;
    const etudiantId = req.user.role === "etudiant" ? req.user._id : req.params.etudiantId;
    
    const releve = await genererReleveNotes(etudiantId, anneeUniversitaire);
    
    if (!releve.success) {
      return res.status(404).json(releve);
    }
    
    res.json(releve);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== MON RELEVÉ (pour étudiant connecté) ==========
exports.monReleve = async (req, res) => {
  try {
    const { anneeUniversitaire } = req.query;
    
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      anneeUniversitaire: anneeUniversitaire,
      statut: "active"
    });
    
    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Aucune inscription trouvée pour cette année"
      });
    }
    
    const releve = await genererReleveNotes(req.user._id, anneeUniversitaire);
    
    res.json(releve);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== CLASSEMENT PAR GROUPE ==========
exports.classementGroupe = async (req, res) => {
  try {
    const { groupeId, anneeUniversitaire } = req.params;
    
    const inscriptions = await Inscription.find({
      groupe: groupeId,
      anneeUniversitaire: anneeUniversitaire,
      statut: "active"
    }).populate("etudiant", "nom prenom email");
    
    const classement = [];
    for (const ins of inscriptions) {
      const resultatAnnuel = await Resultat.findOne({
        inscription: ins._id,
        type: "ANNEE"
      });
      
      classement.push({
        etudiant: ins.etudiant,
        moyenne: resultatAnnuel?.moyenne || 0,
        valide: resultatAnnuel?.valide || false,
        mention: resultatAnnuel?.mention || ""
      });
    }
    
    // Trier par moyenne décroissante
    classement.sort((a, b) => b.moyenne - a.moyenne);
    
    // Ajouter le rang
    classement.forEach((item, index) => {
      item.rang = index + 1;
    });
    
    res.json({
      success: true,
      total: classement.length,
      classement
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};