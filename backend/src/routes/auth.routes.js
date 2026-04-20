const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { proteger } = require("../middleware/auth.middleware");

// ========== CONNEXION ==========
router.post("/connexion", async (req, res) => {
  try {
    const { email, motDePasse } = req.body;
    
    if (!email || !motDePasse) {
      return res.status(400).json({ 
        success: false, 
        message: "Email et mot de passe requis" 
      });
    }
    
    const user = await User.findOne({ email }).select("+motDePasse");
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: "Email ou mot de passe incorrect" 
      });
    }
    
    const isMatch = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: "Email ou mot de passe incorrect" 
      });
    }
    
    const token = jwt.sign(
      { id: user._id }, 
      process.env.JWT_SECRET, 
      { expiresIn: "7d" }
    );
    
    res.json({
      success: true,
      message: "Connexion réussie",
      token,
      user: {
        id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Erreur connexion:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== OBTENIR MON PROFIL ==========
router.get("/moi", proteger, async (req, res) => {
  try {
    res.json({ success: true, user: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
// ========== INSCRIPTION ==========
router.post("/inscription", async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, role, telephone, cin } = req.body;
    
    if (!nom || !prenom || !email || !motDePasse) {
      return res.status(400).json({ 
        success: false, 
        message: "Tous les champs obligatoires sont requis" 
      });
    }
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: "Un compte avec cet email existe déjà" 
      });
    }
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(motDePasse, 12);
    
    // Créer l'utilisateur
    const user = await User.create({
      nom,
      prenom,
      email,
      motDePasse: hashedPassword,
      role: role || "etudiant",
      actif: true,
      telephone: telephone || null,
      cin: cin || null
    });
    
    res.status(201).json({
      success: true,
      message: "Utilisateur créé avec succès",
      user: {
        id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Erreur inscription:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});
// ========== ROUTE DE TEST ==========
router.get("/test", (req, res) => {
  res.json({ success: true, message: "Route auth fonctionne !" });
});

module.exports = router;