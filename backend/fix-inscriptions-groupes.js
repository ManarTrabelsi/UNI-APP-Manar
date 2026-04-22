// backend/fix-inscriptions-groupes.js
require("dotenv").config();
const mongoose = require("mongoose");
const Inscription = require("./src/models/Inscription");
const Groupe = require("./src/models/Groupe");

async function fixInscriptions() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // Récupérer le premier groupe actif
    const groupeParDefaut = await Groupe.findOne({ actif: true }).sort({ nom: 1 });
    if (!groupeParDefaut) {
      console.log("❌ Aucun groupe actif trouvé !");
      process.exit(1);
    }
    
    console.log(`📚 Groupe par défaut: ${groupeParDefaut.nom}\n`);

    // Mettre à jour toutes les inscriptions sans groupe
    const result = await Inscription.updateMany(
      { groupe: null, statut: "active" },
      { $set: { groupe: groupeParDefaut._id } }
    );
    
    console.log(`✅ ${result.modifiedCount} inscriptions mises à jour avec le groupe ${groupeParDefaut.nom}`);

    // Mettre à jour l'effectif du groupe
    const totalInscriptions = await Inscription.countDocuments({ 
      groupe: groupeParDefaut._id, 
      statut: "active" 
    });
    
    groupeParDefaut.effectifActuel = totalInscriptions;
    await groupeParDefaut.save();
    
    console.log(`📊 Nouvel effectif du groupe ${groupeParDefaut.nom}: ${totalInscriptions}`);

    await mongoose.disconnect();
    console.log("\n✅ Correction terminée !");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  }
}

fixInscriptions();