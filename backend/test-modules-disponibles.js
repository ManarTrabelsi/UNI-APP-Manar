/**
 * Script pour vérifier les modules disponibles dans la base
 * Usage: node test-modules-disponibles.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const ECUE = require('./src/models/ECUE');
const UE = require('./src/models/UE');
const User = require('./src/models/User');
const Enseignement = require('./src/models/Enseignement');

async function testModulesDisponibles() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté à MongoDB\n');

    // 1. Vérifier les modules (ECUE) dans la base
    console.log('📚 Recherche de tous les modules (ECUE)...');
    const tousLesModules = await ECUE.find({}).populate('ue');
    console.log(`✅ ${tousLesModules.length} module(s) total dans la base\n`);

    if (tousLesModules.length === 0) {
      console.log('❌ Aucun module trouvé dans la base');
      console.log('💡 Exécutez: node seed.js pour créer des données de test\n');
    } else {
      console.log('📦 Liste des modules:');
      tousLesModules.forEach((module, index) => {
        console.log(`   ${index + 1}. ${module.codeECUE} - ${module.nom}`);
        console.log(`      ID: ${module._id}`);
        console.log(`      Actif: ${module.actif}`);
        console.log(`      UE: ${module.ue?.nom || 'N/A'}`);
        console.log('');
      });
    }

    // 2. Modules actifs uniquement
    console.log('✅ Recherche des modules actifs...');
    const modulesActifs = await ECUE.find({ actif: true }).populate('ue');
    console.log(`✅ ${modulesActifs.length} module(s) actif(s)\n`);

    // 3. Vérifier un enseignant
    console.log('👤 Recherche d\'un enseignant...');
    const enseignant = await User.findOne({ role: 'enseignant' });
    
    if (!enseignant) {
      console.log('❌ Aucun enseignant trouvé');
      console.log('💡 Exécutez: node seed.js\n');
    } else {
      console.log(`✅ Enseignant: ${enseignant.nom} ${enseignant.prenom}`);
      console.log(`   ID: ${enseignant._id}`);
      console.log(`   Email: ${enseignant.email}\n`);

      // 4. Vérifier ses enseignements
      console.log('📋 Recherche des enseignements assignés...');
      const enseignements = await Enseignement.find({
        enseignant: enseignant._id,
        actif: true
      }).populate('ecue');
      
      console.log(`✅ ${enseignements.length} enseignement(s) assigné(s)\n`);

      // 5. Simuler la logique de l'API
      console.log('🔄 Simulation de la logique API /mes-modules:');
      console.log('─────────────────────────────────────────────\n');
      
      let modulesARetourner = [];
      
      if (enseignements.length > 0) {
        console.log('✅ Enseignements trouvés → Retourner modules assignés');
        modulesARetourner = enseignements
          .map(e => e.ecue)
          .filter(e => e && e.actif === true);
      } else {
        console.log('⚠️ Aucun enseignement → Retourner TOUS les modules actifs');
        modulesARetourner = modulesActifs;
      }
      
      console.log(`\n📦 Modules qui seront retournés: ${modulesARetourner.length}`);
      modulesARetourner.forEach((module, index) => {
        console.log(`   ${index + 1}. ${module.codeECUE} - ${module.nom}`);
      });
      
      console.log('\n─────────────────────────────────────────────');
      console.log('📡 Réponse API simulée:');
      console.log(JSON.stringify(modulesARetourner.map(m => ({
        _id: m._id,
        codeECUE: m.codeECUE,
        nom: m.nom,
        coefficient: m.coefficient,
        cmHeures: m.cmHeures,
        tdHeures: m.tdHeures,
        tpHeures: m.tpHeures,
        actif: m.actif
      })), null, 2));
    }

    console.log('\n✅ Test terminé avec succès!');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Déconnecté de MongoDB');
  }
}

testModulesDisponibles();
