const User = require("../models/User");


exports.tousLesUsers = async (req, res) => {
  try {
    const { role, actif, page = 1, limit = 10, search } = req.query;

    const filtre = {};
    if (role)             filtre.role  = role;
    if (actif !== undefined) filtre.actif = actif === "true";
    if (search) {
      filtre.$or = [
        { nom:    { $regex: search, $options: "i" } },
        { prenom: { $regex: search, $options: "i" } },
        { email:  { $regex: search, $options: "i" } },
      ];
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(filtre);

    const users = await User.find(filtre)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success:    true,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.unUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur introuvable" });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.toggleActif = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur introuvable" });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Impossible de modifier son propre statut" });
    }

    user.actif = !user.actif;
    await user.save();

    res.json({
      success: true,
      message: `Compte ${user.actif ? "active" : "desactive"}`,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.changerRole = async (req, res) => {
  try {
    const { role } = req.body;
    const rolesValides = ["etudiant", "enseignant", "agent_scolarite", "admin"];

    if (!rolesValides.includes(role)) {
      return res.status(400).json({ success: false, message: "Role invalide" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur introuvable" });
    }

    res.json({ success: true, message: "Role mis a jour", user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.supprimerUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Impossible de supprimer son propre compte" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur introuvable" });
    }

    res.json({ success: true, message: "Utilisateur supprime avec succes" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};