const express = require("express");
const router = express.Router();
const { proteger, autoriser } = require("../middleware/auth.middleware");
const {
  creerDemande,
  mesCertificats,
  tousLesCertificats,
  obtenirCertificat,
  genererCertificat,
  telechargerCertificat,
  changerStatut,
  statistiques
} = require("../controllers/certificate.controller");

// ========== ROUTES ÉTUDIANTS ==========

// Créer une demande de certificat
router.post("/", proteger, autoriser("etudiant"), creerDemande);

// Mes certificats
router.get("/mes-certificats", proteger, autoriser("etudiant"), mesCertificats);

// ========== ROUTES ADMIN/SCOLARITÉ ==========

// Tous les certificats (avec filtres et recherche)
router.get("/", proteger, autoriser("admin", "scolarite"), tousLesCertificats);

// Statistiques
router.get("/statistiques", proteger, autoriser("admin", "scolarite"), statistiques);

// ========== ROUTES COMMUNES ==========

// Détails d'un certificat (étudiant voit le sien, admin/scolarité voient tous)
router.get("/:id", proteger, obtenirCertificat);

// Télécharger le certificat PDF
router.get("/:id/download", proteger, telechargerCertificat);

// ========== ROUTES ADMIN/SCOLARITÉ UNIQUEMENT ==========

// Générer le certificat PDF
router.post("/:id/generer", proteger, autoriser("admin", "scolarite"), genererCertificat);

// Changer le statut d'un certificat
router.patch("/:id/statut", proteger, autoriser("admin", "scolarite"), changerStatut);

module.exports = router;
