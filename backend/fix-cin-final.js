/**
 * Solution finale pour le problème CIN
 * L'index sparse doit ignorer les documents sans le champ cin
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function fixCinFinal() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    console.log('═══════════════════════════════════════════════════════');
    console.log('DIAGNOSTIC');
    console.log('═══════════════════════════════════════════════════════\n');

    const totalUsers = await usersCollection.countDocuments();
    const withCinField = await usersCollection.countDocuments({ cin: { $exists: true } });
    const withoutCinField = await usersCollection.countDocuments({ cin: { $exists: false } });
    
    console.log(`   Total utilisateurs: ${totalUsers}`);
    console.log(`   Avec champ cin: ${withCinField}`);
    console.log(`   Sans champ cin: ${withoutCinField}\n`);

    console.log('═══════════════════════════════════════════════════════');
    console.log('CORRECTION');
    console.log('═══════════════════════════════════════════════════════\n');

    // Lister tous les index
    console.log('📋 Index existants:');
    const indexes = await usersCollection.indexes();
    indexes.forEach(idx => {
      console.log(`   - ${idx.name}`);
    });
    console.log();

    // Supprimer l'index cin_1 s'il existe
    const cinIndexExists = indexes.some(idx => idx.name === 'cin_1');
    if (cinIndexExists) {
      console.log('🗑️  Suppression de l\'index cin_1...');
      await usersCollection.dropIndex('cin_1');
      console.log('✅ Index supprimé\n');
    } else {
      console.log('ℹ️  Aucun index cin_1 à supprimer\n');
    }

    // Créer le nouvel index sparse
    console.log('🔧 Création du nouvel index sparse...');
    console.log('   Options: { unique: true, sparse: true }');
    
    await usersCollection.createIndex(
      { cin: 1 },
      { 
        unique: true, 
        sparse: true,
        name: 'cin_1'
      }
    );
    
    console.log('✅ Index créé\n');

    // Vérification
    console.log('═══════════════════════════════════════════════════════');
    console.log('VÉRIFICATION');
    console.log('═══════════════════════════════════════════════════════\n');

    const newIndexes = await usersCollection.indexes();
    const newCinIndex = newIndexes.find(idx => idx.name === 'cin_1');
    
    if (newCinIndex) {
      console.log('✅ Index cin_1:');
      console.log('   Key:', JSON.stringify(newCinIndex.key));
      console.log('   Unique:', newCinIndex.unique);
      console.log('   Sparse:', newCinIndex.sparse);
      console.log();
    }

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ CORRECTION TERMINÉE');
    console.log('═══════════════════════════════════════════════════════\n');
    
    console.log('📝 Explication:');
    console.log('   Un index SPARSE ignore les documents où le champ n\'existe pas.');
    console.log('   Cela permet de créer plusieurs utilisateurs sans CIN.\n');
    
    console.log('⚠️  IMPORTANT:');
    console.log('   1. Redémarrez le serveur backend');
    console.log('   2. Testez la création d\'utilisateur sans CIN\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
    console.error('\n💡 Si l\'erreur persiste:');
    console.error('   1. Vérifiez que le serveur backend est arrêté');
    console.error('   2. Réessayez ce script');
    console.error('   3. Redémarrez le serveur\n');
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

fixCinFinal();
