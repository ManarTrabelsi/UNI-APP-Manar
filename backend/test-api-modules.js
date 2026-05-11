/**
 * Script de test pour vérifier l'API des modules enseignant
 * Usage: node test-api-modules.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Enseignement = require('./src/models/Enseignement');
const ECUE = require('./src/models/ECUE');

async function testModulesAPI() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté à MongoDB\n');

    // 1. Trouver un enseignant
    console.log('👤 Recherche d\'un enseignant...');
    const enseignant = await User.findOne({ role: 'enseignant' });
    
    if (!enseignant) {
      console.log('❌ Aucun enseignant trouvé dans la base');
      console.log('💡 Exécutez: node seed.js');
      process.exit(1);
    }
    
    console.log('✅ Enseignant trouvé:');
    console.log(`   ID: ${enseignant._id}`);
    console.log(`   Nom: ${enseignant.nom} ${enseignant.prenom}`);
    console.log(`   Email: ${enseignant.email}\n`);

    // 2. Trouver ses enseignements
    console.log('📚 Recherche des enseignements...');
    const enseignements = await Enseignement.find({
      enseignant: enseignant._id,
      actif: true
    }).populate('ecue');
    
    console.log(`✅ ${enseignements.length} enseignement(s) trouvé(s)\n`);

    if (enseignements.length === 0) {
      console.log('❌ Aucun enseignement assigné à cet enseignant');
      console.log('💡 Exécutez: node seed.js');
      process.exit(1);
    }

    // 3. Extraire les modules (ECUE)
    console.log('📦 Modules (ECUE):');
    const modules = enseignements
      .map(e => e.ecue)
      .filter(e => e && e.actif === true);
    
    console.log(`✅ ${modules.length} module(s) actif(s)\n`);

    modules.forEach((module, index) => {
      console.log(`${index + 1}. ${module.codeECUE} - ${module.nom}`);
      console.log(`   ID: ${module._id}`);
      console.log(`   Coefficient: ${module.coefficient}`);
      console.log(`   CM: ${module.cmHeures}h | TD: ${module.tdHeures}h | TP: ${module.tpHeures}h`);
      console.log(`   Actif: ${module.actif}`);
      console.log('');
    });

    // 4. Simuler la réponse API
    console.log('📡 Simulation de la réponse API:');
    console.log('─────────────────────────────────');
    console.log(JSON.stringify(modules, null, 2));
    console.log('─────────────────────────────────\n');

    // 5. Vérifier le format
    console.log('✅ Vérifications:');
    console.log(`   ✓ Type: ${Array.isArray(modules) ? 'Array' : 'Object'}`);
    console.log(`   ✓ Longueur: ${modules.length}`);
    console.log(`   ✓ Premier élément a _id: ${modules[0]?._id ? 'Oui' : 'Non'}`);
    console.log(`   ✓ Premier élément a codeECUE: ${modules[0]?.codeECUE ? 'Oui' : 'Non'}`);
    console.log(`   ✓ Premier élément a nom: ${modules[0]?.nom ? 'Oui' : 'Non'}`);
    console.log('');

    console.log('✅ Test terminé avec succès!');
    console.log('💡 L\'API devrait renvoyer ces données');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Déconnecté de MongoDB');
  }
}

// Exécuter le test
testModulesAPI();
