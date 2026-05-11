/**
 * Script pour corriger le problème d'index unique sur cin
 * Supprime l'ancien index et le recrée en sparse
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function fixCinIndex() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    console.log('🔍 Vérification des index existants...\n');
    const indexes = await usersCollection.indexes();
    
    console.log('Index actuels:');
    indexes.forEach(index => {
      console.log(`  - ${index.name}:`, JSON.stringify(index.key));
    });
    console.log();

    // Vérifier si l'index cin_1 existe
    const cinIndex = indexes.find(idx => idx.name === 'cin_1');
    
    if (cinIndex) {
      console.log('🔧 Suppression de l\'ancien index cin_1...');
      await usersCollection.dropIndex('cin_1');
      console.log('✅ Index supprimé\n');
    }

    console.log('🔧 Création du nouvel index sparse sur cin...');
    await usersCollection.createIndex(
      { cin: 1 }, 
      { unique: true, sparse: true, name: 'cin_1' }
    );
    console.log('✅ Index sparse créé\n');

    console.log('🔍 Vérification des nouveaux index...\n');
    const newIndexes = await usersCollection.indexes();
    const newCinIndex = newIndexes.find(idx => idx.name === 'cin_1');
    
    if (newCinIndex) {
      console.log('✅ Index cin_1 configuré:');
      console.log('   Key:', JSON.stringify(newCinIndex.key));
      console.log('   Unique:', newCinIndex.unique);
      console.log('   Sparse:', newCinIndex.sparse);
      console.log();
    }

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ CORRECTION TERMINÉE');
    console.log('═══════════════════════════════════════════════════════\n');
    console.log('💡 Vous pouvez maintenant créer des utilisateurs sans CIN\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

fixCinIndex();
