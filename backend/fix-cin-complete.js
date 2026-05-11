/**
 * Script complet pour corriger le problème CIN
 * 1. Supprimer l'index
 * 2. Nettoyer les cin: null
 * 3. Recréer l'index sparse
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function fixCinComplete() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // ÉTAPE 1: Supprimer l'index
    console.log('═══════════════════════════════════════════════════════');
    console.log('ÉTAPE 1: Suppression de l\'index cin_1');
    console.log('═══════════════════════════════════════════════════════\n');
    
    try {
      await usersCollection.dropIndex('cin_1');
      console.log('✅ Index cin_1 supprimé\n');
    } catch (error) {
      if (error.code === 27) {
        console.log('ℹ️  Index cin_1 n\'existe pas (déjà supprimé)\n');
      } else {
        throw error;
      }
    }

    // ÉTAPE 2: Nettoyer les cin: null
    console.log('═══════════════════════════════════════════════════════');
    console.log('ÉTAPE 2: Nettoyage des cin: null');
    console.log('═══════════════════════════════════════════════════════\n');
    
    const usersWithNullCin = await usersCollection.countDocuments({ cin: null });
    console.log(`   Utilisateurs avec cin: null: ${usersWithNullCin}`);
    
    if (usersWithNullCin > 0) {
      console.log('   Suppression du champ cin...');
      const result = await usersCollection.updateMany(
        { cin: null },
        { $unset: { cin: "" } }
      );
      console.log(`   ✅ ${result.modifiedCount} documents modifiés\n`);
    } else {
      console.log('   ✅ Aucun nettoyage nécessaire\n');
    }

    // Vérification
    const remaining = await usersCollection.countDocuments({ cin: null });
    console.log(`   Vérification: ${remaining} utilisateurs avec cin: null\n`);

    // ÉTAPE 3: Recréer l'index sparse
    console.log('═══════════════════════════════════════════════════════');
    console.log('ÉTAPE 3: Création de l\'index sparse');
    console.log('═══════════════════════════════════════════════════════\n');
    
    await usersCollection.createIndex(
      { cin: 1 }, 
      { unique: true, sparse: true, name: 'cin_1' }
    );
    console.log('✅ Index sparse créé\n');

    // Vérification finale
    const indexes = await usersCollection.indexes();
    const cinIndex = indexes.find(idx => idx.name === 'cin_1');
    
    if (cinIndex) {
      console.log('✅ Configuration de l\'index:');
      console.log('   Key:', JSON.stringify(cinIndex.key));
      console.log('   Unique:', cinIndex.unique);
      console.log('   Sparse:', cinIndex.sparse);
      console.log();
    }

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ CORRECTION COMPLÈTE TERMINÉE');
    console.log('═══════════════════════════════════════════════════════\n');
    console.log('💡 Vous pouvez maintenant créer des utilisateurs sans CIN\n');
    console.log('⚠️  IMPORTANT: Redémarrez le serveur backend!\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

fixCinComplete();
