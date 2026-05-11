const Enseignement = require("../models/Enseignement");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");
const User = require("../models/User");
const AnneeUniversitaire = require("../models/AnneeUniversitaire");

/**
 * Affecter des modules (ECUE) à un enseignant
 * POST /api/scolarite/affecter-modules
 */
exports.affecterModules = async (req, res) => {
  try {
    console.log('📋 [affecterModules] Requête reçue');
    const { enseignantId, ecueIds, anneeUniversitaire } = req.body;

    // Validation
    if (!enseignantId || !ecueIds || !Array.isArray(ecueIds) || ecueIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Enseignant et modules requis"
      });
    }

    // Vérifier que l'enseignant existe
    const enseignant = await User.findById(enseignantId);
    if (!enseignant || enseignant.role !== 'enseignant') {
      return res.status(404).json({
        success: false,
        message: "Enseignant introuvable"
      });
    }

    // Récupérer l'année universitaire active
    let annee = anneeUniversitaire;
    if (!annee) {
      const anneeActive = await AnneeUniversitaire.findOne({ actif: true });
      annee = anneeActive ? anneeActive.annee : new Date().getFullYear() + '-' + (new Date().getFullYear() + 1);
    }

    console.log(`👤 Enseignant: ${enseignant.nom} ${enseignant.prenom}`);
    console.log(`📚 Modules à affecter: ${ecueIds.length}`);
    console.log(`📅 Année: ${annee}`);

    const affectations = [];
    const erreurs = [];

    for (const ecueId of ecueIds) {
      try {
        // Vérifier que le module existe
        const ecue = await ECUE.findById(ecueId);
        if (!ecue) {
          erreurs.push({ ecueId, message: "Module introuvable" });
          continue;
        }

        // Vérifier si l'affectation existe déjà
        const existant = await Enseignement.findOne({
          enseignant: enseignantId,
          ecue: ecueId,
          anneeUniversitaire: annee
        });

        if (existant) {
          console.log(`⚠️ Affectation déjà existante: ${ecue.codeECUE}`);
          affectations.push(existant);
          continue;
        }

        // Créer l'affectation
        const affectation = await Enseignement.create({
          enseignant: enseignantId,
          ecue: ecueId,
          anneeUniversitaire: annee,
          actif: true
        });

        console.log(`✅ Affectation créée: ${ecue.codeECUE}`);
        affectations.push(affectation);
      } catch (error) {
        console.error(`❌ Erreur affectation ${ecueId}:`, error.message);
        erreurs.push({ ecueId, message: error.message });
      }
    }

    res.status(201).json({
      success: true,
      message: `${affectations.length} module(s) affecté(s)`,
      affectations,
      erreurs: erreurs.length > 0 ? erreurs : undefined
    });
  } catch (error) {
    console.error("❌ Erreur affecterModules:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Récupérer les affectations d'un enseignant
 * GET /api/scolarite/affectations/:enseignantId
 */
exports.getAffectations = async (req, res) => {
  try {
    const { enseignantId } = req.params;

    const affectations = await Enseignement.find({
      enseignant: enseignantId,
      actif: true
    })
      .populate('ecue')
      .populate('enseignant', 'nom prenom email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: affectations.length,
      affectations
    });
  } catch (error) {
    console.error("❌ Erreur getAffectations:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Supprimer une affectation
 * DELETE /api/scolarite/affectations/:affectationId
 */
exports.supprimerAffectation = async (req, res) => {
  try {
    const { affectationId } = req.params;

    const affectation = await Enseignement.findById(affectationId);
    if (!affectation) {
      return res.status(404).json({
        success: false,
        message: "Affectation introuvable"
      });
    }

    await Enseignement.findByIdAndDelete(affectationId);

    console.log(`🗑️ Affectation supprimée: ${affectationId}`);

    res.json({
      success: true,
      message: "Affectation supprimée"
    });
  } catch (error) {
    console.error("❌ Erreur supprimerAffectation:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Liste tous les enseignants avec leurs modules
 * GET /api/scolarite/enseignants-modules
 */
exports.getEnseignantsModules = async (req, res) => {
  try {
    console.log('📋 [getEnseignantsModules] Requête reçue');

    // Récupérer tous les enseignants
    const enseignants = await User.find({ role: 'enseignant', actif: true })
      .select('nom prenom email')
      .sort({ nom: 1 });

    console.log(`👥 ${enseignants.length} enseignant(s) trouvé(s)`);

    // Pour chaque enseignant, récupérer ses modules
    const enseignantsAvecModules = await Promise.all(
      enseignants.map(async (enseignant) => {
        const enseignements = await Enseignement.find({
          enseignant: enseignant._id,
          actif: true
        }).populate('ecue');

        const modules = enseignements
          .map(e => e.ecue)
          .filter(e => e && e.actif === true);

        return {
          _id: enseignant._id,
          nom: enseignant.nom,
          prenom: enseignant.prenom,
          email: enseignant.email,
          nombreModules: modules.length,
          modules: modules.map(m => ({
            _id: m._id,
            codeECUE: m.codeECUE,
            nom: m.nom,
            coefficient: m.coefficient
          }))
        };
      })
    );

    res.json({
      success: true,
      count: enseignantsAvecModules.length,
      enseignants: enseignantsAvecModules
    });
  } catch (error) {
    console.error("❌ Erreur getEnseignantsModules:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Récupérer tous les modules disponibles
 * GET /api/scolarite/modules-disponibles
 */
exports.getModulesDisponibles = async (req, res) => {
  try {
    const modules = await ECUE.find({ actif: true })
      .populate('ue')
      .sort({ codeECUE: 1 });

    // Grouper par UE
    const modulesParUE = {};
    modules.forEach(module => {
      if (module.ue) {
        const ueId = module.ue._id.toString();
        if (!modulesParUE[ueId]) {
          modulesParUE[ueId] = {
            _id: module.ue._id,
            codeUE: module.ue.codeUE,
            nom: module.ue.nom,
            modules: []
          };
        }
        modulesParUE[ueId].modules.push({
          _id: module._id,
          codeECUE: module.codeECUE,
          nom: module.nom,
          coefficient: module.coefficient,
          cmHeures: module.cmHeures,
          tdHeures: module.tdHeures,
          tpHeures: module.tpHeures
        });
      }
    });

    res.json({
      success: true,
      count: modules.length,
      ues: Object.values(modulesParUE)
    });
  } catch (error) {
    console.error("❌ Erreur getModulesDisponibles:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
