/**
 * Script de correction automatique des données
 * Corrige: inscriptions étudiants, affectations enseignants
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Enseignement = require('./src/models/Enseignement');
const ECUE = require('./src/models/ECUE');
const Inscription = require('./src/models/Inscription');
const Groupe = require('./src/models/Groupe');
const AnneeUniversitaire = require('./src/models/AnneeUniversitaire');

async function fixData() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('🔧 CORRECTION AUTOMATIQUE DES DONNÉES');
    console.log('═══════════════════════════════════════════════════════\n');

    // Récupérer l'année universitaire active
    let annee = await AnneeUniversitaire.findOne({ actif: true });
    if (!annee) {
      annee = await AnneeUniversitaire.create({
        annee: '2024-2025',
        dateDebut: new Date('2024-09-01'),
        dateFin: new Date('2025-06-30'),
        actif: true
      });
      console.log('✅ Année universitaire créée: 2024-2025\n');
    }

    // ========== 1. INSCRIRE LES ÉTUDIANTS ==========
    console.log('👨‍🎓 1. INSCRIPTION DES ÉTUDIANTS');
    console.log('─────────────────────────────────────────────────────\n');

    const etudiants = await User.find({ role: 'etudiant', actif: true });
    const groupes = await Groupe.find({ actif: true });

    if (groupes.length === 0) {
      console.log('❌ Aucun groupe disponible\n');
    } else {
      let inscriptionsCreees = 0;
      
      for (const etudiant of etudiants) {
        // Vérifier si déjà inscrit
        const inscriptionExistante = await Inscription.findOne({
          etudiant: etudiant._id,
          actif: true
        });

        if (inscriptionExistante) {
          console.log(`   ✓ ${etudiant.nom} ${etudiant.prenom} - Déjà inscrit`);
          continue;
        }

        // Inscrire dans le premier groupe disponible
        const groupe = groupes[inscriptionsCreees % groupes.length];
        
        try {
          await Inscription.create({
            etudiant: etudiant._id,
            groupe: groupe._id,
            anneeUniversitaire: annee.annee,
            actif: true
          });

          console.log(`   ✅ ${etudiant.nom} ${etudiant.prenom} → ${groupe.nom}`);
          inscriptionsCreees++;
        } catch (error) {
          if (error.code === 11000) {
            console.log(`   ✓ ${etudiant.nom} ${etudiant.prenom} - Déjà inscrit (doublon)`);
          } else {
            throw error;
          }
        }
      }

      console.log(`\n   📊 ${inscriptionsCreees} inscription(s) créée(s)\n`);
    }

    // ========== 2. AFFECTER DES MODULES AUX ENSEIGNANTS ==========
    console.log('\n👨‍🏫 2. AFFECTATION DES MODULES AUX ENSEIGNANTS');
    console.log('─────────────────────────────────────────────────────\n');

    const enseignants = await User.find({ role: 'enseignant', actif: true });
    const modules = await ECUE.find({ actif: true }).limit(15); // Prendre 15 modules

    if (modules.length === 0) {
      console.log('❌ Aucun module disponible\n');
    } else {
      let affectationsCreees = 0;
      const modulesParEnseignant = Math.ceil(modules.length / enseignants.length);

      for (let i = 0; i < enseignants.length; i++) {
        const enseignant = enseignants[i];
        const debut = i * modulesParEnseignant;
        const fin = Math.min(debut + modulesParEnseignant, modules.length);
        const modulesEnseignant = modules.slice(debut, fin);

        console.log(`   👤 ${enseignant.nom} ${enseignant.prenom}:`);

        for (const module of modulesEnseignant) {
          // Vérifier si déjà affecté
          const existant = await Enseignement.findOne({
            enseignant: enseignant._id,
            ecue: module._id,
            anneeUniversitaire: annee.annee
          });

          if (existant) {
            console.log(`      ✓ ${module.codeECUE} - Déjà affecté`);
            continue;
          }

          await Enseignement.create({
            enseignant: enseignant._id,
            ecue: module._id,
            anneeUniversitaire: annee.annee,
            actif: true
          });

          console.log(`      ✅ ${module.codeECUE} - ${module.nom}`);
          affectationsCreees++;
        }
        console.log('');
      }

      console.log(`   📊 ${affectationsCreees} affectation(s) créée(s)\n`);
    }

    // ========== 3. VÉRIFICATION ==========
    console.log('\n✅ 3. VÉRIFICATION');
    console.log('─────────────────────────────────────────────────────\n');

    for (const enseignant of enseignants) {
      const count = await Enseignement.countDocuments({
        enseignant: enseignant._id,
        actif: true
      });
      console.log(`   👤 ${enseignant.nom} ${enseignant.prenom}: ${count} module(s)`);
    }

    console.log('');

    for (const etudiant of etudiants) {
      const inscription = await Inscription.findOne({
        etudiant: etudiant._id,
        actif: true
      }).populate('groupe');
      
      if (inscription) {
        console.log(`   👨‍🎓 ${etudiant.nom} ${etudiant.prenom}: ${inscription.groupe.nom}`);
      } else {
        console.log(`   👨‍🎓 ${etudiant.nom} ${etudiant.prenom}: ⚠️ Pas de groupe`);
      }
    }

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('✅ CORRECTION TERMINÉE');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('💡 Prochaines étapes:');
    console.log('   1. Redémarrer le backend: npm run dev');
    console.log('   2. Se connecter en tant qu\'enseignant');
    console.log('   3. Vérifier que les modules s\'affichent');
    console.log('   4. Se connecter en tant qu\'étudiant');
    console.log('   5. Vérifier que les cours/devoirs s\'affichent\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

fixData();
