/**
 * Script de test: Vérifier pourquoi les cours/devoirs ne s'affichent pas côté étudiant
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Inscription = require('./src/models/Inscription');
const Cours = require('./src/models/Cours');
const Assignment = require('./src/models/Assignment');
const ECUE = require('./src/models/ECUE');
const UE = require('./src/models/UE');
const Groupe = require('./src/models/Groupe');

async function testCoursDevoirs() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('🔍 TEST COURS/DEVOIRS ÉTUDIANT');
    console.log('═══════════════════════════════════════════════════════\n');

    // 1. Trouver un étudiant
    const etudiant = await User.findOne({ role: 'etudiant', actif: true });
    if (!etudiant) {
      console.log('❌ Aucun étudiant trouvé\n');
      return;
    }

    console.log(`👨‍🎓 Étudiant: ${etudiant.nom} ${etudiant.prenom}`);
    console.log(`   Email: ${etudiant.email}\n`);

    // 2. Trouver son inscription
    const inscription = await Inscription.findOne({
      etudiant: etudiant._id,
      statut: 'active'
    }).populate({
      path: 'groupe',
      populate: { path: 'niveau' }
    });

    if (!inscription) {
      console.log('❌ Aucune inscription active\n');
      return;
    }

    console.log(`📝 Inscription:`);
    console.log(`   Groupe: ${inscription.groupe.nom}`);
    console.log(`   Niveau: ${inscription.groupe.niveau.nom}`);
    console.log(`   Statut: ${inscription.statut}\n`);

    const niveauId = inscription.groupe.niveau._id;

    // 3. Trouver les UE du niveau
    const ues = await UE.find({ niveau: niveauId, actif: true });
    console.log(`📚 UE du niveau: ${ues.length}\n`);

    // 4. Trouver les ECUE
    let totalECUE = 0;
    let totalCours = 0;
    let totalDevoirs = 0;

    for (const ue of ues) {
      const ecues = await ECUE.find({ ue: ue._id, actif: true });
      totalECUE += ecues.length;

      for (const ecue of ecues) {
        const cours = await Cours.find({ ecue: ecue._id, visible: true });
        const devoirs = await Assignment.find({ ecue: ecue._id, actif: true });

        if (cours.length > 0 || devoirs.length > 0) {
          console.log(`📖 ${ecue.codeECUE} - ${ecue.nom}`);
          console.log(`   Cours: ${cours.length}`);
          console.log(`   Devoirs: ${devoirs.length}`);
        }

        totalCours += cours.length;
        totalDevoirs += devoirs.length;
      }
    }

    console.log(`\n📊 RÉSUMÉ:`);
    console.log(`   UE: ${ues.length}`);
    console.log(`   ECUE: ${totalECUE}`);
    console.log(`   Cours visibles: ${totalCours}`);
    console.log(`   Devoirs actifs: ${totalDevoirs}\n`);

    // 5. Vérifier tous les cours en base
    const tousLesCours = await Cours.countDocuments();
    const coursVisibles = await Cours.countDocuments({ visible: true });
    console.log(`📚 Cours en base:`);
    console.log(`   Total: ${tousLesCours}`);
    console.log(`   Visibles: ${coursVisibles}\n`);

    // 6. Vérifier tous les devoirs en base
    const tousLesDevoirs = await Assignment.countDocuments();
    const devoirsActifs = await Assignment.countDocuments({ actif: true });
    console.log(`📝 Devoirs en base:`);
    console.log(`   Total: ${tousLesDevoirs}`);
    console.log(`   Actifs: ${devoirsActifs}\n`);

    // 7. Diagnostic
    console.log('🔍 DIAGNOSTIC:\n');

    if (totalCours === 0 && coursVisibles > 0) {
      console.log('⚠️ PROBLÈME: Des cours existent mais ne sont pas liés au niveau de l\'étudiant');
      console.log('   Solution: Vérifier les relations ECUE → UE → Niveau\n');
    }

    if (totalDevoirs === 0 && devoirsActifs > 0) {
      console.log('⚠️ PROBLÈME: Des devoirs existent mais ne sont pas liés au niveau de l\'étudiant');
      console.log('   Solution: Vérifier les relations ECUE → UE → Niveau\n');
    }

    if (totalCours === 0 && coursVisibles === 0) {
      console.log('⚠️ PROBLÈME: Aucun cours visible en base');
      console.log('   Solution: Créer des cours ou rendre les cours existants visibles\n');
    }

    if (totalDevoirs === 0 && devoirsActifs === 0) {
      console.log('⚠️ PROBLÈME: Aucun devoir actif en base');
      console.log('   Solution: Créer des devoirs ou activer les devoirs existants\n');
    }

    if (totalCours > 0 && totalDevoirs > 0) {
      console.log('✅ Les cours et devoirs sont correctement liés au niveau de l\'étudiant\n');
      console.log('💡 Si l\'étudiant ne les voit pas dans l\'interface:');
      console.log('   1. Vérifier que l\'API /api/cours/mes-cours fonctionne');
      console.log('   2. Vérifier que l\'API /api/assignments/mes-devoirs fonctionne');
      console.log('   3. Vérifier les logs frontend (console F12)');
      console.log('   4. Vérifier que le token est bien envoyé\n');
    }

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ TEST TERMINÉ');
    console.log('═══════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

testCoursDevoirs();
