const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ========== POST créer un utilisateur ==========
router.post("/", proteger, autoriser("admin"), async (req, res) => {
  try {
    console.log('📝 Création utilisateur - Données reçues:', req.body);
    
    const { nom, prenom, email, motDePasse, role, telephone, adresse } = req.body;
    
    // Validation
    if (!nom || !prenom || !email || !motDePasse || !role) {
      console.log('❌ Validation échouée - Champs manquants');
      return res.status(400).json({ 
        success: false, 
        message: "Tous les champs obligatoires doivent être remplis" 
      });
    }
    
    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.log('❌ Email déjà utilisé:', email);
      return res.status(400).json({ 
        success: false, 
        message: "Cet email est déjà utilisé" 
      });
    }
    
    // Créer l'utilisateur (le middleware pre('save') va hasher le mot de passe automatiquement)
    console.log('💾 Création de l\'utilisateur en base...');
    
    // Préparer les données utilisateur (ne pas inclure les champs vides)
    const userData = {
      nom,
      prenom,
      email: email.toLowerCase(),
      motDePasse, // Ne pas hasher ici, le middleware le fera
      role,
      actif: true,
      dateInscription: new Date()
    };
    
    // Ajouter les champs optionnels seulement s'ils sont fournis
    if (telephone) userData.telephone = telephone;
    if (adresse) userData.adresse = adresse;
    
    const user = await User.create(userData);
    
    console.log('✅ Utilisateur créé avec succès:', {
      id: user._id,
      email: user.email,
      role: user.role
    });
    
    // Vérifier que l'utilisateur existe bien en base
    const verification = await User.findById(user._id);
    console.log('🔍 Vérification en base:', verification ? 'OK ✅' : 'ÉCHEC ❌');
    
    // Retourner l'utilisateur créé (sans le mot de passe)
    const userResponse = user.toObject();
    delete userResponse.motDePasse;
    
    res.status(201).json({ 
      success: true, 
      message: "Utilisateur créé avec succès",
      user: userResponse
    });
  } catch (error) {
    console.error('❌ Erreur POST /users:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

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
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }
    
    // Modifier le mot de passe et sauvegarder (le middleware pre('save') va le hasher)
    user.motDePasse = motDePasse;
    await user.save();
    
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