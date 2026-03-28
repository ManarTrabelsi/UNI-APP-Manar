const Demande = require("../models/Demande");
const User    = require("../models/User");


exports.statsDemandesParStatut = async (req, res) => {
  try {
    const stats = await Demande.aggregate([
      {
        $group: {
          _id:   "$statut",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id:    0,
          statut: "$_id",
          count:  1,
        },
      },
    ]);

    const total = stats.reduce((acc, s) => acc + s.count, 0);

    res.json({ success: true, total, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.statsUtilisateurs = async (req, res) => {
  try {
    const parRole = await User.aggregate([
      {
        $group: {
          _id:   "$role",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id:   0,
          role:  "$_id",
          count: 1,
        },
      },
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
          _id: {
            annee: { $year:  "$createdAt" },
            mois:  { $month: "$createdAt" },
          },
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
              { $toString: "$_id.annee" },
              "-",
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


exports.resumeGlobal = async (req, res) => {
  try {
    const [
      totalDemandes,
      demandesEnAttente,
      demandesTraitees,
      demandesRefusees,
      totalUsers,
      totalEtudiants,
    ] = await Promise.all([
      Demande.countDocuments(),
      Demande.countDocuments({ statut: "en_attente" }),
      Demande.countDocuments({ statut: "traitee" }),
      Demande.countDocuments({ statut: "refusee" }),
      User.countDocuments(),
      User.countDocuments({ role: "etudiant" }),
    ]);

    res.json({
      success: true,
      kpis: {
        totalDemandes,
        demandesEnAttente,
        demandesTraitees,
        demandesRefusees,
        totalUsers,
        totalEtudiants,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};