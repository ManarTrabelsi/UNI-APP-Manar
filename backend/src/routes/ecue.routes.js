const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");
const Evaluation = require("../models/Evaluation");
const Enseignement = require("../models/Enseignement");
const Cours = require("../models/Cours");

// ========== GET tous les ECUE ==========
router.get("/", proteger, async (req, res) => {
  try {
    const { ue, regime, actif, page = 1, limit = 100 } = req.query;
    const filter = {};
    if (ue) filter.ue = ue;
    if (regime) filter.regime = regime;
    if (actif !== undefined) filter.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await ECUE.countDocuments(filter);

    const ecues = await ECUE.find(filter)
      .populate("ue", "codeUE nom semestre")
      .sort({ codeECUE: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      ecues,
    });
  } catch (error) {
    console.error("Erreur GET /ecues:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET un ECUE par ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const ecue = await ECUE.findById(req.params.id)
      .populate("ue", "codeUE nom semestre coefficient")
      .populate({
        path: "enseignements",
        populate: {
          path: "enseignant",
          select: "nom prenom email",
        },
      })
      .populate({
        path: "evaluations",
        match: { actif: true },
      })
      .populate({
        path: "cours",
        match: { visible: true },
        select: "titre fichierSupport typeFichier nombreVues createdAt",
      });

    if (!ecue) {
      return res.status(404).json({ success: false, message: "ECUE non trouvé" });
    }

    res.json({ success: true, ecue });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID d'ECUE invalide" });
    }
    console.error("Erreur GET /ecues/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET ECUE par UE ==========
router.get("/ue/:ueId", proteger, async (req, res) => {
  try {
    const ue = await UE.findById(req.params.ueId);
    if (!ue) {
      return res.status(404).json({ success: false, message: "UE non trouvée" });
    }

    const ecues = await ECUE.find({ ue: req.params.ueId, actif: true })
      .select("codeECUE nom coefficient regime cmHeures tdHeures tpHeures")
      .sort({ codeECUE: 1 });

    res.json({
      success: true,
      ue: { codeUE: ue.codeUE, nom: ue.nom },
      total: ecues.length,
      ecues,
    });
  } catch (error) {
    console.error("Erreur GET /ecues/ue/:ueId:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== POST créer un ECUE ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const {
      codeECUE,
      nom,
      ue,
      coefficient,
      regime,
      formuleCalcul,
      cmHeures,
      tdHeures,
      tpHeures,
    } = req.body;

    // Vérifier que l'UE existe
    const ueExists = await UE.findById(ue);
    if (!ueExists) {
      return res.status(404).json({ success: false, message: "UE non trouvée" });
    }

    // Vérifier que le code ECUE n'existe pas déjà
    const existingECUE = await ECUE.findOne({ codeECUE: codeECUE.toUpperCase() });
    if (existingECUE) {
      return res.status(400).json({ success: false, message: "Ce code ECUE existe déjà" });
    }

    const ecue = await ECUE.create({
      codeECUE: codeECUE.toUpperCase(),
      nom,
      ue,
      coefficient: parseFloat(coefficient),
      regime,
      formuleCalcul: formuleCalcul || "",
      cmHeures: cmHeures ? parseFloat(cmHeures) : 0,
      tdHeures: tdHeures ? parseFloat(tdHeures) : 0,
      tpHeures: tpHeures ? parseFloat(tpHeures) : 0,
      actif: true,
    });

    await ecue.populate("ue", "codeUE nom");

    res.status(201).json({
      success: true,
      message: "ECUE créé avec succès",
      ecue,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Ce code ECUE existe déjà" });
    }
    console.error("Erreur POST /ecues:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PUT modifier un ECUE ==========
router.put("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const {
      codeECUE,
      nom,
      ue,
      coefficient,
      regime,
      formuleCalcul,
      cmHeures,
      tdHeures,
      tpHeures,
      actif,
    } = req.body;

    // Vérifier que l'ECUE existe
    const existingECUE = await ECUE.findById(req.params.id);
    if (!existingECUE) {
      return res.status(404).json({ success: false, message: "ECUE non trouvé" });
    }

    // Vérifier l'UE si modifiée
    if (ue && ue !== existingECUE.ue.toString()) {
      const ueExists = await UE.findById(ue);
      if (!ueExists) {
        return res.status(404).json({ success: false, message: "UE non trouvée" });
      }
    }

    // Vérifier l'unicité du code ECUE
    if (codeECUE && codeECUE.toUpperCase() !== existingECUE.codeECUE) {
      const codeExists = await ECUE.findOne({ codeECUE: codeECUE.toUpperCase() });
      if (codeExists) {
        return res.status(400).json({ success: false, message: "Ce code ECUE existe déjà" });
      }
    }

    const ecue = await ECUE.findByIdAndUpdate(
      req.params.id,
      {
        codeECUE: codeECUE ? codeECUE.toUpperCase() : existingECUE.codeECUE,
        nom: nom || existingECUE.nom,
        ue: ue || existingECUE.ue,
        coefficient: coefficient !== undefined ? parseFloat(coefficient) : existingECUE.coefficient,
        regime: regime || existingECUE.regime,
        formuleCalcul: formuleCalcul !== undefined ? formuleCalcul : existingECUE.formuleCalcul,
        cmHeures: cmHeures !== undefined ? parseFloat(cmHeures) : existingECUE.cmHeures,
        tdHeures: tdHeures !== undefined ? parseFloat(tdHeures) : existingECUE.tdHeures,
        tpHeures: tpHeures !== undefined ? parseFloat(tpHeures) : existingECUE.tpHeures,
        actif: actif !== undefined ? actif : existingECUE.actif,
      },
      { new: true, runValidators: true }
    ).populate("ue", "codeUE nom");

    res.json({
      success: true,
      message: "ECUE modifié avec succès",
      ecue,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Ce code ECUE existe déjà" });
    }
    console.error("Erreur PUT /ecues/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== DELETE supprimer un ECUE ==========
router.delete("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const ecue = await ECUE.findById(req.params.id);
    if (!ecue) {
      return res.status(404).json({ success: false, message: "ECUE non trouvé" });
    }

    // Vérifier les évaluations associées
    const evaluations = await Evaluation.countDocuments({ ecue: req.params.id });
    if (evaluations > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${evaluations} évaluation(s) sont associées à cet ECUE. Supprimez d'abord les évaluations.`,
      });
    }

    // Vérifier les enseignements associés
    const enseignements = await Enseignement.countDocuments({ ecue: req.params.id });
    if (enseignements > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${enseignements} enseignement(s) sont associés à cet ECUE.`,
      });
    }

    // Vérifier les cours associés
    const cours = await Cours.countDocuments({ ecue: req.params.id });
    if (cours > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${cours} cours(s) sont associés à cet ECUE.`,
      });
    }

    await ecue.deleteOne();

    res.json({
      success: true,
      message: "ECUE supprimé avec succès",
    });
  } catch (error) {
    console.error("Erreur DELETE /ecues/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;