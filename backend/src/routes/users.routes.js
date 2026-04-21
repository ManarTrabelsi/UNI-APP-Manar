const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ========== GET tous les utilisateurs ==========
router.get("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { role, actif, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    
    if (role) filter.role = role;
    if (actif !== undefined) filter.actif = actif === "true";
    
    if (search) {
      filter.$or = [
        { nom: { $regex: search, $options: "i" } },
        { prenom: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(filter);
    
    const users = await User.find(filter)
      .select("-motDePasse")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      users,
    });
  } catch (error) {
    console.error("Erreur GET /users:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET un utilisateur par ID ==========
router.get("/:id", proteger, autoriser("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-motDePasse");
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }
    res.json({ success: true, user });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }
    console.error("Erreur GET /users/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PATCH modifier un utilisateur ==========
router.patch("/:id", proteger, autoriser("admin"), async (req, res) => {
  try {
    const { nom, prenom, email, role, actif, telephone, adresse } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }
    
    // Vérifier l'email unique
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ success: false, message: "Cet email est déjà utilisé" });
      }
    }
    
    user.nom = nom || user.nom;
    user.prenom = prenom || user.prenom;
    user.email = email || user.email;
    user.role = role || user.role;
    user.actif = actif !== undefined ? actif : user.actif;
    user.telephone = telephone !== undefined ? telephone : user.telephone;
    user.adresse = adresse !== undefined ? adresse : user.adresse;
    
    await user.save();
    
    res.json({ success: true, message: "Utilisateur modifié", user: user.toObject() });
  } catch (error) {
    console.error("Erreur PATCH /users/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PATCH changer mot de passe ==========
router.patch("/:id/password", proteger, autoriser("admin"), async (req, res) => {
  try {
    const { motDePasse } = req.body;
    
    if (!motDePasse || motDePasse.length < 6) {
      return res.status(400).json({ success: false, message: "Mot de passe minimum 6 caractères" });
    }
    
    const hashedPassword = await bcrypt.hash(motDePasse, 12);
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { motDePasse: hashedPassword },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }
    
    res.json({ success: true, message: "Mot de passe modifié" });
  } catch (error) {
    console.error("Erreur PATCH /users/:id/password:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PATCH activer/désactiver utilisateur ==========
router.patch("/:id/actif", proteger, autoriser("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }
    
    user.actif = !user.actif;
    await user.save();
    
    res.json({ 
      success: true, 
      message: `Compte ${user.actif ? 'activé' : 'désactivé'}`,
      actif: user.actif
    });
  } catch (error) {
    console.error("Erreur PATCH /users/:id/actif:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== DELETE supprimer un utilisateur ==========
router.delete("/:id", proteger, autoriser("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }
    
    // Empêcher la suppression de son propre compte
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Vous ne pouvez pas supprimer votre propre compte" });
    }
    
    await user.deleteOne();
    
    res.json({ success: true, message: "Utilisateur supprimé avec succès" });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID invalide" });
    }
    console.error("Erreur DELETE /users/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;