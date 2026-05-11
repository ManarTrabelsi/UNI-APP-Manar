const Certificate = require("../models/Certificate");
const User = require("../models/User");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");
const { genererPDFParType } = require("../services/certificateTemplates.service");

// ========== CRÉER UNE DEMANDE DE CERTIFICAT ==========
exports.creerDemande = async (req, res) => {
  try {
    const { type, filiere, niveau, raison, anneeUniversitaire } = req.body;
    
    // Validation des champs requis
    if (!type || !filiere || !niveau || !raison) {
      return res.status(400).json({
        success: false,
        message: "Tous les champs sont requis (type, filière, niveau, raison)"
      });
    }

    // Vérifier si l'étudiant a déjà une demande en cours pour ce type
    const demandeExistante = await Certificate.findOne({
      etudiant: req.user._id,
      type,
      statut: { $in: ["en_attente", "en_cours"] }
    });

    if (demandeExistante) {
      return res.status(400).json({
        success: false,
        message: "Vous avez déjà une demande en cours pour ce type de certificat"
      });
    }

    // Créer la demande
    const certificate = await Certificate.create({
      etudiant: req.user._id,
      type,
      filiere,
      niveau,
      raison,
      anneeUniversitaire: anneeUniversitaire || "2024-2025",
      statut: "en_attente"
    });

    // Ajouter à l'historique
    await certificate.ajouterHistorique("creation", req.user._id, "Demande créée par l'étudiant");

    // Populer les données pour la réponse
    await certificate.populate("etudiant", "nom prenom email");

    res.status(201).json({
      success: true,
      message: "Demande de certificat créée avec succès",
      certificate
    });

  } catch (error) {
    console.error("Erreur création demande certificat:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ========== MES CERTIFICATS (ÉTUDIANT) ==========
exports.mesCertificats = async (req, res) => {
  try {
    const { page = 1, limit = 10, statut, type } = req.query;
    
    const filtre = { etudiant: req.user._id };
    if (statut) filtre.statut = statut;
    if (type) filtre.type = type;

    const certificates = await Certificate.find(filtre)
      .populate("generePar", "nom prenom")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Certificate.countDocuments(filtre);

    res.json({
      success: true,
      certificates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Erreur récupération certificats:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ========== TOUS LES CERTIFICATS (ADMIN/SCOLARITÉ) ==========
exports.tousLesCertificats = async (req, res) => {
  try {
    const { page = 1, limit = 20, statut, type, search } = req.query;
    
    const filtre = {};
    if (statut) filtre.statut = statut;
    if (type) filtre.type = type;

    // Recherche par nom d'étudiant
    let etudiantIds = [];
    if (search) {
      const etudiants = await User.find({
        role: "etudiant",
        $or: [
          { nom: { $regex: search, $options: "i" } },
          { prenom: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } }
        ]
      }).select("_id");
      etudiantIds = etudiants.map(e => e._id);
      if (etudiantIds.length > 0) {
        filtre.etudiant = { $in: etudiantIds };
      }
    }

    const certificates = await Certificate.find(filtre)
      .populate("etudiant", "nom prenom email")
      .populate("generePar", "nom prenom")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Certificate.countDocuments(filtre);

    res.json({
      success: true,
      certificates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Erreur récupération tous certificats:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ========== DÉTAILS D'UN CERTIFICAT ==========
exports.obtenirCertificat = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate("etudiant", "nom prenom email telephone cin")
      .populate("generePar", "nom prenom")
      .populate("historique.utilisateur", "nom prenom");

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificat non trouvé"
      });
    }

    // Vérifier les droits d'accès
    if (req.user.role === "etudiant" && certificate.etudiant._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Accès refusé : ce certificat ne vous appartient pas"
      });
    }

    res.json({
      success: true,
      certificate
    });

  } catch (error) {
    console.error("Erreur récupération certificat:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ========== GÉNÉRER LE CERTIFICAT PDF ==========
exports.genererCertificat = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate("etudiant", "nom prenom email cin dateNaissance");

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificat non trouvé"
      });
    }

    // Vérifier si déjà généré
    if (certificate.statut === "genere" || certificate.fichierPDF) {
      return res.status(400).json({
        success: false,
        message: "Ce certificat a déjà été généré"
      });
    }

    // Créer le répertoire s'il n'existe pas
    const uploadsDir = path.join(__dirname, "../../uploads/certificates");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Générer le nom du fichier
    const fileName = `certificate_${certificate.numeroSerie}_${Date.now()}.pdf`;
    const filePath = path.join(uploadsDir, fileName);

    // Générer le QR Code pour vérification
    const qrData = {
      numero: certificate.numeroSerie,
      etudiant: certificate.etudiant.nom + " " + certificate.etudiant.prenom,
      type: certificate.type,
      date: new Date().toISOString()
    };
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData));

    // Créer le PDF avec le bon template selon le type
    await genererPDFParType(certificate, filePath, qrCodeDataURL);

    // Mettre à jour le certificat
    certificate.fichierPDF = `/uploads/certificates/${fileName}`;
    certificate.qrCode = qrCodeDataURL;
    certificate.statut = "genere";
    certificate.dateGeneration = new Date();
    certificate.generePar = req.user._id;
    
    // Définir la date d'expiration (1 an par défaut)
    const dateExpiration = new Date();
    dateExpiration.setFullYear(dateExpiration.getFullYear() + 1);
    certificate.dateExpiration = dateExpiration;

    await certificate.save();
    await certificate.ajouterHistorique("generation", req.user._id, "Certificat généré par l'agent");

    res.json({
      success: true,
      message: "Certificat généré avec succès",
      certificate: {
        ...certificate.toObject(),
        urlTelechargement: certificate.getUrlTelechargement()
      }
    });

  } catch (error) {
    console.error("Erreur génération certificat:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ========== TÉLÉCHARGER LE CERTIFICAT ==========
exports.telechargerCertificat = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate("etudiant", "nom prenom");

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificat non trouvé"
      });
    }

    // Vérifier les droits d'accès
    if (req.user.role === "etudiant" && certificate.etudiant._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Accès refusé"
      });
    }

    if (!certificate.fichierPDF) {
      return res.status(400).json({
        success: false,
        message: "Certificat non encore généré"
      });
    }

    const filePath = path.join(__dirname, "../..", certificate.fichierPDF);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Fichier PDF non trouvé"
      });
    }

    // Marquer comme téléchargé
    await certificate.marquerTelecharge(req.user._id);

    // Envoyer le fichier
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="certificat_${certificate.numeroSerie}.pdf"`);
    
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

  } catch (error) {
    console.error("Erreur téléchargement certificat:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ========== CHANGER LE STATUT ==========
exports.changerStatut = async (req, res) => {
  try {
    const { statut, commentaire } = req.body;
    
    const certificate = await Certificate.findById(req.params.id);
    
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificat non trouvé"
      });
    }

    const ancienStatut = certificate.statut;
    certificate.statut = statut;
    
    if (commentaire) {
      certificate.commentaireAgent = commentaire;
    }

    await certificate.save();
    await certificate.ajouterHistorique(
      "modification", 
      req.user._id, 
      `Statut changé de "${ancienStatut}" à "${statut}"`
    );

    res.json({
      success: true,
      message: "Statut mis à jour avec succès",
      certificate
    });

  } catch (error) {
    console.error("Erreur changement statut:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ========== STATISTIQUES ==========
exports.statistiques = async (req, res) => {
  try {
    const { annee, mois } = req.query;
    
    let filtre = {};
    if (annee) {
      const debut = new Date(annee, mois ? mois - 1 : 0, 1);
      const fin = mois ? 
        new Date(annee, mois, 0) : 
        new Date(parseInt(annee) + 1, 0, 0);
      
      filtre.createdAt = { $gte: debut, $lte: fin };
    }

    const stats = await Certificate.getStatistiques(filtre);
    
    // Statistiques par type
    const statsParType = await Certificate.aggregate([
      { $match: filtre },
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);

    // Évolution mensuelle
    const evolutionMensuelle = await Certificate.aggregate([
      { $match: filtre },
      {
        $group: {
          _id: {
            annee: { $year: "$createdAt" },
            mois: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.annee": 1, "_id.mois": 1 } }
    ]);

    res.json({
      success: true,
      statistiques: {
        global: stats,
        parType: statsParType.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        evolutionMensuelle
      }
    });

  } catch (error) {
    console.error("Erreur statistiques:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  creerDemande: exports.creerDemande,
  mesCertificats: exports.mesCertificats,
  tousLesCertificats: exports.tousLesCertificats,
  obtenirCertificat: exports.obtenirCertificat,
  genererCertificat: exports.genererCertificat,
  telechargerCertificat: exports.telechargerCertificat,
  changerStatut: exports.changerStatut,
  statistiques: exports.statistiques
};