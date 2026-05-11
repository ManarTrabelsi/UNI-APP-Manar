/**
 * Script de test du système de notifications
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const ECUE = require('./src/models/ECUE');
const Cours = require('./src/models/Cours');
const Assignment = require('./src/models/Assignment');
const Notification = require('./src/models/Notification');
const { notifierNouveauCours, notifierNouveauDevoir } = require('./src/services/notification.service');

async function testNotifications() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('🧪 TEST DU SYSTÈME DE NOTIFICATIONS');
    console.log('═══════════════════════════════════════════════════════\n');

    // ========== 1. VÉRIFIER LES DONNÉES ==========
    console.log('📊 1. VÉRIFICATION DES DONNÉES');
    console.log('─────────────────────────────────────────────────────\n');

    const enseignant = await User.findOne({ role: 'enseignant', email: 'mohamed.gharbi@issatso.rnu.tn' });
    const etudiants = await User.find({ role: 'etudiant', actif: true });
    const ecue = await ECUE.findOne({ codeECUE: 'INF102' });

    console.log(`👨‍🏫 Enseignant: ${enseignant?.nom} ${enseignant?.prenom}`);
    console.log(`👨‍🎓 Étudiants: ${etudiants.length}`);
    console.log(`📚 Module: ${ecue?.codeECUE} - ${ecue?.nom}\n`);

    if (!enseignant || !ecue || etudiants.length === 0) {
      console.log('❌ Données manquantes pour le test\n');
      return;
    }

    // ========== 2. CRÉER UN COURS DE TEST ==========
    console.log('📖 2. CRÉATION D\'UN COURS DE TEST');
    console.log('─────────────────────────────────────────────────────\n');

    const coursTest = await Cours.create({
      titre: `Test Notification Cours ${Date.now()}`,
      description: 'Cours de test pour vérifier les notifications',
      ecue: ecue._id,
      enseignant: enseignant._id,
      typeFichier: 'pdf',
      visible: true,
    });

    console.log(`✅ Cours créé: ${coursTest.titre}`);
    console.log(`   ID: ${coursTest._id}\n`);

    // Envoyer notification
    console.log('🔔 Envoi de la notification cours...');
    await notifierNouveauCours(null, coursTest);
    console.log('✅ Notification cours envoyée\n');

    // ========== 3. CRÉER UN DEVOIR DE TEST ==========
    console.log('📝 3. CRÉATION D\'UN DEVOIR DE TEST');
    console.log('─────────────────────────────────────────────────────\n');

    const devoirTest = await Assignment.create({
      titre: `Test Notification Devoir ${Date.now()}`,
      description: 'Devoir de test pour vérifier les notifications',
      ecue: ecue._id,
      enseignant: enseignant._id,
      dateLimite: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Dans 7 jours
      coefficient: 1,
      type: 'devoir',
      estObligatoire: true,
    });

    console.log(`✅ Devoir créé: ${devoirTest.titre}`);
    console.log(`   ID: ${devoirTest._id}\n`);

    // Envoyer notification
    console.log('🔔 Envoi de la notification devoir...');
    await notifierNouveauDevoir(null, devoirTest);
    console.log('✅ Notification devoir envoyée\n');

    // ========== 4. VÉRIFIER LES NOTIFICATIONS ==========
    console.log('✅ 4. VÉRIFICATION DES NOTIFICATIONS');
    console.log('─────────────────────────────────────────────────────\n');

    for (const etudiant of etudiants) {
      const notifications = await Notification.find({
        destinataire: etudiant._id,
      }).sort({ createdAt: -1 }).limit(5);

      console.log(`👨‍🎓 ${etudiant.nom} ${etudiant.prenom}:`);
      console.log(`   Total notifications: ${notifications.length}`);
      
      if (notifications.length > 0) {
        console.log('   Dernières notifications:');
        notifications.forEach((n, i) => {
          const icon = n.type === 'cours' ? '📖' : '📝';
          const status = n.lu ? '✓' : '○';
          console.log(`      ${i + 1}. ${icon} ${status} ${n.titre}`);
        });
      }
      console.log('');
    }

    // ========== 5. STATISTIQUES ==========
    console.log('\n📊 5. STATISTIQUES');
    console.log('─────────────────────────────────────────────────────\n');

    const totalNotifications = await Notification.countDocuments();
    const notificationsNonLues = await Notification.countDocuments({ lu: false });
    const notificationsCours = await Notification.countDocuments({ type: 'cours' });
    const notificationsDevoirs = await Notification.countDocuments({ type: 'devoir' });

    console.log(`   Total notifications: ${totalNotifications}`);
    console.log(`   Non lues: ${notificationsNonLues}`);
    console.log(`   Cours: ${notificationsCours}`);
    console.log(`   Devoirs: ${notificationsDevoirs}`);

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('✅ TEST TERMINÉ');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('💡 Prochaines étapes:');
    console.log('   1. Démarrer le backend: npm run dev');
    console.log('   2. Se connecter en tant qu\'étudiant');
    console.log('   3. Vérifier les notifications dans l\'interface\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

testNotifications();
