const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const Inscription = require("../models/Inscription");
const User = require("../models/User");
const Groupe = require("../models/Groupe");
const Resultat = require("../models/Resultat");

// ========== MES INSCRIPTIONS (étudiant) ==========
router.get("/mes-inscriptions", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    const inscriptions = await Inscription.find({ etudiant: req.user._id })
      .populate({
        path: "groupe",
        populate: { path: "niveau", populate: { path: "filiere" } }
      })
      .sort({ anneeUniversitaire: -1 });
    
    res.json({ success: true, count: inscriptions.length, inscriptions });
  } catch (error) {
    console.error("Erreur GET /mes-inscriptions:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== LISTER TOUTES LES INSCRIPTIONS ==========
router.get("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { groupe, anneeUniversitaire, statut, etudiant, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (groupe) filter.groupe = groupe;
    if (anneeUniversitaire) filter.anneeUniversitaire = anneeUniversitaire;
    if (statut) filter.statut = statut;
    if (etudiant) filter.etudiant = etudiant;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Inscription.countDocuments(filter);

    const inscriptions = await Inscription.find(filter)
      .populate("etudiant", "nom prenom email cin")
      .populate({
        path: "groupe",
        populate: { path: "niveau", populate: { path: "filiere" } }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    res.json({ 
      success: true, 
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      count: inscriptions.length, 
      inscriptions 
    });
  } catch (error) {
    console.error("Erreur GET /inscriptions:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== OBTENIR UNE INSCRIPTION PAR ID ==========
router.get("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const inscription = await Inscription.findById(req.params.id)
      .populate("etudiant", "nom prenom email cin telephone")
      .populate({
        path: "groupe",
        populate: { path: "niveau", populate: { path: "filiere" } }
      })
      .populate({
        path: "resultats",
        options: { sort: { semestre: 1 } }
      });

    if (!inscription) {
      return res.status(404).json({ success: false, message: "Inscription non trouvée" });
    }

    res.json({ success: true, inscription });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID d'inscription invalide" });
    }
    console.error("Erreur GET /inscriptions/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== INSCRIRE UN ÉTUDIANT ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    let { etudiant, groupe, anneeUniversitaire } = req.body;
    
    // Vérifier que l'étudiant existe
    const etudiantExists = await User.findById(etudiant);
    if (!etudiantExists || etudiantExists.role !== "etudiant") {
      return res.status(404).json({ success: false, message: "Étudiant non trouvé" });
    }
    
    // 🔧 SI AUCUN GROUPE N'EST FOURNI, PRENDRE LE PREMIER GROUPE DISPONIBLE
    if (!groupe) {
      const premierGroupe = await Groupe.findOne({ actif: true }).sort({ nom: 1 });
      if (!premierGroupe) {
        return res.status(400).json({ success: false, message: "Aucun groupe disponible" });
      }
      groupe = premierGroupe._id;
    }
    
    const groupeExists = await Groupe.findById(groupe);
    if (!groupeExists) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }
    
    // Vérifier la capacité
    if (groupeExists.effectifActuel >= groupeExists.capaciteMax) {
      return res.status(400).json({ 
        success: false, 
        message: `Groupe complet (capacité max: ${groupeExists.capaciteMax})` 
      });
    }
    
    // Vérifier si déjà inscrit cette année
    const annee = anneeUniversitaire || groupeExists.anneeUniversitaire;
    const existing = await Inscription.findOne({ etudiant, anneeUniversitaire: annee });
    
    if (existing) {
      return res.status(400).json({ 
        success: false, 
        message: `Déjà inscrit pour l'année ${annee}` 
      });
    }
    
    // Créer l'inscription
    const inscription = await Inscription.create({
      etudiant,
      groupe,
      anneeUniversitaire: annee,
      dateInscription: new Date(),
      statut: "active"
    });
    
    // Augmenter l'effectif
    groupeExists.effectifActuel += 1;
    await groupeExists.save();
    
    await inscription.populate("etudiant", "nom prenom email");
    await inscription.populate({
      path: "groupe",
      populate: { path: "niveau", populate: { path: "filiere" } }
    });
    
    res.status(201).json({ 
      success: true, 
      message: "Étudiant inscrit avec succès", 
      inscription 
    });
  } catch (error) {
    console.error("Erreur POST /inscriptions:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});
// ========== MODIFIER STATUT INSCRIPTION ==========
router.patch("/:id/statut", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { statut } = req.body;
    const validStatuts = ["active", "suspendue", "terminee", "reinscrite"];
    
    if (!validStatuts.includes(statut)) {
      return res.status(400).json({ 
        success: false, 
        message: "Statut invalide" 
      });
    }
    
    const inscription = await Inscription.findById(req.params.id);
    if (!inscription) {
      return res.status(404).json({ success: false, message: "Inscription non trouvée" });
    }
    
    inscription.statut = statut;
    await inscription.save();
    
    res.json({ 
      success: true, 
      message: `Statut mis à jour : ${statut}`, 
      inscription 
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID d'inscription invalide" });
    }
    console.error("Erreur PATCH /inscriptions/:id/statut:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== RÉINSCRIRE POUR L'ANNÉE SUIVANTE ==========
router.post("/:id/reinscrire", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { nouveauGroupe, anneeUniversitaire } = req.body;
    
    const ancienneInscription = await Inscription.findById(req.params.id);
    if (!ancienneInscription) {
      return res.status(404).json({ success: false, message: "Inscription non trouvée" });
    }
    
    // Vérifier que l'étudiant a validé son année
    const resultatAnnuel = await Resultat.findOne({
      inscription: ancienneInscription._id,
      type: "ANNEE"
    });
    
    if (!resultatAnnuel || !resultatAnnuel.valide) {
      return res.status(400).json({ 
        success: false, 
        message: "L'étudiant n'a pas validé son année et ne peut pas être réinscrit" 
      });
    }
    
    // Vérifier le nouveau groupe
    const groupe = await Groupe.findById(nouveauGroupe);
    if (!groupe) {
      return res.status(404).json({ success: false, message: "Groupe cible introuvable" });
    }
    
    // Vérifier la capacité
    if (groupe.effectifActuel >= groupe.capaciteMax) {
      return res.status(400).json({ 
        success: false, 
        message: "Groupe cible complet" 
      });
    }
    
    // Créer la nouvelle inscription
    const nouvelleInscription = await Inscription.create({
      etudiant: ancienneInscription.etudiant,
      groupe: nouveauGroupe,
      anneeUniversitaire: anneeUniversitaire || groupe.anneeUniversitaire,
      statut: "reinscrite"
    });
    
    // Mettre à jour l'ancienne inscription
    ancienneInscription.statut = "terminee";
    await ancienneInscription.save();
    
    // Mettre à jour l'effectif du nouveau groupe
    groupe.effectifActuel += 1;
    await groupe.save();
    
    res.status(201).json({ 
      success: true, 
      message: "Réinscription effectuée avec succès", 
      inscription: nouvelleInscription 
    });
  } catch (error) {
    console.error("Erreur POST /inscriptions/:id/reinscrire:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== SUPPRIMER UNE INSCRIPTION ==========
router.delete("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const inscription = await Inscription.findById(req.params.id);
    if (!inscription) {
      return res.status(404).json({ success: false, message: "Inscription non trouvée" });
    }
    
    // Récupérer le groupe pour diminuer l'effectif
    const groupe = await Groupe.findById(inscription.groupe);
    if (groupe && inscription.statut === "active") {
      groupe.effectifActuel = Math.max(0, groupe.effectifActuel - 1);
      await groupe.save();
    }
    
    await inscription.deleteOne();
    
    res.json({ 
      success: true, 
      message: "Inscription supprimée avec succès" 
    });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID d'inscription invalide" });
    }
    console.error("Erreur DELETE /inscriptions/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;