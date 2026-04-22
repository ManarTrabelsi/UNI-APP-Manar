require("dotenv").config();
const mongoose = require("mongoose");

// Importer les modèles
const Demande = require("./src/models/Demande");
const User = require("./src/models/User");

async function cleanDemandes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // 1. Trouver les demandes sans étudiant
    const demandesSansEtudiant = await Demande.find({ etudiant: null });
    console.log(`📋 ${demandesSansEtudiant.length} demandes sans étudiant trouvées\n`);

    // 2. Supprimer les demandes sans étudiant
    const result = await Demande.deleteMany({ etudiant: null });
    console.log(`🗑️ ${result.deletedCount} demandes supprimées (sans étudiant)\n`);

    // 3. Vérifier les demandes avec des IDs étudiants invalides
    const toutesLesDemandes = await Demande.find();
    let supprimees = 0;
    
    for (const demande of toutesLesDemandes) {
      if (demande.etudiant) {
        const etudiantExiste = await User.findById(demande.etudiant);
        if (!etudiantExiste) {
          await Demande.deleteOne({ _id: demande._id });
          supprimees++;
          console.log(`   🗑️ Supprimé: demande ${demande._id} (étudiant invalide: ${demande.etudiant})`);
        }
      }
    }
    console.log(`\n🗑️ ${supprimees} demandes supprimées (étudiant invalide)`);

    // 4. Vérifier les demandes restantes
    const demandesRestantes = await Demande.find().populate("etudiant", "nom prenom email");
    console.log(`\n📊 Demandes restantes: ${demandesRestantes.length}`);
    
    for (const demande of demandesRestantes) {
      console.log(`   ✅ ${demande.type} - ${demande.etudiant?.prenom} ${demande.etudiant?.nom} (${demande.statut})`);
    }

    await mongoose.disconnect();
    console.log("\n✅ Nettoyage terminé !");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error.stack);
  }
}

cleanDemandes();