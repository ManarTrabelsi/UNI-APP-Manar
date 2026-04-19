const { genererReleveNotes, genererAttestationInscription } = require("../services/pdf.service");
const { genererReleveNotes: getReleveData } = require("../services/calcul.service");
const Inscription = require("../models/Inscription");
const User = require("../models/User");
const path = require("path");

// ========== GÉNÉRER RELEVÉ DE NOTES ==========
exports.genererReleve = async (req, res) => {
  try {
    const { anneeUniversitaire } = req.query;
    const etudiantId = req.user.role === "etudiant" ? req.user._id : req.params.etudiantId;
    
    // Récupérer les données du relevé
    const releveData = await getReleveData(etudiantId, anneeUniversitaire);
    
    if (!releveData.success) {
      return res.status(404).json({ success: false, message: releveData.message });
    }
    
    // Générer le PDF
    const filePath = await genererReleveNotes(releveData);
    const fileName = path.basename(filePath);
    
    res.json({
      success: true,
      message: "PDF généré avec succès",
      url: `/uploads/releves/${fileName}`,
      filePath
    });
  } catch (error) {
    console.error("Erreur génération relevé:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== TÉLÉCHARGER RELEVÉ ==========
exports.telechargerReleve = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, "../../uploads/releves", filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: "Fichier non trouvé" });
    }
    
    res.download(filePath, filename);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== GÉNÉRER ATTESTATION D'INSCRIPTION ==========
exports.genererAttestation = async (req, res) => {
  try {
    const { anneeUniversitaire } = req.query;
    const etudiantId = req.user.role === "etudiant" ? req.user._id : req.params.etudiantId;
    
    const inscription = await Inscription.findOne({
      etudiant: etudiantId,
      anneeUniversitaire: anneeUniversitaire,
      statut: "active"
    }).populate({
      path: "groupe",
      populate: {
        path: "niveau",
        populate: { path: "filiere" }
      }
    });
    
    if (!inscription) {
      return res.status(404).json({ success: false, message: "Inscription non trouvée" });
    }
    
    const etudiant = await User.findById(etudiantId);
    
    const attestationData = {
      etudiant: {
        id: etudiant._id,
        nom: etudiant.nom,
        prenom: etudiant.prenom
      },
      filiere: inscription.groupe?.niveau?.filiere?.nom,
      niveau: inscription.groupe?.niveau?.nom,
      groupe: inscription.groupe?.nom,
      anneeUniversitaire: inscription.anneeUniversitaire
    };
    
    const filePath = await genererAttestationInscription(attestationData);
    const fileName = path.basename(filePath);
    
    res.json({
      success: true,
      message: "Attestation générée avec succès",
      url: `/uploads/attestations/${fileName}`,
      filePath
    });
  } catch (error) {
    console.error("Erreur génération attestation:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};