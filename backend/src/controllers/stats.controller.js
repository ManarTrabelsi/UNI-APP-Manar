const Demande = require("../models/Demande");
const User    = require("../models/User");


exports.resumeGlobal = async (req, res) => {
  try {
    const [
      totalDemandes,
      enAttente,
      enCours,
      traitees,
      refusees,
      totalUsers,
      totalEtudiants,
      totalEnseignants,
      totalAgents,
    ] = await Promise.all([
      Demande.countDocuments(),
      Demande.countDocuments({ statut: "en_attente" }),
      Demande.countDocuments({ statut: "en_cours" }),
      Demande.countDocuments({ statut: "traitee" }),
      Demande.countDocuments({ statut: "refusee" }),
      User.countDocuments(),
      User.countDocuments({ role: "etudiant" }),
      User.countDocuments({ role: "enseignant" }),
      User.countDocuments({ role: "agent_scolarite" }),
    ]);

    const tauxTraitement = totalDemandes > 0
      ? Math.round(((traitees + refusees) / totalDemandes) * 100)
      : 0;

    res.json({
      success: true,
      kpis: {
        totalDemandes,
        enAttente,
        enCours,
        traitees,
        refusees,
        tauxTraitement,
        totalUsers,
        totalEtudiants,
        totalEnseignants,
        totalAgents,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.statsDemandesParStatut = async (req, res) => {
  try {
    const stats = await Demande.aggregate([
      { $group: { _id: "$statut", count: { $sum: 1 } } },
      { $project: { _id: 0, statut: "$_id", count: 1 } },
    ]);

    const total = stats.reduce((acc, s) => acc + s.count, 0);

    res.json({ success: true, total, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.statsDemandesParType = async (req, res) => {
  try {
    const stats = await Demande.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
      { $project: { _id: 0, type: "$_id", count: 1 } },
      { $sort: { count: -1 } },
    ]);

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.statsUtilisateurs = async (req, res) => {
  try {
    const parRole = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
      { $project: { _id: 0, role: "$_id", count: 1 } },
    ]);

    const total  = await User.countDocuments();
    const actifs = await User.countDocuments({ actif: true });

    res.json({ success: true, total, actifs, parRole });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.demandesParMois = async (req, res) => {
  try {
    const stats = await Demande.aggregate([
      {
        $group: {
          _id:   { annee: { $year: "$createdAt" }, mois: { $month: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.annee": 1, "_id.mois": 1 } },
      {
        $project: {
          _id:   0,
          annee: "$_id.annee",
          mois:  "$_id.mois",
          label: {
            $concat: [
              { $toString: "$_id.annee" }, "-",
              {
                $cond: [
                  { $lt: ["$_id.mois", 10] },
                  { $concat: ["0", { $toString: "$_id.mois" }] },
                  { $toString: "$_id.mois" },
                ],
              },
            ],
          },
          count: 1,
        },
      },
    ]);

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.tempsTraitementMoyen = async (req, res) => {
  try {
    const result = await Demande.aggregate([
      {
        $match: {
          statut:         { $in: ["traitee", "refusee"] },
          dateTraitement: { $ne: null },
        },
      },
      {
        $project: {
          dureeHeures: {
            $divide: [
              { $subtract: ["$dateTraitement", "$createdAt"] },
              1000 * 60 * 60, 
            ],
          },
        },
      },
      {
        $group: {
          _id:  null,
          moyenneHeures: { $avg: "$dureeHeures" },
          minHeures:     { $min: "$dureeHeures" },
          maxHeures:     { $max: "$dureeHeures" },
          total:         { $sum: 1 },
        },
      },
      {
        $project: {
          _id:          0,
          moyenneHeures: { $round: ["$moyenneHeures", 1] },
          moyenneJours:  { $round: [{ $divide: ["$moyenneHeures", 24] }, 1] },
          minHeures:     { $round: ["$minHeures", 1] },
          maxHeures:     { $round: ["$maxHeures", 1] },
          total:         1,
        },
      },
    ]);

    const data = result[0] || {
      moyenneHeures: 0,
      moyenneJours:  0,
      minHeures:     0,
      maxHeures:     0,
      total:         0,
    };

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};