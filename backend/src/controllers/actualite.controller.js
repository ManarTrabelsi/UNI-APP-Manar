const { validationResult } = require("express-validator");
const Actualite = require("../models/Actualite");

// ========== PUBLIER UNE ACTUALITÉ ==========
exports.publierActualite = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { titre, contenu, categorie, dateExpiration, visible } = req.body;

    const actualite = await Actualite.create({
      titre,
      contenu,
      categorie: categorie || "general",
      dateExpiration: dateExpiration || null,
      visible: visible !== undefined ? visible : true,
      auteur: req.user._id,
    });

    await actualite.populate("auteur", "nom prenom role");

    res.status(201).json({
      success: true,
      message: "Actualité publiée avec succès",
      actualite,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== LISTER LES ACTUALITÉS ==========
exports.listerActualites = async (req, res) => {
  try {
    const { categorie, page = 1, limit = 10 } = req.query;

    const filtre = {};
    
    // Pour les étudiants et enseignants, ne voir que les actualités visibles et non expirées
    if (["etudiant", "enseignant"].includes(req.user?.role)) {
      filtre.visible = true;
      filtre.$or = [
        { dateExpiration: null },
        { dateExpiration: { $gte: new Date() } },
      ];
    }
    
    if (categorie) filtre.categorie = categorie;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Actualite.countDocuments(filtre);

    const actualites = await Actualite.find(filtre)
      .populate("auteur", "nom prenom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      actualites,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR UNE ACTUALITÉ ==========
exports.uneActualite = async (req, res) => {
  try {
    const actualite = await Actualite.findById(req.params.id)
      .populate("auteur", "nom prenom role");

    if (!actualite) {
      return res.status(404).json({
        success: false,
        message: "Actualité introuvable",
      });
    }

    // Vérifier la visibilité pour les non-admins
    if (["etudiant", "enseignant"].includes(req.user?.role)) {
      if (!actualite.visible) {
        return res.status(403).json({
          success: false,
          message: "Cette actualité n'est pas accessible",
        });
      }
      if (actualite.dateExpiration && actualite.dateExpiration < new Date()) {
        return res.status(403).json({
          success: false,
          message: "Cette actualité a expiré",
        });
      }
    }

    res.json({ success: true, actualite });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({
        success: false,
        message: "ID d'actualité invalide",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== MODIFIER UNE ACTUALITÉ ==========
exports.modifierActualite = async (req, res) => {
  const erreurs = validationResult(req);
  if (!erreurs.isEmpty()) {
    return res.status(400).json({
      success: false,
      erreurs: erreurs.array(),
    });
  }

  try {
    const { titre, contenu, categorie, dateExpiration, visible } = req.body;

    const actualite = await Actualite.findById(req.params.id);
    if (!actualite) {
      return res.status(404).json({
        success: false,
        message: "Actualité introuvable",
      });
    }

    actualite.titre = titre || actualite.titre;
    actualite.contenu = contenu || actualite.contenu;
    actualite.categorie = categorie || actualite.categorie;
    actualite.dateExpiration = dateExpiration !== undefined ? dateExpiration : actualite.dateExpiration;
    actualite.visible = visible !== undefined ? visible : actualite.visible;

    await actualite.save();
    await actualite.populate("auteur", "nom prenom");

    res.json({
      success: true,
      message: "Actualité modifiée avec succès",
      actualite,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== SUPPRIMER UNE ACTUALITÉ ==========
exports.supprimerActualite = async (req, res) => {
  try {
    const actualite = await Actualite.findById(req.params.id);
    if (!actualite) {
      return res.status(404).json({
        success: false,
        message: "Actualité introuvable",
      });
    }

    await actualite.deleteOne();

    res.json({
      success: true,
      message: "Actualité supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== ACTUALITÉS RÉCENTES ==========
exports.actualitesRecentes = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const actualites = await Actualite.find({
      visible: true,
      $or: [
        { dateExpiration: null },
        { dateExpiration: { $gte: new Date() } },
      ],
    })
      .populate("auteur", "nom prenom")
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: actualites.length,
      actualites,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};