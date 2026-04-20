const {
  calculerMoyenneECUE,
  calculerMoyenneUE,
  calculerMoyenneSemestre,
  calculerMoyenneAnnuelle,
  sauvegarderTousLesResultats,
  genererReleveNotes
} = require("../services/calcul.service");
const Inscription = require("../models/Inscription");
const Resultat = require("../models/Resultat");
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
// ========== MES RÉSULTATS (pour étudiant connecté) ==========
exports.mesResultats = async (req, res) => {
  try {
    // Trouver l'inscription active de l'étudiant
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      statut: "active"
    }).populate({
      path: "groupe",
      populate: {
        path: "niveau",
        populate: { path: "filiere" }
      }
    });
    
    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Aucune inscription active trouvée"
      });
    }
    
    // Récupérer tous les résultats
    const resultats = await Resultat.find({
      inscription: inscription._id
    })
      .populate("ecue", "codeECUE nom coefficient regime")
      .populate("ue", "codeUE nom credits")
      .sort({ semestre: 1, type: 1 });
    
    // Organiser par semestre
    const parSemestre = {};
    for (const res of resultats) {
      const semestreKey = res.semestre || "S1";
      if (!parSemestre[semestreKey]) {
        parSemestre[semestreKey] = {
          ecues: [],
          ues: [],
          moyenneSemestre: null
        };
      }
      if (res.type === "ECUE") parSemestre[semestreKey].ecues.push(res);
      if (res.type === "UE") parSemestre[semestreKey].ues.push(res);
      if (res.type === "SEMESTRE") parSemestre[semestreKey].moyenneSemestre = res.moyenne;
    }
    
    // 🔧 CORRECTION : Calculer la moyenne du semestre si elle n'existe pas
    for (const [semestreKey, data] of Object.entries(parSemestre)) {
      if (data.moyenneSemestre === null && data.ues.length > 0) {
        let sommeMoyennes = 0;
        let sommeCredits = 0;
        for (const ue of data.ues) {
          sommeMoyennes += ue.moyenne * (ue.ue?.credits || 1);
          sommeCredits += (ue.ue?.credits || 1);
        }
        data.moyenneSemestre = sommeCredits > 0 ? Math.round((sommeMoyennes / sommeCredits) * 100) / 100 : 0;
      }
    }
    
    // Résultat annuel
    const resultatAnnuel = resultats.find(r => r.type === "ANNEE");
    
    res.json({
      success: true,
      inscription: {
        id: inscription._id,
        niveau: inscription.groupe?.niveau?.nom || "CP1",
        filiere: inscription.groupe?.niveau?.filiere?.nom || "Informatique",
        anneeUniversitaire: inscription.anneeUniversitaire
      },
      parSemestre,
      resultatAnnuel: {
        moyenne: resultatAnnuel?.moyenne || 0,
        valide: resultatAnnuel?.valide || false,
        mention: resultatAnnuel?.mention || ""
      }
    });
  } catch (error) {
    console.error("Erreur mesResultats:", error);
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