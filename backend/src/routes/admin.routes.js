const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const {
  dashboardGlobal,
  statsParFiliere,
  classementGeneral,
  statsReussiteParUE,
  statsMensuelles,
} = require("../controllers/admin.controller");

// ========== TOUTES LES ROUTES ADMIN ==========

/**
 * @route   GET /api/admin/dashboard
 * @desc    Dashboard global - KPIs, statistiques générales
 * @access  Private (admin uniquement)
 */
router.get("/dashboard", proteger, autoriser("admin"), dashboardGlobal);

/**
 * @route   GET /api/admin/classement
 * @desc    Classement général des étudiants par moyenne
 * @query   filiereId, niveauId, anneeUniversitaire, limit
 * @access  Private (admin, scolarite, chef_departement)
 */
router.get("/classement", proteger, autoriser("admin", "scolarite", "chef_departement"), classementGeneral);

/**
 * @route   GET /api/admin/stats/filiere/:filiereId
 * @desc    Statistiques détaillées par filière (étudiants, réussite, etc.)
 * @access  Private (admin, chef_departement)
 */
router.get("/stats/filiere/:filiereId", proteger, autoriser("admin", "chef_departement"), statsParFiliere);

/**
 * @route   GET /api/admin/stats/reussite-ue
 * @desc    Statistiques de réussite par UE (taux, moyenne)
 * @query   niveauId, anneeUniversitaire
 * @access  Private (admin, scolarite, chef_departement)
 */
router.get("/stats/reussite-ue", proteger, autoriser("admin", "scolarite", "chef_departement"), statsReussiteParUE);

/**
 * @route   GET /api/admin/stats/mensuelles
 * @desc    Statistiques mensuelles (inscriptions, demandes, cours)
 * @query   annee (ex: 2024)
 * @access  Private (admin, scolarite)
 */
router.get("/stats/mensuelles", proteger, autoriser("admin", "scolarite"), statsMensuelles);

module.exports = router;