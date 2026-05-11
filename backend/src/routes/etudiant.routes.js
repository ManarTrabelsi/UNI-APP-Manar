/**
 * Routes spécifiques pour les étudiants
 * Route simplifiée pour récupérer les cours
 */
const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Cours = require("../models/Cours");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");
const Inscription = require("../models/Inscription");

// ========== GET /api/etudiant/cours ==========
// Récupère tous les cours des modules de l'étudiant
router.get("/cours", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    console.log('📚 Récupération cours pour étudiant:', req.user.email);

    // 1. Trouver l'inscription active de l'étudiant
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      statut: "active",
    }).populate({
      path: "groupe",
      populate: { path: "niveau" },
    });

    if (!inscription) {
      console.log('❌ Aucune inscription active');
      return res.status(404).json({
        success: false,
        message: "Aucune inscription active trouvée",
      });
    }

    console.log(`✅ Inscription trouvée: ${inscription.groupe.nom} - ${inscription.groupe.niveau.nom}`);

    const niveauId = inscription.groupe.niveau._id;

    // 2. Récupérer les UE du niveau
    const ues = await UE.find({ niveau: niveauId, actif: true });
    const ueIds = ues.map(u => u._id);
    
    console.log(`📋 UE trouvées: ${ues.length}`);

    // 3. Récupérer les ECUE (modules) de ces UE
    const ecues = await ECUE.find({ ue: { $in: ueIds }, actif: true });
    const ecueIds = ecues.map(e => e._id);
    
    console.log(`📋 ECUE (modules) trouvés: ${ecues.length}`);

    // 4. Récupérer tous les cours de ces ECUE
    const cours = await Cours.find({
      ecue: { $in: ecueIds },
      visible: true,
    })
      .populate("enseignant", "nom prenom email")
      .populate("ecue", "codeECUE nom")
      .sort({ createdAt: -1 });

    console.log(`✅ Cours trouvés: ${cours.length}`);

    // 5. Retourner les cours
    res.json({
      success: true,
      niveau: inscription.groupe.niveau.nom,
      groupe: inscription.groupe.nom,
      totalCours: cours.length,
      cours: cours.map(c => ({
        id: c._id,
        titre: c.titre,
        description: c.description,
        module: {
          id: c.ecue._id,
          code: c.ecue.codeECUE,
          nom: c.ecue.nom,
        },
        enseignant: {
          id: c.enseignant._id,
          nom: c.enseignant.nom,
          prenom: c.enseignant.prenom,
          email: c.enseignant.email,
        },
        typeFichier: c.typeFichier,
        fichierSupport: c.fichierSupport,
        nombreVues: c.nombreVues,
        visible: c.visible,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      })),
    });
  } catch (error) {
    console.error("❌ Erreur GET /etudiant/cours:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
