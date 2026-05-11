/**
 * Vérification complète du flux de données
 * Admin → Enseignant → Étudiant
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Enseignement = require('./src/models/Enseignement');
const Inscription = require('./src/models/Inscription');
const Cours = require('./src/models/Cours');
const Assignment = require('./src/models/Assignment');
const ECUE = require('./src/models/ECUE');
const Groupe = require('./src/models/Groupe');

async function verifyCompleteFlow() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('🔍 VÉRIFICATION COMPLÈTE DU FLUX');
    console.log('═══════════════════════════════════════════════════════\n');

    // ========== 1. ENSEIGNANTS ==========
    console.log('👨‍🏫 1. ENSEIGNANTS ET LEURS MODULES');
    console.log('─────────────────────────────────────────────────────\n');

    const enseignants = await User.find({ role: 'enseignant', actif: true });

    for (const enseignant of enseignants) {
      const modules = await Enseignement.find({
        enseignant: enseignant._id,
        actif: true
      }).populate('ecue');

      console.log(`👤 ${enseignant.nom} ${enseignant.prenom}`);
      console.log(`   Email: ${enseignant.email}`);
      console.log(`   Modules (${modules.length}):`);
      
      modules.forEach((m, i) => {
        console.log(`      ${i + 1}. ${m.ecue.codeECUE} - ${m.ecue.nom}`);
      });
      console.log('');
    }

    // ========== 2. COURS ET DEVOIRS ==========
    console.log('\n📚 2. COURS ET DEVOIRS EXISTANTS');
    console.log('─────────────────────────────────────────────────────\n');

    const cours = await Cours.find()
      .populate('enseignant', 'nom prenom')
      .populate('ecue', 'codeECUE nom');

    console.log(`📖 Cours (${cours.length}):`);
    cours.forEach((c, i) => {
      console.log(`   ${i + 1}. "${c.titre}"`);
      console.log(`      Module: ${c.ecue.codeECUE} - ${c.ecue.nom}`);
      console.log(`      Enseignant: ${c.enseignant.nom} ${c.enseignant.prenom}`);
      console.log(`      Fichier: ${c.fichier ? '✅' : '❌'}`);
      console.log('');
    });

    const assignments = await Assignment.find()
      .populate('enseignant', 'nom prenom')
      .populate('ecue', 'codeECUE nom');

    console.log(`📝 Devoirs (${assignments.length}):`);
    assignments.forEach((a, i) => {
      console.log(`   ${i + 1}. "${a.titre}"`);
      console.log(`      Module: ${a.ecue.codeECUE} - ${a.ecue.nom}`);
      console.log(`      Enseignant: ${a.enseignant.nom} ${a.enseignant.prenom}`);
      console.log(`      Date limite: ${a.dateLimite.toLocaleDateString()}`);
      console.log('');
    });

    // ========== 3. ÉTUDIANTS ==========
    console.log('\n👨‍🎓 3. ÉTUDIANTS ET LEURS INSCRIPTIONS');
    console.log('─────────────────────────────────────────────────────\n');

    const etudiants = await User.find({ role: 'etudiant', actif: true });

    for (const etudiant of etudiants) {
      const inscription = await Inscription.findOne({
        etudiant: etudiant._id,
        statut: 'active'
      }).populate('groupe');

      console.log(`👨‍🎓 ${etudiant.nom} ${etudiant.prenom}`);
      console.log(`   Email: ${etudiant.email}`);
      
      if (inscription) {
        console.log(`   Groupe: ${inscription.groupe.nom}`);
        console.log(`   Statut: ${inscription.statut}`);
      } else {
        console.log(`   ⚠️ Pas d'inscription active`);
      }
      console.log('');
    }

    // ========== 4. VÉRIFICATION FLUX COMPLET ==========
    console.log('\n✅ 4. VÉRIFICATION FLUX COMPLET');
    console.log('─────────────────────────────────────────────────────\n');

    // Pour chaque cours, vérifier si l'enseignant a le module
    console.log('📖 Vérification Cours → Enseignant → Module:');
    for (const c of cours) {
      const hasModule = await Enseignement.findOne({
        enseignant: c.enseignant._id,
        ecue: c.ecue._id,
        actif: true
      });

      const status = hasModule ? '✅' : '❌';
      console.log(`   ${status} "${c.titre}" (${c.ecue.codeECUE})`);
      console.log(`      Enseignant: ${c.enseignant.nom} ${c.enseignant.prenom}`);
      console.log(`      Module assigné: ${hasModule ? 'OUI' : 'NON'}`);
      console.log('');
    }

    // Pour chaque devoir, vérifier si l'enseignant a le module
    console.log('📝 Vérification Devoirs → Enseignant → Module:');
    for (const a of assignments) {
      const hasModule = await Enseignement.findOne({
        enseignant: a.enseignant._id,
        ecue: a.ecue._id,
        actif: true
      });

      const status = hasModule ? '✅' : '❌';
      console.log(`   ${status} "${a.titre}" (${a.ecue.codeECUE})`);
      console.log(`      Enseignant: ${a.enseignant.nom} ${a.enseignant.prenom}`);
      console.log(`      Module assigné: ${hasModule ? 'OUI' : 'NON'}`);
      console.log('');
    }

    // ========== 5. RÉSUMÉ ==========
    console.log('\n📊 5. RÉSUMÉ');
    console.log('─────────────────────────────────────────────────────\n');

    const totalEnseignants = enseignants.length;
    const totalModulesAssignes = await Enseignement.countDocuments({ actif: true });
    const totalEtudiants = etudiants.length;
    const totalInscriptions = await Inscription.countDocuments({ statut: 'active' });
    const totalCours = cours.length;
    const totalDevoirs = assignments.length;

    console.log(`   👨‍🏫 Enseignants: ${totalEnseignants}`);
    console.log(`   📚 Modules assignés: ${totalModulesAssignes}`);
    console.log(`   👨‍🎓 Étudiants: ${totalEtudiants}`);
    console.log(`   📝 Inscriptions actives: ${totalInscriptions}`);
    console.log(`   📖 Cours: ${totalCours}`);
    console.log(`   📝 Devoirs: ${totalDevoirs}`);

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('✅ VÉRIFICATION TERMINÉE');
    console.log('═══════════════════════════════════════════════════════\n');

    // Vérifier si tout est OK
    const coursOK = cours.every(async c => {
      const hasModule = await Enseignement.findOne({
        enseignant: c.enseignant._id,
        ecue: c.ecue._id,
        actif: true
      });
      return hasModule !== null;
    });

    const devoirsOK = assignments.every(async a => {
      const hasModule = await Enseignement.findOne({
        enseignant: a.enseignant._id,
        ecue: a.ecue._id,
        actif: true
      });
      return hasModule !== null;
    });

    if (totalInscriptions === totalEtudiants && totalModulesAssignes > 0) {
      console.log('🎉 Tout est configuré correctement!\n');
      console.log('💡 Prochaines étapes:');
      console.log('   1. Démarrer le backend: npm run dev');
      console.log('   2. Tester connexion enseignant');
      console.log('   3. Tester connexion étudiant\n');
    } else {
      console.log('⚠️ Quelques problèmes détectés:\n');
      if (totalInscriptions < totalEtudiants) {
        console.log('   - Certains étudiants ne sont pas inscrits');
      }
      if (totalModulesAssignes === 0) {
        console.log('   - Aucun module assigné aux enseignants');
      }
      console.log('');
    }

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

verifyCompleteFlow();
