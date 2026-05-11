/**
 * Script pour nettoyer les utilisateurs avec cin: null
 * Supprime le champ cin des documents où il vaut null
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function cleanCinNull() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    console.log('🔍 Recherche des utilisateurs avec cin: null...\n');
    const usersWithNullCin = await usersCollection.countDocuments({ cin: null });
    console.log(`   Trouvés: ${usersWithNullCin} utilisateurs\n`);

    if (usersWithNullCin > 0) {
      console.log('🧹 Suppression du champ cin pour ces utilisateurs...');
      
      const result = await usersCollection.updateMany(
        { cin: null },
        { $unset: { cin: "" } }
      );
      
      console.log(`✅ ${result.modifiedCount} documents modifiés\n`);
    } else {
      console.log('✅ Aucun utilisateur avec cin: null\n');
    }

    console.log('🔍 Vérification finale...');
    const remainingNullCin = await usersCollection.countDocuments({ cin: null });
    console.log(`   Utilisateurs avec cin: null: ${remainingNullCin}\n`);

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ NETTOYAGE TERMINÉ');
    console.log('═══════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

cleanCinNull();
