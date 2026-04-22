require("dotenv").config();
const mongoose = require("mongoose");

const seedEnseignements = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté");

    const db = mongoose.connection.db;

    // 1. Récupérer l'enseignant "Mohamed Gharbi"
    const enseignant = await db.collection("users").findOne({ 
      email: "mohamed.gharbi@issatso.rnu.tn" 
    });
    
    if (!enseignant) {
      console.log("❌ Enseignant non trouvé");
      process.exit(1);
    }
    console.log(`👨‍🏫 Enseignant: ${enseignant.prenom} ${enseignant.nom}`);

    // 2. Récupérer un ECUE existant
    const ecue = await db.collection("ecues").findOne({});
    
    if (!ecue) {
      console.log("❌ Aucun ECUE trouvé. Créez d'abord des ECUE.");
      process.exit(1);
    }
    console.log(`📚 ECUE trouvé: ${ecue.codeECUE} - ${ecue.nom}`);

    // 3. Récupérer un groupe
    const groupe = await db.collection("groupes").findOne({});
    
    if (!groupe) {
      console.log("❌ Aucun groupe trouvé.");
      process.exit(1);
    }
    console.log(`👥 Groupe: ${groupe.nom}`);

    // 4. Créer l'enseignement
    const enseignementExistant = await db.collection("enseignements").findOne({
      enseignant: enseignant._id,
      ecue: ecue._id
    });

    if (!enseignementExistant) {
      await db.collection("enseignements").insertOne({
        enseignant: enseignant._id,
        ecue: ecue._id,
        groupe: groupe._id,
        semestre: "S3",
        anneeUniversitaire: "2024-2025",
        actif: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log("✅ Enseignement créé !");
    } else {
      console.log("⏩ Enseignement existe déjà");
    }

    console.log("\n✅ Terminé ! L'enseignant a maintenant des modules.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur:", error);
    process.exit(1);
  }
};

seedEnseignements();