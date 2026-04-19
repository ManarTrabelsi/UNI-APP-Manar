// backend/create-levels-and-groups.js
require("dotenv").config();
const mongoose = require("mongoose");

async function createLevelsAndGroups() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    const db = mongoose.connection.db;
    
    // Récupérer toutes les filières
    const filieres = await db.collection("filieres").find({}).toArray();
    console.log("📚 Filières trouvées:");
    filieres.forEach(f => console.log(`   ${f.code} - ${f.nom}`));
    
    // Créer les niveaux CP1 pour chaque filière (s'ils n'existent pas)
    const niveauxData = [
      { nom: "CP1", cycle: "preparatoire", semestreDebut: "S1", semestreFin: "S2", creditTotal: 60, seuilValidation: 10 }
    ];
    
    const niveauxCrees = [];
    
    for (const filiere of filieres) {
      // Vérifier si le niveau CP1 existe déjà pour cette filière
      const niveauExistant = await db.collection("niveaux").findOne({ 
        nom: "CP1", 
        filiere: filiere._id 
      });
      
      if (!niveauExistant) {
        const result = await db.collection("niveaux").insertOne({
          ...niveauxData[0],
          filiere: filiere._id,
          actif: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        niveauxCrees.push({ ...result, filiere: filiere });
        console.log(`✅ Niveau CP1 créé pour ${filiere.nom}`);
      } else {
        niveauxCrees.push({ _id: niveauExistant._id, filiere: filiere });
        console.log(`⏩ Niveau CP1 existe déjà pour ${filiere.nom}`);
      }
    }
    
    // Créer les groupes pour chaque niveau
    const anneeUniversitaire = "2024-2025";
    const groupesCrees = [];
    
    for (const niveau of niveauxCrees) {
      const nomGroupe = `Groupe ${niveau.filiere.code}`;
      const groupeExistant = await db.collection("groupes").findOne({ 
        nom: nomGroupe,
        niveau: niveau._id,
        anneeUniversitaire: anneeUniversitaire
      });
      
      if (!groupeExistant) {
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
        groupesCrees.push({ ...result, filiere: niveau.filiere });
        console.log(`✅ Groupe créé: ${nomGroupe} (${niveau.filiere.nom})`);
      } else {
        groupesCrees.push({ _id: groupeExistant._id, filiere: niveau.filiere });
        console.log(`⏩ Groupe existe: ${nomGroupe}`);
      }
    }
    
    // Assigner les étudiants aux bons groupes selon leur filière
    const etudiants = await db.collection("users").find({ role: "etudiant" }).toArray();
    let reassigned = 0;
    
    // Définir la filière de chaque étudiant (basé sur l'email)
    for (const etudiant of etudiants) {
      let filiereCode = "INFO"; // Par défaut
      const email = etudiant.email.toLowerCase();
      
      if (email.includes("eea") || email.includes("sayadi") || email.includes("miled")) filiereCode = "EEA";
      else if (email.includes("gmc") || email.includes("jemli") || email.includes("benyoussef")) filiereCode = "GMC";
      else if (email.includes("gc") || email.includes("sassi") || email.includes("khlifi")) filiereCode = "GC";
      else if (email.includes("ge") || email.includes("bouaziz") || email.includes("hamdi")) filiereCode = "GE";
      
      const groupeCible = groupesCrees.find(g => g.filiere.code === filiereCode);
      
      if (groupeCible) {
        // Vérifier si l'étudiant a une inscription
        const inscription = await db.collection("inscriptions").findOne({ 
          etudiant: etudiant._id,
          anneeUniversitaire: anneeUniversitaire
        });
        
        if (inscription) {
          await db.collection("inscriptions").updateOne(
            { _id: inscription._id },
            { $set: { groupe: groupeCible._id, updatedAt: new Date() } }
          );
          reassigned++;
        } else {
          // Créer une nouvelle inscription
          await db.collection("inscriptions").insertOne({
            etudiant: etudiant._id,
            groupe: groupeCible._id,
            anneeUniversitaire: anneeUniversitaire,
            statut: "active",
            dateInscription: new Date(),
            createdAt: new Date(),
            updatedAt: new Date()
          });
          reassigned++;
        }
        console.log(`   ✅ ${etudiant.prenom} ${etudiant.nom} -> ${groupeCible.filiere.nom}`);
      }
    }
    
    // Mettre à jour les effectifs des groupes
    for (const groupe of groupesCrees) {
      const count = await db.collection("inscriptions").countDocuments({ groupe: groupe._id });
      await db.collection("groupes").updateOne(
        { _id: groupe._id },
        { $set: { effectifActuel: count } }
      );
      console.log(`\n📊 ${groupe.filiere.nom} - ${groupe.nom}: ${count} étudiants`);
    }
    
    // Statistiques finales
    const totalInscriptions = await db.collection("inscriptions").countDocuments({ statut: "active" });
    
    console.log("\n" + "=".repeat(50));
    console.log("📊 RÉCAPITULATIF FINAL");
    console.log("=".repeat(50));
    console.log(`   ✅ Niveaux CP1 créés: ${niveauxCrees.length}`);
    console.log(`   ✅ Groupes créés: ${groupesCrees.length}`);
    console.log(`   ✅ Étudiants réaffectés: ${reassigned}`);
    console.log(`   ✅ Total inscriptions actives: ${totalInscriptions}`);
    console.log("=".repeat(50));

    await mongoose.disconnect();
    console.log("\n✅ Script terminé ! Rafraîchis ton dashboard.");
    
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  }
}

createLevelsAndGroups();