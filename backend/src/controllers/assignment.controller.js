const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");
const ECUE = require("../models/ECUE");
const Inscription = require("../models/Inscription");
const path = require("path");
const fs = require("fs");

// ========== CRÉER UN DEVOIR (Enseignant/Admin) ==========
exports.creerAssignment = async (req, res) => {
  try {
    const { titre, description, ecue, dateLimite, coefficient, type, estObligatoire } = req.body;

    const ecueExists = await ECUE.findById(ecue);
    if (!ecueExists) {
      return res.status(404).json({ success: false, message: "ECUE non trouvé" });
    }

    const assignment = await Assignment.create({
      titre,
      description: description || "",
      ecue,
      enseignant: req.user._id,
      dateLimite,
      coefficient: coefficient || 1,
      type: type || "devoir",
      estObligatoire: estObligatoire !== false,
      fichierConsigne: req.file ? `/uploads/assignments/${req.file.filename}` : null,
    });

    await assignment.populate("ecue", "codeECUE nom");
    await assignment.populate("enseignant", "nom prenom");

    // 🔔 Envoyer notification aux étudiants
    const { notifierNouveauDevoir } = require("../services/notification.service");
    const io = req.app?.get("io");
    if (io) {
      notifierNouveauDevoir(io, assignment).catch(err => 
        console.error("Erreur notification devoir:", err)
      );
    }

    res.status(201).json({
      success: true,
      message: "Devoir créé avec succès",
      assignment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== MES DEVOIRS (Étudiant connecté) ==========
exports.mesAssignments = async (req, res) => {
  try {
    // Récupérer l'inscription active de l'étudiant
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      statut: "active",
    }).populate({
      path: "groupe",
      populate: {
        path: "niveau",
        populate: { path: "filiere" },
      },
    });

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Aucune inscription active trouvée",
      });
    }

    // Récupérer le niveau de l'étudiant
    const niveauId = inscription.groupe.niveau._id;
    
    // Récupérer toutes les UE du niveau
    const UE = require("../models/UE");
    const ues = await UE.find({ niveau: niveauId, actif: true });
    const ueIds = ues.map(u => u._id);
    
    // Récupérer tous les ECUE de ces UE
    const ecues = await ECUE.find({ ue: { $in: ueIds }, actif: true });
    const ecueIds = ecues.map(e => e._id);

    // Récupérer tous les devoirs de ces ECUE
    const assignments = await Assignment.find({
      ecue: { $in: ecueIds },
      actif: true,
      dateLimite: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Derniers 7 jours + futurs
    })
      .populate("ecue", "codeECUE nom")
      .populate("enseignant", "nom prenom")
      .sort({ dateLimite: 1 });

    // Récupérer les rendus de l'étudiant
    const submissions = await Submission.find({
      etudiant: req.user._id,
      assignment: { $in: assignments.map(a => a._id) },
    });

    // Fusionner les données
    const assignmentsAvecStatut = assignments.map(assignment => {
      const submission = submissions.find(s => s.assignment.toString() === assignment._id.toString());
      const estEnRetard = new Date(assignment.dateLimite) < new Date() && !submission;
      
      return {
        ...assignment.toObject(),
        statut: submission ? submission.statut : (estEnRetard ? "late" : "pending"),
        submissionId: submission?._id,
        note: submission?.note,
        fichierRendu: submission?.fichierRendu,
        dateRendu: submission?.dateRendu,
      };
    });

    res.json({
      success: true,
      count: assignmentsAvecStatut.length,
      assignments: assignmentsAvecStatut,
    });
  } catch (error) {
    console.error("Erreur mesAssignments:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== RENDRE UN DEVOIR ==========
// ========== RENDRE UN DEVOIR (CORRIGÉ) ==========
exports.soumettreAssignment = async (req, res) => {
  try {
    // ✅ CORRECTION: Prendre l'ID depuis req.params, pas req.body
    const assignmentId = req.params.id;
    const { commentaire } = req.body;
    
    console.log("📝 Tentative soumission devoir ID:", assignmentId);
    
    // Vérifier que l'ID est valide
    const mongoose = require("mongoose");
    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(400).json({ 
        success: false, 
        message: "ID de devoir invalide" 
      });
    }
    
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: "Devoir non trouvé" });
    }

    // Vérifier si déjà rendu
    const existingSubmission = await Submission.findOne({
      assignment: assignmentId,
      etudiant: req.user._id,
    });

    if (existingSubmission) {
      return res.status(400).json({
        success: false,
        message: "Vous avez déjà rendu ce devoir",
      });
    }

    // Vérifier le fichier
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Veuillez joindre un fichier",
      });
    }

    const estEnRetard = new Date(assignment.dateLimite) < new Date();
    
    const submission = await Submission.create({
      assignment: assignmentId,
      etudiant: req.user._id,
      fichierRendu: `/uploads/submissions/${req.file.filename}`,
      commentaire: commentaire || "",
      statut: estEnRetard ? "late" : "submitted",
    });

    res.status(201).json({
      success: true,
      message: estEnRetard ? "Devoir rendu en retard" : "Devoir rendu avec succès",
      submission,
    });
  } catch (error) {
    console.error("Erreur soumission:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// ========== MES DEVOIRS (ENSEIGNANT) ==========
exports.mesDevoirsEnseignant = async (req, res) => {
  try {
    const assignments = await Assignment.find({ enseignant: req.user._id, actif: true })
      .populate("ecue", "codeECUE nom")
      .sort({ dateLimite: -1 });
    
    // Compter les soumissions pour chaque devoir
    const assignmentsAvecSoumissions = await Promise.all(assignments.map(async (a) => {
      const nbSoumissions = await Submission.countDocuments({ assignment: a._id });
      return {
        ...a.toObject(),
        nbSoumissions
      };
    }));
    
    res.json({ success: true, assignments: assignmentsAvecSoumissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== RÉCUPÉRER LES SOUMISSIONS D'UN DEVOIR ==========
exports.getSoumissions = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: "Devoir non trouvé" });
    }
    
    // Vérifier que l'enseignant est bien le propriétaire
    if (assignment.enseignant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Non autorisé" });
    }
    
    const soumissions = await Submission.find({ assignment: req.params.id })
      .populate("etudiant", "nom prenom email")
      .sort({ dateRendu: -1 });
    
    res.json({ success: true, soumissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== NOTER UNE SOUMISSION ==========
exports.noterSoumission = async (req, res) => {
  try {
    const { note, commentaireEnseignant } = req.body;
    
    const submission = await Submission.findById(req.params.id).populate("assignment");
    if (!submission) {
      return res.status(404).json({ success: false, message: "Soumission non trouvée" });
    }
    
    // Vérifier que l'enseignant est le propriétaire du devoir
    if (submission.assignment.enseignant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Non autorisé" });
    }
    
    submission.note = parseFloat(note);
    submission.commentaireEnseignant = commentaireEnseignant || "";
    submission.statut = "graded";
    await submission.save();
    
    res.json({ success: true, message: "Note attribuée avec succès", submission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// ========== DÉTAIL D'UN DEVOIR ==========
exports.detailAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate("ecue", "codeECUE nom")
      .populate("enseignant", "nom prenom email");

    if (!assignment) {
      return res.status(404).json({ success: false, message: "Devoir non trouvé" });
    }

    const submission = await Submission.findOne({
      assignment: req.params.id,
      etudiant: req.user._id,
    });

    res.json({
      success: true,
      assignment,
      submission,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};