const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const UE = require("../models/UE");
const Niveau = require("../models/Niveau");
const ECUE = require("../models/ECUE");

// ========== GET toutes les UE ==========
router.get("/", proteger, async (req, res) => {
  try {
    const { niveau, semestre, actif, page = 1, limit = 100 } = req.query;
    const filter = {};
    if (niveau) filter.niveau = niveau;
    if (semestre) filter.semestre = semestre;
    if (actif !== undefined) filter.actif = actif === "true";

    const skip = (Number(page) - 1) * Number(limit);
    const total = await UE.countDocuments(filter);

    const ues = await UE.find(filter)
      .populate("niveau", "nom cycle")
      .sort({ semestre: 1, codeUE: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      ues,
    });
  } catch (error) {
    console.error("Erreur GET /ues:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET une UE par ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const ue = await UE.findById(req.params.id)
      .populate("niveau", "nom cycle")
      .populate({
        path: "ecues",
        match: { actif: true },
        select: "codeECUE nom coefficient regime cmHeures tdHeures tpHeures"
      });

    if (!ue) {
      return res.status(404).json({ success: false, message: "UE non trouvée" });
    }

    res.json({ success: true, ue });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, message: "ID d'UE invalide" });
    }
    console.error("Erreur GET /ues/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== POST créer une UE ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { codeUE, nom, credits, coefficient, semestre, niveau } = req.body;

    // Vérifier que le niveau existe
    const niveauExists = await Niveau.findById(niveau);
    if (!niveauExists) {
      return res.status(404).json({ success: false, message: "Niveau non trouvé" });
    }

    // Vérifier que le code UE n'existe pas déjà
    const existingUE = await UE.findOne({ codeUE: codeUE.toUpperCase() });
    if (existingUE) {
      return res.status(400).json({ success: false, message: "Ce code UE existe déjà" });
    }

    // Vérifier la cohérence du semestre avec le niveau
    const numSemestre = parseInt(semestre.substring(1));
    const numDebut = parseInt(niveauExists.semestreDebut.substring(1));
    const numFin = parseInt(niveauExists.semestreFin.substring(1));

    if (numSemestre < numDebut || numSemestre > numFin) {
      return res.status(400).json({
        success: false,
        message: `Le semestre ${semestre} n'est pas dans la plage du niveau (${niveauExists.semestreDebut} à ${niveauExists.semestreFin})`,
      });
    }

    const ue = await UE.create({
      codeUE: codeUE.toUpperCase(),
      nom,
      credits: parseFloat(credits),
      coefficient: parseFloat(coefficient),
      semestre,
      niveau,
      actif: true,
    });

    await ue.populate("niveau", "nom cycle");

    res.status(201).json({
      success: true,
      message: "UE créée avec succès",
      ue,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Ce code UE existe déjà" });
    }
    console.error("Erreur POST /ues:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== PUT modifier une UE ==========
router.put("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { codeUE, nom, credits, coefficient, semestre, niveau, actif } = req.body;

    // Vérifier que l'UE existe
    const existingUE = await UE.findById(req.params.id);
    if (!existingUE) {
      return res.status(404).json({ success: false, message: "UE non trouvée" });
    }

    // Vérifier le niveau si modifié
    if (niveau && niveau !== existingUE.niveau.toString()) {
      const niveauExists = await Niveau.findById(niveau);
      if (!niveauExists) {
        return res.status(404).json({ success: false, message: "Niveau non trouvé" });
      }

      // Vérifier la cohérence du semestre
      const numSemestre = parseInt(semestre || existingUE.semestre.substring(1));
      const numDebut = parseInt(niveauExists.semestreDebut.substring(1));
      const numFin = parseInt(niveauExists.semestreFin.substring(1));

      if (numSemestre < numDebut || numSemestre > numFin) {
        return res.status(400).json({
          success: false,
          message: `Le semestre ${semestre || existingUE.semestre} n'est pas dans la plage du niveau (${niveauExists.semestreDebut} à ${niveauExists.semestreFin})`,
        });
      }
    }

    // Vérifier l'unicité du code UE
    if (codeUE && codeUE.toUpperCase() !== existingUE.codeUE) {
      const codeExists = await UE.findOne({ codeUE: codeUE.toUpperCase() });
      if (codeExists) {
        return res.status(400).json({ success: false, message: "Ce code UE existe déjà" });
      }
    }

    const ue = await UE.findByIdAndUpdate(
      req.params.id,
      {
        codeUE: codeUE ? codeUE.toUpperCase() : existingUE.codeUE,
        nom: nom || existingUE.nom,
        credits: credits !== undefined ? parseFloat(credits) : existingUE.credits,
        coefficient: coefficient !== undefined ? parseFloat(coefficient) : existingUE.coefficient,
        semestre: semestre || existingUE.semestre,
        niveau: niveau || existingUE.niveau,
        actif: actif !== undefined ? actif : existingUE.actif,
      },
      { new: true, runValidators: true }
    ).populate("niveau", "nom cycle");

    res.json({
      success: true,
      message: "UE modifiée avec succès",
      ue,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Ce code UE existe déjà" });
    }
    console.error("Erreur PUT /ues/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== DELETE supprimer une UE ==========
router.delete("/:id", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const ue = await UE.findById(req.params.id);
    if (!ue) {
      return res.status(404).json({ success: false, message: "UE non trouvée" });
    }

    // Vérifier les ECUE associés
    const ecuesAssocies = await ECUE.countDocuments({ ue: req.params.id });
    if (ecuesAssocies > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer : ${ecuesAssocies} ECUE(s) sont associés à cette UE. Supprimez d'abord les ECUE.`,
      });
    }

    await ue.deleteOne();

    res.json({
      success: true,
      message: "UE supprimée avec succès",
    });
  } catch (error) {
    console.error("Erreur DELETE /ues/:id:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;