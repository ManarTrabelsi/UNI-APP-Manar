/**
 * Script de test final: Vérifier les 2 corrections
 * 1. Création d'utilisateur
 * 2. Visibilité cours/devoirs étudiant
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Inscription = require('./src/models/Inscription');
const Cours = require('./src/models/Cours');
const Assignment = require('./src/models/Assignment');
const ECUE = require('./src/models/ECUE');
const UE = require('./src/models/UE');

async function testFinal() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('🧪 TEST 1: CRÉATION D\'UTILISATEUR');
    console.log('═══════════════════════════════════════════════════════\n');

    // Générer un email unique
    const timestamp = Date.now();
    const testEmail = `test.user.${timestamp}@test.com`;
    
    console.log('📝 Création d\'un utilisateur de test...');
    console.log(`   Email: ${testEmail}`);
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash('password123', 12);
    
    // Créer l'utilisateur
    const newUser = await User.create({
      nom: 'Test',
      prenom: 'User',
      email: testEmail,
      motDePasse: hashedPassword,
      role: 'etudiant',
      actif: true
    });
    
    console.log('✅ Utilisateur créé avec ID:', newUser._id);
    
    // Vérifier en base
    const verification = await User.findById(newUser._id);
    if (verification) {
      console.log('✅ Vérification: Utilisateur existe en base');
    } else {
      console.log('❌ ERREUR: Utilisateur non trouvé en base');
    }
    
    // Tester la connexion
    const userWithPassword = await User.findOne({ email: testEmail }).select('+motDePasse');
    const passwordMatch = await bcrypt.compare('password123', userWithPassword.motDePasse);
    
    if (passwordMatch) {
      console.log('✅ Test connexion: Mot de passe correct');
    } else {
      console.log('❌ ERREUR: Mot de passe incorrect');
    }
    
    // Nettoyer
    await User.findByIdAndDelete(newUser._id);
    console.log('🧹 Utilisateur de test supprimé\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('🧪 TEST 2: VISIBILITÉ COURS/DEVOIRS ÉTUDIANT');
    console.log('═══════════════════════════════════════════════════════\n');

    // Trouver un étudiant
    const etudiant = await User.findOne({ role: 'etudiant', actif: true });
    if (!etudiant) {
      console.log('❌ Aucun étudiant trouvé\n');
      return;
    }

    console.log(`👨‍🎓 Étudiant: ${etudiant.nom} ${etudiant.prenom}`);
    console.log(`   Email: ${etudiant.email}\n`);

    // Trouver son inscription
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
    console.log(`   Niveau: ${inscription.groupe.niveau.nom}\n`);

    const niveauId = inscription.groupe.niveau._id;

    // MÉTHODE CORRIGÉE: Récupérer les cours
    console.log('🔍 Test méthode corrigée...\n');
    
    // 1. Récupérer les UE du niveau
    const ues = await UE.find({ niveau: niveauId, actif: true });
    console.log(`   UE trouvées: ${ues.length}`);
    
    const ueIds = ues.map(u => u._id);
    
    // 2. Récupérer les ECUE de ces UE
    const ecues = await ECUE.find({ ue: { $in: ueIds }, actif: true });
    console.log(`   ECUE trouvés: ${ecues.length}`);
    
    const ecueIds = ecues.map(e => e._id);
    
    // 3. Récupérer les cours
    const cours = await Cours.find({
      ecue: { $in: ecueIds },
      visible: true
    }).populate('enseignant', 'nom prenom')
      .populate('ecue', 'codeECUE nom');
    
    console.log(`   Cours visibles: ${cours.length}`);
    
    // 4. Récupérer les devoirs
    const devoirs = await Assignment.find({
      ecue: { $in: ecueIds },
      actif: true
    }).populate('enseignant', 'nom prenom')
      .populate('ecue', 'codeECUE nom');
    
    console.log(`   Devoirs actifs: ${devoirs.length}\n`);

    // Afficher quelques exemples
    if (cours.length > 0) {
      console.log('📚 Exemples de cours:');
      cours.slice(0, 3).forEach(c => {
        console.log(`   - ${c.titre} (${c.ecue?.codeECUE || 'N/A'})`);
      });
      console.log();
    }

    if (devoirs.length > 0) {
      console.log('📝 Exemples de devoirs:');
      devoirs.slice(0, 3).forEach(d => {
        console.log(`   - ${d.titre} (${d.ecue?.codeECUE || 'N/A'})`);
      });
      console.log();
    }

    // Diagnostic final
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 DIAGNOSTIC FINAL');
    console.log('═══════════════════════════════════════════════════════\n');

    if (cours.length === 0 && devoirs.length === 0) {
      console.log('⚠️ Aucun cours ni devoir trouvé pour cet étudiant\n');
      console.log('💡 Solutions possibles:');
      console.log('   1. Créer des cours/devoirs pour les ECUE du niveau');
      console.log('   2. Vérifier que les cours sont marqués "visible: true"');
      console.log('   3. Vérifier que les devoirs sont marqués "actif: true"');
      console.log('   4. Vérifier les relations: Cours/Devoir → ECUE → UE → Niveau\n');
    } else {
      console.log('✅ SUCCÈS: Les cours et devoirs sont correctement récupérés\n');
      console.log('💡 Si l\'étudiant ne les voit pas dans l\'interface:');
      console.log('   1. Vérifier les logs du navigateur (F12 → Console)');
      console.log('   2. Vérifier que le token JWT est bien envoyé');
      console.log('   3. Tester l\'API directement:');
      console.log('      GET /api/cours/mes-cours');
      console.log('      GET /api/assignments/mes-devoirs');
      console.log('   4. Vérifier que le frontend appelle les bonnes routes\n');
    }

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ TESTS TERMINÉS');
    console.log('═══════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

testFinal();
