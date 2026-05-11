/**
 * Script pour affecter INF102 à Gharbi Mohamed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Enseignement = require('./src/models/Enseignement');
const ECUE = require('./src/models/ECUE');
const User = require('./src/models/User');

async function assignINF102() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    // Trouver Gharbi Mohamed
    const gharbi = await User.findOne({ 
      email: 'mohamed.gharbi@issatso.rnu.tn' 
    });

    if (!gharbi) {
      console.log('❌ Gharbi Mohamed non trouvé');
      return;
    }

    console.log(`👤 Enseignant: ${gharbi.nom} ${gharbi.prenom}`);
    console.log(`   ID: ${gharbi._id}\n`);

    // Trouver INF102
    const inf102 = await ECUE.findOne({ codeECUE: 'INF102' });

    if (!inf102) {
      console.log('❌ Module INF102 non trouvé');
      return;
    }

    console.log(`📚 Module: ${inf102.codeECUE} - ${inf102.nom}`);
    console.log(`   ID: ${inf102._id}\n`);

    // Vérifier si déjà affecté
    const existant = await Enseignement.findOne({
      enseignant: gharbi._id,
      ecue: inf102._id,
      anneeUniversitaire: '2024-2025'
    });

    if (existant) {
      console.log('✓ INF102 déjà affecté à Gharbi Mohamed\n');
    } else {
      // Affecter
      await Enseignement.create({
        enseignant: gharbi._id,
        ecue: inf102._id,
        anneeUniversitaire: '2024-2025',
        actif: true
      });

      console.log('✅ INF102 affecté à Gharbi Mohamed\n');
    }

    // Vérifier le total
    const total = await Enseignement.countDocuments({
      enseignant: gharbi._id,
      actif: true
    });

    console.log(`📊 Total modules de Gharbi Mohamed: ${total}\n`);

    // Lister tous ses modules
    const modules = await Enseignement.find({
      enseignant: gharbi._id,
      actif: true
    }).populate('ecue');

    console.log('📋 Liste des modules:');
    modules.forEach((m, i) => {
      console.log(`   ${i + 1}. ${m.ecue.codeECUE} - ${m.ecue.nom}`);
    });

    console.log('\n✅ Affectation terminée!\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

assignINF102();
