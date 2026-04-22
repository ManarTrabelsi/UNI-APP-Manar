// backend/fix-all-moyennes.js
require("dotenv").config();
const mongoose = require("mongoose");

async function fixAllMoyennes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    const db = mongoose.connection.db;
    
    // 1. Récupérer tous les étudiants
    const etudiants = await db.collection("users").find({ role: "etudiant" }).toArray();
    console.log(`👤 ${etudiants.length} étudiants trouvés\n`);

    // 2. Récupérer les évaluations
    const evaluations = await db.collection("evaluations").find({}).toArray();
    console.log(`📋 ${evaluations.length} évaluations trouvées\n`);

    // 3. Récupérer les ECUE
    const ecues = await db.collection("ecues").find({}).toArray();
    const ecueMap = new Map();
    ecues.forEach(e => ecueMap.set(e._id.toString(), e));

    // 4. Pour chaque étudiant, calculer sa moyenne
    let totalNotes = 0;
    let resultatsCrees = 0;

    for (const etudiant of etudiants) {
      console.log(`📊 Calcul pour ${etudiant.prenom} ${etudiant.nom}...`);
      
      let sommeNotes = 0;
      let nbNotes = 0;
      let details = [];

      for (const evaluation of evaluations) {
        // Chercher la note de l'étudiant pour cette évaluation
        const note = await db.collection("notes").findOne({
          etudiant: etudiant._id,
          evaluation: evaluation._id
        });
        
        if (note) {
          totalNotes++;
          sommeNotes += note.valeur;
          nbNotes++;
          
          const ecue = ecueMap.get(evaluation.ecue.toString());
          details.push({
            ecue: ecue?.codeECUE || "Inconnu",
            type: evaluation.type,
            note: note.valeur
          });
        }
      }

      if (nbNotes > 0) {
        const moyenne = Math.round((sommeNotes / nbNotes) * 100) / 100;
        console.log(`   ✅ ${nbNotes} notes trouvées, moyenne: ${moyenne}/20`);
        
        // Créer ou mettre à jour le résultat ANNEE
        await db.collection("resultats").updateOne(
          {
            etudiant: etudiant._id,
            type: "ANNEE"
          },
          {
            $set: {
              etudiant: etudiant._id,
              type: "ANNEE",
              semestre: "S1",
              anneeUniversitaire: "2024-2025",
              moyenne: moyenne,
              valide: moyenne >= 10,
              mention: moyenne >= 16 ? "Très Bien" : moyenne >= 14 ? "Bien" : moyenne >= 12 ? "Assez Bien" : moyenne >= 10 ? "Passable" : "",
              updatedAt: new Date()
            }
          },
          { upsert: true }
        );
        resultatsCrees++;
      } else {
        console.log(`   ⚠️ Aucune note trouvée`);
      }
    }

    console.log("\n" + "=".repeat(50));
    console.log("📊 RÉCAPITULATIF FINAL");
    console.log("=".repeat(50));
    console.log(`   ✅ Étudiants traités: ${etudiants.length}`);
    console.log(`   ✅ Notes trouvées: ${totalNotes}`);
    console.log(`   ✅ Résultats créés/mis à jour: ${resultatsCrees}`);
    console.log("=".repeat(50));

    await mongoose.disconnect();
    console.log("\n✅ Correction terminée !");
    
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error.stack);
  }
}

fixAllMoyennes();