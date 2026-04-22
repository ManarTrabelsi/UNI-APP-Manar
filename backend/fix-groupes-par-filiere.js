// backend/fix-groupes-par-filiere.js
require("dotenv").config();
const mongoose = require("mongoose");

async function fixGroupesParFiliere() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    const db = mongoose.connection.db;
    
    // Récupérer les niveaux CP1 pour chaque filière
    const niveaux = await db.collection("niveaux").aggregate([
      {
        $lookup: {
          from: "filieres",
          localField: "filiere",
          foreignField: "_id",
          as: "filiereInfo"
        }
      },
      { $unwind: "$filiereInfo" },
      { $match: { nom: "CP1" } }
    ]).toArray();
    
    console.log("📚 Niveaux CP1 par filière:");
    for (const niveau of niveaux) {
      console.log(`   ${niveau.filiereInfo.nom} (${niveau.filiereInfo.code}): ${niveau._id}`);
    }
    
    // Créer un groupe pour chaque filière
    const groupes = [];
    const anneeUniversitaire = "2024-2025";
    
    for (const niveau of niveaux) {
      const nomGroupe = `Groupe ${niveau.filiereInfo.code}`;
      const existingGroupe = await db.collection("groupes").findOne({ 
        nom: nomGroupe,
        niveau: niveau._id,
        anneeUniversitaire: anneeUniversitaire
      });
      
      if (!existingGroupe) {
        const result = await db.collection("groupes").insertOne({
          nom: nomGroupe,
          niveau: niveau._id,
          anneeUniversitaire: anneeUniversitaire,
          capaciteMax: 40,
          effectifActuel: 0,
          actif: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        groupes.push({ ...result, filiere: niveau.filiereInfo });
        console.log(`✅ Groupe créé: ${nomGroupe} (${niveau.filiereInfo.nom})`);
      } else {
        groupes.push({ ...existingGroupe, filiere: niveau.filiereInfo });
        console.log(`⏩ Groupe existant: ${nomGroupe}`);
      }
    }
    
    // Récupérer tous les étudiants et leur filière (via un champ ou par déduction)
    const etudiants = await db.collection("users").find({ role: "etudiant" }).toArray();
    
    // Associer chaque étudiant à un groupe selon sa filière
    // Pour simplifier, on va utiliser les 3 premiers chiffres de l'email
    let reassigned = 0;
    for (const etudiant of etudiants) {
      let filiereCode = "INFO"; // Par défaut
      
      // Déterminer la filière par l'email ou le nom
      const email = etudiant.email;
      if (email.includes("eea") || email.includes("sayadi") || email.includes("miled")) filiereCode = "EEA";
      else if (email.includes("gmc") || email.includes("jemli") || email.includes("benyoussef")) filiereCode = "GMC";
      else if (email.includes("gc") || email.includes("sassi") || email.includes("khlifi")) filiereCode = "GC";
      else if (email.includes("ge") || email.includes("bouaziz") || email.includes("hamdi")) filiereCode = "GE";
      
      const groupeCible = groupes.find(g => g.filiere.code === filiereCode);
      
      if (groupeCible) {
        // Mettre à jour l'inscription de l'étudiant
        const result = await db.collection("inscriptions").updateOne(
          { etudiant: etudiant._id, anneeUniversitaire: anneeUniversitaire },
          { $set: { groupe: groupeCible._id, updatedAt: new Date() } }
        );
        if (result.modifiedCount > 0 || result.upsertedCount > 0) {
          reassigned++;
          console.log(`   ✅ ${etudiant.prenom} ${etudiant.nom} -> ${groupeCible.filiere.nom}`);
        }
      }
    }
    
    // Mettre à jour les effectifs des groupes
    for (const groupe of groupes) {
      const count = await db.collection("inscriptions").countDocuments({ groupe: groupe._id });
      await db.collection("groupes").updateOne(
        { _id: groupe._id },
        { $set: { effectifActuel: count } }
      );
      console.log(`📊 Groupe ${groupe.nom}: ${count} étudiants`);
    }
    
    console.log("\n" + "=".repeat(50));
    console.log("📊 RÉCAPITULATIF");
    console.log("=".repeat(50));
    console.log(`   ✅ Groupes créés: ${groupes.length}`);
    console.log(`   ✅ Étudiants réaffectés: ${reassigned}`);
    console.log("=".repeat(50));

    await mongoose.disconnect();
    console.log("\n✅ Script terminé ! Rafraîchis ton dashboard.");
    
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  }
}

fixGroupesParFiliere();