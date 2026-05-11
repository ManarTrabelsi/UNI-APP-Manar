require("dotenv").config();
const mongoose = require("mongoose");
const Certificate = require("./src/models/Certificate");
const User = require("./src/models/User");

async function seedCertificates() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // Récupérer les étudiants
    const etudiants = await User.find({ role: "etudiant" }).limit(3);
    
    if (etudiants.length === 0) {
      console.log("❌ Aucun étudiant trouvé. Veuillez d'abord exécuter seed-users.js");
      process.exit(1);
    }

    console.log(`📚 ${etudiants.length} étudiants trouvés\n`);

    // Supprimer les certificats existants
    await Certificate.deleteMany({});
    console.log("🗑️  Certificats existants supprimés\n");

    // Créer des certificats de test
    const certificatesData = [
      {
        etudiant: etudiants[0]._id,
        type: "attestation_inscription",
        filiere: "Informatique",
        niveau: "ING1",
        raison: "Demande de bourse d'études auprès du ministère de l'enseignement supérieur",
        anneeUniversitaire: "2024-2025",
        statut: "en_attente",
      },
      {
        etudiant: etudiants[0]._id,
        type: "attestation_scolarite",
        filiere: "Informatique",
        niveau: "ING1",
        raison: "Inscription à un concours national de programmation",
        anneeUniversitaire: "2024-2025",
        statut: "genere",
        dateGeneration: new Date(),
      },
      {
        etudiant: etudiants[1]._id,
        type: "releve_notes",
        filiere: "Informatique",
        niveau: "CP2",
        raison: "Candidature pour un stage en entreprise",
        anneeUniversitaire: "2024-2025",
        statut: "en_cours",
      },
      {
        etudiant: etudiants[1]._id,
        type: "attestation_presence",
        filiere: "Informatique",
        niveau: "CP2",
        raison: "Justificatif pour la sécurité sociale étudiante",
        anneeUniversitaire: "2024-2025",
        statut: "en_attente",
      },
      {
        etudiant: etudiants[2]._id,
        type: "attestation_reussite",
        filiere: "Informatique",
        niveau: "L3",
        raison: "Candidature pour un master à l'étranger",
        anneeUniversitaire: "2023-2024",
        statut: "genere",
        dateGeneration: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Il y a 30 jours
      },
    ];

    console.log("📝 Création des certificats de test...\n");

    for (const certData of certificatesData) {
      const cert = await Certificate.create(certData);
      
      // Ajouter à l'historique
      await cert.ajouterHistorique(
        "creation",
        certData.etudiant,
        "Certificat de test créé automatiquement"
      );

      const etudiant = etudiants.find(e => e._id.equals(certData.etudiant));
      console.log(`   ✅ Créé: ${certData.type} pour ${etudiant.prenom} ${etudiant.nom} (${certData.statut})`);
    }

    console.log("\n" + "=".repeat(60));
    console.log("📊 RÉCAPITULATIF");
    console.log("=".repeat(60));
    console.log(`   ✅ Certificats créés: ${certificatesData.length}`);
    console.log("=".repeat(60));

    console.log("\n💡 CONSEILS:");
    console.log("   - Connectez-vous en tant qu'étudiant pour voir vos certificats");
    console.log("   - Connectez-vous en tant qu'admin/scolarité pour gérer tous les certificats");
    console.log("   - Les certificats avec statut 'genere' peuvent être téléchargés");
    console.log("   - Les certificats 'en_attente' peuvent être générés par l'admin\n");

    await mongoose.disconnect();
    console.log("✅ Seed terminé avec succès !");

  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

seedCertificates();
