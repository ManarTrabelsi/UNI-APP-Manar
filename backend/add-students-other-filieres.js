// backend/add-students-other-filieres.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

async function addStudentsOtherFilieres() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    const db = mongoose.connection.db;
    
    // Récupérer les IDs des filières
    const filieres = await db.collection("filieres").find({}).toArray();
    const filiereMap = {};
    filieres.forEach(f => { filiereMap[f.code] = f._id; });
    
    console.log("📚 Filières disponibles:");
    console.log(`   INFO: ${filiereMap["INFO"]}`);
    console.log(`   EEA: ${filiereMap["EEA"]}`);
    console.log(`   GMC: ${filiereMap["GMC"]}`);
    console.log(`   GC: ${filiereMap["GC"]}`);
    console.log(`   GE: ${filiereMap["GE"]}\n`);
    
    // Étudiants pour d'autres filières
    const studentsByFiliere = [
      { filiereCode: "EEA", prenom: "Amine", nom: "Sayadi", email: "amine.sayadi@issatso.rnu.tn", moyenne: 13.5 },
      { filiereCode: "EEA", prenom: "Sarra", nom: "Miled", email: "sarra.miled@issatso.rnu.tn", moyenne: 11.2 },
      { filiereCode: "GMC", prenom: "Wassim", nom: "Jemli", email: "wassim.jemli@issatso.rnu.tn", moyenne: 14.0 },
      { filiereCode: "GMC", prenom: "Nour", nom: "Ben Youssef", email: "nour.benyoussef@issatso.rnu.tn", moyenne: 9.5 },
      { filiereCode: "GC", prenom: "Imen", nom: "Sassi", email: "imen.sassi@issatso.rnu.tn", moyenne: 12.8 },
      { filiereCode: "GC", prenom: "Mohamed", nom: "Khlifi", email: "mohamed.khlifi@issatso.rnu.tn", moyenne: 7.8 },
      { filiereCode: "GE", prenom: "Hana", nom: "Bouaziz", email: "hana.bouaziz@issatso.rnu.tn", moyenne: 15.2 },
      { filiereCode: "GE", prenom: "Yassine", nom: "Hamdi", email: "yassine.hamdi@issatso.rnu.tn", moyenne: 10.5 },
    ];

    const usersCollection = db.collection("users");
    const resultatsCollection = db.collection("resultats");
    const inscriptionsCollection = db.collection("inscriptions");
    const groupesCollection = db.collection("groupes");

    // Récupérer un groupe CP1 existant
    const groupeCP1 = await groupesCollection.findOne({ nom: "Groupe 1" });
    if (!groupeCP1) {
      console.log("❌ Groupe CP1 non trouvé !");
      process.exit(1);
    }

    for (const student of studentsByFiliere) {
      // Créer l'étudiant
      const hashedPassword = await bcrypt.hash("etudiant123", 12);
      const existingUser = await usersCollection.findOne({ email: student.email });
      
      let etudiantId;
      if (!existingUser) {
        const result = await usersCollection.insertOne({
          nom: student.nom,
          prenom: student.prenom,
          email: student.email,
          motDePasse: hashedPassword,
          role: "etudiant",
          actif: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        etudiantId = result.insertedId;
        console.log(`✅ Créé: ${student.prenom} ${student.nom} (${student.filiereCode})`);
      } else {
        etudiantId = existingUser._id;
        console.log(`⏩ Existant: ${student.email}`);
      }
      
      // Créer une inscription pour cet étudiant
      await inscriptionsCollection.insertOne({
        etudiant: etudiantId,
        groupe: groupeCP1._id,
        anneeUniversitaire: "2024-2025",
        statut: "active",
        dateInscription: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      // Créer un résultat
      const valide = student.moyenne >= 10;
      let mention = "";
      if (student.moyenne >= 16) mention = "Très Bien";
      else if (student.moyenne >= 14) mention = "Bien";
      else if (student.moyenne >= 12) mention = "Assez Bien";
      else if (student.moyenne >= 10) mention = "Passable";
      
      await resultatsCollection.updateOne(
        { etudiant: etudiantId, type: "ANNEE" },
        {
          $set: {
            etudiant: etudiantId,
            type: "ANNEE",
            semestre: "S1",
            anneeUniversitaire: "2024-2025",
            moyenne: student.moyenne,
            valide: valide,
            mention: mention,
            updatedAt: new Date()
          }
        },
        { upsert: true }
      );
      console.log(`   📊 Résultat: ${student.moyenne}/20 (${valide ? "Réussi" : "Échec"})`);
    }

    // Mettre à jour l'effectif du groupe
    const totalInscriptions = await inscriptionsCollection.countDocuments({ statut: "active" });
    await groupesCollection.updateOne(
      { _id: groupeCP1._id },
      { $set: { effectifActuel: totalInscriptions } }
    );

    // Statistiques finales
    const totalEtudiants = await usersCollection.countDocuments({ role: "etudiant" });
    const reussiteCount = await resultatsCollection.countDocuments({ type: "ANNEE", valide: true });
    const tauxReussite = (reussiteCount / totalEtudiants * 100).toFixed(1);
    
    console.log("\n" + "=".repeat(50));
    console.log("📊 STATISTIQUES FINALES");
    console.log("=".repeat(50));
    console.log(`   ✅ Total étudiants: ${totalEtudiants}`);
    console.log(`   ✅ Inscriptions actives: ${totalInscriptions}`);
    console.log(`   ✅ Taux de réussite: ${tauxReussite}%`);
    console.log("=".repeat(50));

    await mongoose.disconnect();
    console.log("\n✅ Script terminé !");
    
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  }
}

addStudentsOtherFilieres();