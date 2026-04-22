// backend/add-failing-students.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

async function addFailingStudents() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    const db = mongoose.connection.db;
    
    // Étudiants en échec (moyennes entre 0 et 9)
    const failingStudents = [
      { prenom: "Karim", nom: "Mansour", email: "karim.mansour@issatso.rnu.tn", moyenne: 8.5 },
      { prenom: "Sofia", nom: "Haddad", email: "sofia.haddad@issatso.rnu.tn", moyenne: 5.0 },
      { prenom: "Omar", nom: "Ayari", email: "omar.ayari@issatso.rnu.tn", moyenne: 7.2 },
      { prenom: "Nadia", nom: "Trabelsi", email: "nadia.trabelsi@issatso.rnu.tn", moyenne: 4.5 },
      { prenom: "Firas", nom: "Bouazizi", email: "firas.bouazizi@issatso.rnu.tn", moyenne: 9.8 },
      { prenom: "Lina", nom: "Mabrouk", email: "lina.mabrouk@issatso.rnu.tn", moyenne: 6.3 },
    ];

    const usersCollection = db.collection("users");
    const resultatsCollection = db.collection("resultats");

    for (const student of failingStudents) {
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
        console.log(`✅ Créé: ${student.prenom} ${student.nom} - ${student.email}`);
      } else {
        etudiantId = existingUser._id;
        console.log(`⏩ Existant: ${student.email}`);
      }
      
      // Créer un résultat d'échec
      await resultatsCollection.updateOne(
        { etudiant: etudiantId, type: "ANNEE" },
        {
          $set: {
            etudiant: etudiantId,
            type: "ANNEE",
            semestre: "S1",
            anneeUniversitaire: "2024-2025",
            moyenne: student.moyenne,
            valide: false,
            mention: "",
            updatedAt: new Date()
          }
        },
        { upsert: true }
      );
      console.log(`   📊 Résultat: ${student.moyenne}/20 (Échec)`);
    }

    // Mettre à jour les stats globales
    const totalEtudiants = await usersCollection.countDocuments({ role: "etudiant" });
    const reussiteCount = await resultatsCollection.countDocuments({ type: "ANNEE", valide: true });
    const tauxReussite = (reussiteCount / totalEtudiants * 100).toFixed(1);
    
    console.log("\n" + "=".repeat(50));
    console.log("📊 STATISTIQUES APRÈS AJOUT");
    console.log("=".repeat(50));
    console.log(`   ✅ Total étudiants: ${totalEtudiants}`);
    console.log(`   ✅ Étudiants en échec: ${failingStudents.length}`);
    console.log(`   ✅ Taux de réussite: ${tauxReussite}%`);
    console.log("=".repeat(50));

    await mongoose.disconnect();
    console.log("\n✅ Script terminé !");
    
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  }
}

addFailingStudents();