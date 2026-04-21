const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const EmploiDuTemps = require("../models/EmploiDuTemps");
const Inscription = require("../models/Inscription");
const Groupe = require("../models/Groupe");
const ECUE = require("../models/ECUE");

// ========== MON EMPLOI DU TEMPS (étudiant connecté) ==========
router.get("/mon-edt", proteger, autoriser("etudiant"), async (req, res) => {
  try {
    const { anneeUniversitaire, semestre } = req.query;

    // Trouver l'inscription active
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      statut: "active",
    }).populate({
      path: "groupe",
      populate: { path: "niveau" },
    });

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Aucune inscription active trouvée",
      });
    }

    const filtre = {
      groupe: inscription.groupe._id,
      actif: true,
    };

    if (anneeUniversitaire) filtre.anneeUniversitaire = anneeUniversitaire;
    if (semestre) filtre.semestre = semestre;

    const edt = await EmploiDuTemps.findOne(filtre)
      .populate({
        path: "seances.ecue",
        select: "codeECUE nom regime",
        populate: { path: "ue", select: "codeUE nom semestre" },
      })
      .populate("seances.enseignant", "nom prenom");

    res.json({
      success: true,
      groupe: {
        id: inscription.groupe._id,
        nom: inscription.groupe.nom,
        niveau: inscription.groupe.niveau?.nom,
        anneeUniversitaire: inscription.groupe.anneeUniversitaire,
      },
      edt: edt || null,
    });
  } catch (error) {
    console.error("Erreur GET /mon-edt:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== EDT D'UN GROUPE (admin/enseignant) ==========
router.get("/groupe/:groupeId", proteger, async (req, res) => {
  try {
    const { semestre, anneeUniversitaire } = req.query;

    const filtre = { groupe: req.params.groupeId, actif: true };
    if (semestre) filtre.semestre = semestre;
    if (anneeUniversitaire) filtre.anneeUniversitaire = anneeUniversitaire;

    const edts = await EmploiDuTemps.find(filtre)
      .populate({
        path: "seances.ecue",
        select: "codeECUE nom",
      })
      .populate("seances.enseignant", "nom prenom")
      .sort({ semestre: 1 });

    res.json({ success: true, count: edts.length, edts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== CRÉER / METTRE À JOUR UN EDT ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { groupe, semestre, anneeUniversitaire, seances } = req.body;

    const groupeExists = await Groupe.findById(groupe);
    if (!groupeExists) {
      return res.status(404).json({ success: false, message: "Groupe introuvable" });
    }

    // Upsert : créer ou mettre à jour
    const edt = await EmploiDuTemps.findOneAndUpdate(
      { groupe, semestre, anneeUniversitaire },
      { seances: seances || [], actif: true },
      { upsert: true, new: true, runValidators: true }
    )
      .populate({ path: "seances.ecue", select: "codeECUE nom" })
      .populate("seances.enseignant", "nom prenom");

    res.status(200).json({
      success: true,
      message: "Emploi du temps sauvegardé",
      edt,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Un EDT existe déjà pour ce groupe/semestre/année",
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== AJOUTER UNE SÉANCE ==========
router.post("/:edtId/seance", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { jourSemaine, heureDebut, heureFin, ecue, enseignant, typeSeance, salle, semaine } =
      req.body;

    const edt = await EmploiDuTemps.findById(req.params.edtId);
    if (!edt) {
      return res.status(404).json({ success: false, message: "EDT introuvable" });
    }

    edt.seances.push({
      jourSemaine,
      heureDebut,
      heureFin,
      ecue,
      enseignant: enseignant || null,
      typeSeance: typeSeance || "CM",
      salle: salle || "",
      semaine: semaine || null,
    });

    await edt.save();
    await edt.populate([
      { path: "seances.ecue", select: "codeECUE nom" },
      { path: "seances.enseignant", select: "nom prenom" },
    ]);

    res.json({ success: true, message: "Séance ajoutée", edt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== SUPPRIMER UNE SÉANCE ==========
router.delete(
  "/:edtId/seance/:seanceId",
  proteger,
  autoriser("admin", "scolarite"),
  async (req, res) => {
    try {
      const edt = await EmploiDuTemps.findById(req.params.edtId);
      if (!edt) {
        return res.status(404).json({ success: false, message: "EDT introuvable" });
      }

      edt.seances = edt.seances.filter(
        (s) => s._id.toString() !== req.params.seanceId
      );
      await edt.save();

      res.json({ success: true, message: "Séance supprimée" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// ========== SUPPRIMER UN EDT ==========
router.delete("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const edt = await EmploiDuTemps.findByIdAndDelete(req.params.id);
    if (!edt) {
      return res.status(404).json({ success: false, message: "EDT introuvable" });
    }
    res.json({ success: true, message: "EDT supprimé" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;