const mongoose = require("mongoose");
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

    // ========== CORRECTION PROFESSIONNELLE : inscriptions par filière ==========
    const inscriptionsParFiliere = await Inscription.aggregate([
      {
        $lookup: {
          from: "groupes",
          localField: "groupe",
          foreignField: "_id",
          as: "groupe"
        }
      },
      { $unwind: { path: "$groupe", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "niveaux",
          localField: "groupe.niveau",
          foreignField: "_id",
          as: "niveau"
        }
      },
      { $unwind: { path: "$niveau", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "filieres",
          localField: "niveau.filiere",
          foreignField: "_id",
          as: "filiere"
        }
      },
      { $unwind: { path: "$filiere", preserveNullAndEmptyArrays: false } },
      {
        $group: {
          _id: "$filiere.nom",
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          name: "$_id",
          count: 1,
          _id: 0
        }
      },
      { $sort: { name: 1 } }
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
          tauxReussiteGlobal: parseFloat(tauxReussite),
          moyenneGenerale: parseFloat(resultatsAnnée[0]?.moyenneGenerale?.toFixed(2)) || 0,
        },
      },
    });
  } catch (error) {
    console.error("Erreur dashboardGlobal:", error);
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

    const niveaux = await Niveau.find({ filiere: filiereId, actif: true });
    
    let statsParNiveau = [];
    let totalEtudiants = 0;
    let totalReussite = 0;
    let totalResultats = 0;

    for (const niveau of niveaux) {
      const groupes = await Groupe.find({ niveau: niveau._id, actif: true });
      const groupeIds = groupes.map(g => g._id);
      
      const inscriptions = await Inscription.find({
        groupe: { $in: groupeIds },
        statut: "active",
      });
      
      const etudiantsCount = inscriptions.length;
      totalEtudiants += etudiantsCount;
      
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
    console.error("Erreur statsParFiliere:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== CLASSEMENT GÉNÉRAL ==========
exports.classementGeneral = async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const parsedLimit = parseInt(limit, 10);

    const resultats = await Resultat.find({ type: "ANNEE" })
      .populate("etudiant", "nom prenom email")
      .sort({ moyenne: -1 });

    const classement = [];
    
    // Créer un map pour récupérer la filière de chaque étudiant
    const inscriptionsMap = new Map();
    const inscriptions = await Inscription.find({ statut: "active" })
      .populate({
        path: "groupe",
        populate: {
          path: "niveau",
          populate: { path: "filiere" }
        }
      });
    
    for (const ins of inscriptions) {
      const etudiantId = ins.etudiant.toString();
      const filiere = ins.groupe?.niveau?.filiere?.nom || "Informatique";
      const niveau = ins.groupe?.niveau?.nom || "CP1";
      inscriptionsMap.set(etudiantId, { filiere, niveau });
    }

    for (let i = 0; i < resultats.length; i++) {
      const resultat = resultats[i];
      const etudiant = resultat.etudiant;
      if (!etudiant) continue;
      
      const etudiantId = etudiant._id.toString();
      const { filiere, niveau } = inscriptionsMap.get(etudiantId) || { filiere: "Informatique", niveau: "CP1" };
      
      let mention = "";
      if (resultat.moyenne >= 18) mention = "Excellent";
      else if (resultat.moyenne >= 16) mention = "Très Bien";
      else if (resultat.moyenne >= 14) mention = "Bien";
      else if (resultat.moyenne >= 12) mention = "Assez Bien";
      else if (resultat.moyenne >= 10) mention = "Passable";
      
      classement.push({
        rang: i + 1,
        etudiant: {
          _id: etudiant._id,
          nom: etudiant.nom,
          prenom: etudiant.prenom,
          email: etudiant.email,
          nomComplet: `${etudiant.prenom} ${etudiant.nom}`,
        },
        niveau: niveau,
        filiere: filiere,
        moyenne: resultat.moyenne,
        valide: resultat.valide,
        mention: mention || resultat.mention,
      });
    }

    res.json({
      success: true,
      total: classement.length,
      classement: classement.slice(0, parsedLimit),
    });
  } catch (error) {
    console.error("Erreur classementGeneral:", error);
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
    console.error("Erreur statsReussiteParUE:", error);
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
    console.error("Erreur statsMensuelles:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};