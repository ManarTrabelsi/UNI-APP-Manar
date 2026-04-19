const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");

// ========== GET tous les ECUE ==========
router.get("/", proteger, async (req, res) => {
  try {
    const { ue } = req.query;
    const filter = {};
    if (ue) filter.ue = ue;
    
    const ecues = await ECUE.find(filter).populate("ue", "codeUE nom");
    res.json({ success: true, count: ecues.length, ecues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET un ECUE par ID ==========
router.get("/:id", proteger, async (req, res) => {
  try {
    const ecue = await ECUE.findById(req.params.id).populate("ue", "codeUE nom");
    if (!ecue) {
      return res.status(404).json({ success: false, message: "ECUE non trouvé" });
    }
    res.json({ success: true, ecue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== GET ECUE par UE ==========
router.get("/ue/:ueId", proteger, async (req, res) => {
  try {
    const ecues = await ECUE.find({ ue: req.params.ueId }).populate("ue", "codeUE nom");
    res.json({ success: true, count: ecues.length, ecues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== POST créer un ECUE ==========
router.post("/", proteger, autoriser("admin", "scolarite"), async (req, res) => {
  try {
    const { codeECUE, nom, ue, coefficient, regime, formuleCalcul, cmHeures, tdHeures, tpHeures } = req.body;
    
    const ueExists = await UE.findById(ue);
    if (!ueExists) {
      return res.status(404).json({ success: false, message: "UE non trouvée" });
    }
    
    const ecue = await ECUE.create({
      codeECUE, nom, ue, coefficient, regime, formuleCalcul, cmHeures, tdHeures, tpHeures
    });
    
    res.status(201).json({ success: true, message: "ECUE créé", ecue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;