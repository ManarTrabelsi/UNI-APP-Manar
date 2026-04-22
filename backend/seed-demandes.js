require("dotenv").config();
const mongoose = require("mongoose");
const Demande = require("./src/models/Demande");
const User = require("./src/models/User");

const TYPES_DEMANDE = [
  "attestation_inscription",
  "releve_notes",
  "reclamation",
  "autre"
];

const DESCRIPTIONS = [
  "Besoin d'une attestation d'inscription pour un stage",
  "Je souhaite obtenir mon relevé de notes du semestre dernier",
  "Réclamation concernant une note sur ma copie d'examen",
  "Demande de changement de groupe",
  "Attestation de réussite pour l'année 2023-2024",
  "Relevé de notes détaillé par module",
  "Demande d'information sur les modalités de stage",
];

const COMMENTAIRES = [
  "Document envoyé par email",
  "En attente de validation",
  "Dossier complet, en cours de traitement",
  "Merci de fournir une pièce d'identité",
  "Attestation disponible au bureau de scolarité",
];

async function seedDemandes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // Récupérer tous les étudiants
    const etudiants = await User.find({ role: "etudiant", actif: true });
    console.log(`👤 ${etudiants.length} étudiants trouvés\n`);

    if (etudiants.length === 0) {
      console.log("❌ Aucun étudiant trouvé ! Exécute d'abord seed-users.js");
      process.exit(1);
    }

    // Supprimer les anciennes demandes
    const deleted = await Demande.deleteMany({});
    console.log(`🗑️ ${deleted.deletedCount} anciennes demandes supprimées\n`);

    // Créer des demandes pour chaque étudiant
    const demandes = [];
    let demandeId = 1;

    for (const etudiant of etudiants) {
      // Chaque étudiant aura 2-4 demandes
      const nbDemandes = Math.floor(Math.random() * 3) + 2; // 2 à 4 demandes
      
      for (let i = 0; i < nbDemandes; i++) {
        const type = TYPES_DEMANDE[Math.floor(Math.random() * TYPES_DEMANDE.length)];
        const description = DESCRIPTIONS[Math.floor(Math.random() * DESCRIPTIONS.length)];
        
        // Déterminer le statut (distribution réaliste)
        let statut;
        const random = Math.random();
        if (random < 0.4) statut = "en_attente";
        else if (random < 0.6) statut = "en_cours";
        else if (random < 0.8) statut = "traitee";
        else statut = "refusee";
        
        let commentaireAgent = "";
        let dateTraitement = null;
        let traitePar = null;
        
        if (statut !== "en_attente") {
          commentaireAgent = COMMENTAIRES[Math.floor(Math.random() * COMMENTAIRES.length)];
          dateTraitement = new Date();
          // Prendre un admin aléatoire (premier admin trouvé)
          const admin = await User.findOne({ role: "admin" });
          if (admin) traitePar = admin._id;
        }
        
        const demande = {
          etudiant: etudiant._id,
          type: type,
          description: `${description} (Demande #${demandeId})`,
          statut: statut,
          fichierJoint: null,
          commentaireAgent: commentaireAgent,
          traitePar: traitePar,
          dateTraitement: dateTraitement,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Date aléatoire dans les 30 derniers jours
        };
        
        demandes.push(demande);
        demandeId++;
      }
    }

    // Insérer les demandes
    const result = await Demande.insertMany(demandes);
    console.log(`📝 ${result.length} demandes créées avec succès !\n`);

    // Statistiques par statut
    const statsParStatut = await Demande.aggregate([
      { $group: { _id: "$statut", count: { $sum: 1 } } }
    ]);
    
    console.log("📊 Statistiques des demandes créées:");
    statsParStatut.forEach(s => {
      console.log(`   ${s._id}: ${s.count} demande(s)`);
    });
    
    // Statistiques par type
    const statsParType = await Demande.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);
    
    console.log("\n📊 Par type de demande:");
    statsParType.forEach(s => {
      console.log(`   ${s._id}: ${s.count} demande(s)`);
    });

    // Afficher quelques exemples
    console.log("\n📋 Exemples de demandes créées:");
    const echantillons = await Demande.find().populate("etudiant", "prenom nom email").limit(5);
    echantillons.forEach(d => {
      console.log(`   ✅ ${d.type} - ${d.etudiant?.prenom} ${d.etudiant?.nom} (${d.statut})`);
    });

    await mongoose.disconnect();
    console.log("\n✅ Seed des demandes terminé avec succès !");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error.stack);
  }
}

seedDemandes();