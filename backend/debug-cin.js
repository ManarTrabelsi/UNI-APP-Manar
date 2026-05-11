/**
 * Script de debug pour comprendre le problème cin
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function debugCin() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Compter tous les utilisateurs
    const totalUsers = await usersCollection.countDocuments();
    console.log(`📊 Total utilisateurs: ${totalUsers}\n`);

    // Compter ceux avec cin: null
    const withNullCin = await usersCollection.countDocuments({ cin: null });
    console.log(`   Avec cin: null: ${withNullCin}`);

    // Compter ceux avec cin existant
    const withCin = await usersCollection.countDocuments({ cin: { $exists: true, $ne: null } });
    console.log(`   Avec cin (non-null): ${withCin}`);

    // Compter ceux sans le champ cin
    const withoutCin = await usersCollection.countDocuments({ cin: { $exists: false } });
    console.log(`   Sans champ cin: ${withoutCin}\n`);

    // Afficher quelques exemples
    console.log('📋 Exemples d\'utilisateurs:\n');
    
    const examples = await usersCollection.find({}).limit(3).toArray();
    examples.forEach((user, i) => {
      console.log(`   ${i + 1}. ${user.nom} ${user.prenom}`);
      console.log(`      cin: ${JSON.stringify(user.cin)}`);
      console.log(`      cin exists: ${user.hasOwnProperty('cin')}`);
      console.log();
    });

    // Tenter de supprimer cin: null d'un seul document
    console.log('🧪 Test: Suppression cin sur 1 document...\n');
    const oneUser = await usersCollection.findOne({ cin: null });
    if (oneUser) {
      console.log(`   Document trouvé: ${oneUser.nom} ${oneUser.prenom}`);
      console.log(`   cin avant: ${JSON.stringify(oneUser.cin)}`);
      
      const updateResult = await usersCollection.updateOne(
        { _id: oneUser._id },
        { $unset: { cin: "" } }
      );
      
      console.log(`   Résultat: matchedCount=${updateResult.matchedCount}, modifiedCount=${updateResult.modifiedCount}`);
      
      const afterUpdate = await usersCollection.findOne({ _id: oneUser._id });
      console.log(`   cin après: ${JSON.stringify(afterUpdate.cin)}`);
      console.log(`   cin exists après: ${afterUpdate.hasOwnProperty('cin')}\n`);
    }

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

debugCin();
