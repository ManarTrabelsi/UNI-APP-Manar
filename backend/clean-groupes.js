require("dotenv").config();
const mongoose = require("mongoose");

const Groupe = require("./src/models/Groupe");
const Niveau = require("./src/models/Niveau");

async function cleanGroupes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // 1. Supprimer les groupes avec niveau null
    const result1 = await Groupe.deleteMany({ niveau: null });
    console.log(`🗑️ ${result1.deletedCount} groupes supprimés (niveau: null)`);

    // 2. Récupérer tous les groupes et vérifier leur niveau
    const tousLesGroupes = await Groupe.find();
    let deletedCount = 0;
    
    for (const groupe of tousLesGroupes) {
      // Vérifier si le niveau existe
      if (!groupe.niveau) {
        await Groupe.deleteOne({ _id: groupe._id });
        deletedCount++;
        console.log(`   🗑️ Supprimé: ${groupe.nom} (pas de niveau)`);
      } else {
        try {
          const niveauExiste = await Niveau.findById(groupe.niveau);
          if (!niveauExiste) {
            await Groupe.deleteOne({ _id: groupe._id });
            deletedCount++;
            console.log(`   🗑️ Supprimé: ${groupe.nom} (niveau inexistant: ${groupe.niveau})`);
          }
        } catch (err) {
          // Si l'ID est invalide, supprimer aussi
          await Groupe.deleteOne({ _id: groupe._id });
          deletedCount++;
          console.log(`   🗑️ Supprimé: ${groupe.nom} (ID niveau invalide: ${groupe.niveau})`);
        }
      }
    }
    console.log(`🗑️ ${deletedCount} groupes supprimés (niveau invalide ou inexistant)`);

    // 3. Vérifier les groupes restants
    const groupesRestants = await Groupe.find().populate("niveau", "nom");
    console.log("\n📊 Groupes restants:");
    if (groupesRestants.length === 0) {
      console.log("   Aucun groupe restant");
    } else {
      groupesRestants.forEach(g => {
        console.log(`   ✅ ${g.nom} - ${g.niveau?.nom || 'N/A'} (${g.anneeUniversitaire}) - ${g.effectifActuel} étudiants`);
      });
    }

    await mongoose.disconnect();
    console.log("\n✅ Nettoyage terminé !");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error.stack);
  }
}

cleanGroupes();