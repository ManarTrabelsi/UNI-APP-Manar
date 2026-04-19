const User = require("../models/User");
const Filiere = require("../models/Filiere");
const Niveau = require("../models/Niveau");
const Groupe = require("../models/Groupe");
const Inscription = require("../models/Inscription");
const Resultat = require("../models/Resultat");
const Demande = require("../models/Demande");
const Cours = require("../models/Cours");

// ========== DASHBOARD GLOBAL ==========
exports.dashboardGlobal = async (req, res) => {
  try {
    // Statistiques utilisateurs
    const totalUsers = await User.countDocuments();
    const totalEtudiants = await User.countDocuments({ role: "etudiant" });
    const totalEnseignants = await User.countDocuments({ role: "enseignant" });
    const totalAgents = await User.countDocuments({ role: "scolarite" });
    const totalAdmins = await User.countDocuments({ role: "admin" });

    // Statistiques académiques
    const totalFilieres = await Filiere.countDocuments({ actif: true });
    const totalNiveaux = await Niveau.countDocuments({ actif: true });
    const totalGroupes = await Groupe.countDocuments({ actif: true });
    const totalInscriptions = await Inscription.countDocuments({ statut: "active" });

    // Statistiques inscriptions par filière
    const inscriptionsParFiliere = await Inscription.aggregate([
      {
        $lookup: {
          from: "groupes",
          localField: "groupe",
          foreignField: "_id",
          as: "groupeInfo",
        },
      },
      { $unwind: "$groupeInfo" },
      {
        $lookup: {
          from: "niveaux",
          localField: "groupeInfo.niveau",
          foreignField: "_id",
          as: "niveauInfo",
        },
      },
      { $unwind: "$niveauInfo" },
      {
        $lookup: {
          from: "filieres",
          localField: "niveauInfo.filiere",
          foreignField: "_id",
          as: "filiereInfo",
        },
      },
      { $unwind: "$filiereInfo" },
      {
        $group: {
          _id: "$filiereInfo.nom",
          count: { $sum: 1 },
        },
      },
    ]);

    // Statistiques demandes
    const demandesEnAttente = await Demande.countDocuments({ statut: "en_attente" });
    const demandesTraitees = await Demande.countDocuments({ statut: "traitee" });
    const demandesParType = await Demande.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
    ]);

    // Statistiques cours
    const totalCours = await Cours.countDocuments();
    const totalVues = await Cours.aggregate([
      { $group: { _id: null, total: { $sum: "$nombreVues" } } },
    ]);

    // Taux de réussite global
    const resultatsAnnée = await Resultat.aggregate([
      { $match: { type: "ANNEE" } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          valides: { $sum: { $cond: ["$valide", 1, 0] } },
          moyenneGenerale: { $avg: "$moyenne" },
        },
      },
    ]);

    const tauxReussite = resultatsAnnée[0]
      ? ((resultatsAnnée[0].valides / resultatsAnnée[0].total) * 100).toFixed(1)
      : 0;

    res.json({
      success: true,
      dashboard: {
        utilisateurs: {
          total: totalUsers,
          etudiants: totalEtudiants,
          enseignants: totalEnseignants,
          agents: totalAgents,
          admins: totalAdmins,
        },
        academique: {
          filieres: totalFilieres,
          niveaux: totalNiveaux,
          groupes: totalGroupes,
          inscriptionsActives: totalInscriptions,
          inscriptionsParFiliere,
        },
        demandes: {
          enAttente: demandesEnAttente,
          traitees: demandesTraitees,
          parType: demandesParType,
        },
        cours: {
          total: totalCours,
          totalVues: totalVues[0]?.total || 0,
        },
        performances: {
          tauxReussiteGlobal: tauxReussite,
          moyenneGenerale: resultatsAnnée[0]?.moyenneGenerale?.toFixed(2) || 0,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== STATISTIQUES PAR FILIÈRE ==========
exports.statsParFiliere = async (req, res) => {
  try {
    const { filiereId } = req.params;

    const filiere = await Filiere.findById(filiereId);
    if (!filiere) {
      return res.status(404).json({
        success: false,
        message: "Filière introuvable",
      });
    }

    // Récupérer tous les niveaux de cette filière
    const niveaux = await Niveau.find({ filiere: filiereId, actif: true });
    
    let statsParNiveau = [];
    let totalEtudiants = 0;
    let totalReussite = 0;
    let totalResultats = 0;

    for (const niveau of niveaux) {
      // Récupérer les groupes de ce niveau
      const groupes = await Groupe.find({ niveau: niveau._id, actif: true });
      const groupeIds = groupes.map(g => g._id);
      
      // Récupérer les inscriptions
      const inscriptions = await Inscription.find({
        groupe: { $in: groupeIds },
        statut: "active",
      });
      
      const etudiantsCount = inscriptions.length;
      totalEtudiants += etudiantsCount;
      
      // Récupérer les résultats annuels
      let reussiteCount = 0;
      for (const ins of inscriptions) {
        const resultat = await Resultat.findOne({
          inscription: ins._id,
          type: "ANNEE",
        });
        if (resultat && resultat.valide) {
          reussiteCount++;
        }
      }
      
      const tauxReussite = etudiantsCount > 0 ? (reussiteCount / etudiantsCount * 100).toFixed(1) : 0;
      totalReussite += reussiteCount;
      totalResultats += etudiantsCount;
      
      statsParNiveau.push({
        niveau: niveau.nom,
        semestres: `${niveau.semestreDebut} - ${niveau.semestreFin}`,
        etudiants: etudiantsCount,
        reussite: reussiteCount,
        tauxReussite,
      });
    }

    res.json({
      success: true,
      filiere: {
        id: filiere._id,
        nom: filiere.nom,
        code: filiere.code,
        departement: filiere.departement,
      },
      stats: {
        totalEtudiants,
        totalReussite,
        tauxReussiteGlobal: totalResultats > 0 ? (totalReussite / totalResultats * 100).toFixed(1) : 0,
        parNiveau: statsParNiveau,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== CLASSEMENT GÉNÉRAL ==========
exports.classementGeneral = async (req, res) => {
  try {
    const { filiereId, niveauId, anneeUniversitaire, limit = 50 } = req.query;

    const filtreInscription = { statut: "active" };
    if (anneeUniversitaire) filtreInscription.anneeUniversitaire = anneeUniversitaire;
    
    if (niveauId) {
      const groupes = await Groupe.find({ niveau: niveauId }).select("_id");
      filtreInscription.groupe = { $in: groupes.map(g => g._id) };
    } else if (filiereId) {
      const niveaux = await Niveau.find({ filiere: filiereId }).select("_id");
      const groupes = await Groupe.find({ niveau: { $in: niveaux.map(n => n._id) } }).select("_id");
      filtreInscription.groupe = { $in: groupes.map(g => g._id) };
    }

    const inscriptions = await Inscription.find(filtreInscription)
      .populate("etudiant", "nom prenom email")
      .populate({
        path: "groupe",
        populate: {
          path: "niveau",
          populate: { path: "filiere" },
        },
      });

    const classement = [];
    for (const ins of inscriptions) {
      const resultat = await Resultat.findOne({
        inscription: ins._id,
        type: "ANNEE",
      });
      
      classement.push({
        etudiant: ins.etudiant,
        niveau: ins.groupe.niveau.nom,
        filiere: ins.groupe.niveau.filiere.nom,
        moyenne: resultat?.moyenne || 0,
        valide: resultat?.valide || false,
        mention: resultat?.mention || "",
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
      classement: classement.slice(0, Number(limit)),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== STATISTIQUES DE RÉUSSITE PAR UE ==========
exports.statsReussiteParUE = async (req, res) => {
  try {
    const { niveauId, anneeUniversitaire } = req.query;

    const resultatsUE = await Resultat.aggregate([
      {
        $match: {
          type: "UE",
          ...(anneeUniversitaire && { anneeUniversitaire }),
        },
      },
      {
        $lookup: {
          from: "ues",
          localField: "ue",
          foreignField: "_id",
          as: "ueInfo",
        },
      },
      { $unwind: "$ueInfo" },
      {
        $match: niveauId ? { "ueInfo.niveau": new mongoose.Types.ObjectId(niveauId) } : {},
      },
      {
        $group: {
          _id: "$ue",
          codeUE: { $first: "$ueInfo.codeUE" },
          nom: { $first: "$ueInfo.nom" },
          credits: { $first: "$ueInfo.credits" },
          total: { $sum: 1 },
          valides: { $sum: { $cond: ["$valide", 1, 0] } },
          moyenne: { $avg: "$moyenne" },
        },
      },
      {
        $project: {
          codeUE: 1,
          nom: 1,
          credits: 1,
          total: 1,
          valides: 1,
          tauxReussite: { $multiply: [{ $divide: ["$valides", "$total"] }, 100] },
          moyenne: { $round: ["$moyenne", 2] },
        },
      },
      { $sort: { tauxReussite: 1 } },
    ]);

    res.json({
      success: true,
      totalUEs: resultatsUE.length,
      resultats: resultatsUE,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== STATISTIQUES MENSUELLES ==========
exports.statsMensuelles = async (req, res) => {
  try {
    const { annee } = req.query;
    const anneeFilter = annee || new Date().getFullYear();

    // Inscriptions par mois
    const inscriptionsParMois = await Inscription.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(`${anneeFilter}-01-01`),
            $lte: new Date(`${anneeFilter}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Demandes par mois
    const demandesParMois = await Demande.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(`${anneeFilter}-01-01`),
            $lte: new Date(`${anneeFilter}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Cours déposés par mois
    const coursParMois = await Cours.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(`${anneeFilter}-01-01`),
            $lte: new Date(`${anneeFilter}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const mois = [
      "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
      "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
    ];

    const formatData = (data) => {
      const result = [];
      for (let i = 1; i <= 12; i++) {
        const found = data.find(d => d._id === i);
        result.push({
          mois: mois[i - 1],
          count: found?.count || 0,
        });
      }
      return result;
    };

    res.json({
      success: true,
      annee: anneeFilter,
      inscriptions: formatData(inscriptionsParMois),
      demandes: formatData(demandesParMois),
      cours: formatData(coursParMois),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};