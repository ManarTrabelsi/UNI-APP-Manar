/**
 * Script de diagnostic complet du système
 * Vérifie: enseignants, étudiants, modules, cours, devoirs, relations
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Enseignement = require('./src/models/Enseignement');
const ECUE = require('./src/models/ECUE');
const UE = require('./src/models/UE');
const Cours = require('./src/models/Cours');
const Assignment = require('./src/models/Assignment');
const Inscription = require('./src/models/Inscription');
const Groupe = require('./src/models/Groupe');
const Niveau = require('./src/models/Niveau');

async function diagnostic() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 DIAGNOSTIC COMPLET DU SYSTÈME');
    console.log('═══════════════════════════════════════════════════════\n');

    // ========== 1. ENSEIGNANTS ==========
    console.log('👨‍🏫 1. ENSEIGNANTS');
    console.log('─────────────────────────────────────────────────────');
    const enseignants = await User.find({ role: 'enseignant', actif: true });
    console.log(`✅ ${enseignants.length} enseignant(s) actif(s)\n`);

    for (const ens of enseignants.slice(0, 3)) {
      console.log(`   📌 ${ens.nom} ${ens.prenom} (${ens.email})`);
      
      // Ses enseignements
      const enseignements = await Enseignement.find({
        enseignant: ens._id,
        actif: true
      }).populate('ecue');
      
      console.log(`      → ${enseignements.length} enseignement(s) assigné(s)`);
      
      if (enseignements.length > 0) {
        enseignements.slice(0, 3).forEach(e => {
          if (e.ecue) {
            console.log(`         • ${e.ecue.codeECUE} - ${e.ecue.nom}`);
          }
        });
      }
      
      // Ses cours déposés
      const coursDeposes = await Cours.find({ enseignant: ens._id });
      console.log(`      → ${coursDeposes.length} cours déposé(s)`);
      
      // Ses devoirs créés
      const devoirsCrees = await Assignment.find({ enseignant: ens._id });
      console.log(`      → ${devoirsCrees.length} devoir(s) créé(s)\n`);
    }

    // ========== 2. ÉTUDIANTS ==========
    console.log('\n👨‍🎓 2. ÉTUDIANTS');
    console.log('─────────────────────────────────────────────────────');
    const etudiants = await User.find({ role: 'etudiant', actif: true });
    console.log(`✅ ${etudiants.length} étudiant(s) actif(s)\n`);

    for (const etu of etudiants.slice(0, 3)) {
      console.log(`   📌 ${etu.nom} ${etu.prenom} (${etu.email})`);
      
      // Son inscription
      const inscription = await Inscription.findOne({
        etudiant: etu._id,
        actif: true
      }).populate('groupe');
      
      if (inscription && inscription.groupe) {
        console.log(`      → Groupe: ${inscription.groupe.nom}`);
        console.log(`      → Groupe ID: ${inscription.groupe._id}`);
      } else {
        console.log(`      ⚠️ Aucune inscription active`);
      }
      console.log('');
    }

    // ========== 3. MODULES (ECUE) ==========
    console.log('\n📚 3. MODULES (ECUE)');
    console.log('─────────────────────────────────────────────────────');
    const modules = await ECUE.find({ actif: true });
    console.log(`✅ ${modules.length} module(s) actif(s)\n`);
    
    console.log('   Exemples:');
    modules.slice(0, 5).forEach(m => {
      console.log(`   • ${m.codeECUE} - ${m.nom}`);
    });

    // ========== 4. COURS ==========
    console.log('\n\n📖 4. COURS DÉPOSÉS');
    console.log('─────────────────────────────────────────────────────');
    const cours = await Cours.find({}).populate('enseignant', 'nom prenom').populate('ecue', 'codeECUE nom');
    console.log(`✅ ${cours.length} cours déposé(s)\n`);

    if (cours.length > 0) {
      console.log('   Exemples:');
      cours.slice(0, 5).forEach(c => {
        console.log(`   • ${c.titre}`);
        console.log(`     ECUE: ${c.ecue?.codeECUE || 'N/A'}`);
        console.log(`     Enseignant: ${c.enseignant?.nom || 'N/A'} ${c.enseignant?.prenom || ''}`);
        console.log(`     Fichier: ${c.fichierSupport ? '✓' : '✗'}`);
        console.log('');
      });
    } else {
      console.log('   ⚠️ Aucun cours déposé');
    }

    // ========== 5. DEVOIRS ==========
    console.log('\n📝 5. DEVOIRS CRÉÉS');
    console.log('─────────────────────────────────────────────────────');
    const devoirs = await Assignment.find({}).populate('enseignant', 'nom prenom').populate('ecue', 'codeECUE nom');
    console.log(`✅ ${devoirs.length} devoir(s) créé(s)\n`);

    if (devoirs.length > 0) {
      console.log('   Exemples:');
      devoirs.slice(0, 5).forEach(d => {
        console.log(`   • ${d.titre}`);
        console.log(`     ECUE: ${d.ecue?.codeECUE || 'N/A'}`);
        console.log(`     Enseignant: ${d.enseignant?.nom || 'N/A'} ${d.enseignant?.prenom || ''}`);
        console.log(`     Date limite: ${d.dateLimite ? new Date(d.dateLimite).toLocaleDateString('fr-FR') : 'N/A'}`);
        console.log('');
      });
    } else {
      console.log('   ⚠️ Aucun devoir créé');
    }

    // ========== 6. GROUPES ==========
    console.log('\n👥 6. GROUPES');
    console.log('─────────────────────────────────────────────────────');
    const groupes = await Groupe.find({ actif: true }).populate('niveau');
    console.log(`✅ ${groupes.length} groupe(s) actif(s)\n`);

    for (const groupe of groupes.slice(0, 5)) {
      console.log(`   • ${groupe.nom}`);
      console.log(`     Niveau: ${groupe.niveau?.nom || 'N/A'}`);
      
      // Étudiants dans ce groupe
      const etudiantsGroupe = await Inscription.countDocuments({
        groupe: groupe._id,
        actif: true
      });
      console.log(`     Étudiants: ${etudiantsGroupe}`);
      console.log('');
    }

    // ========== 7. PROBLÈMES DÉTECTÉS ==========
    console.log('\n⚠️  7. PROBLÈMES DÉTECTÉS');
    console.log('─────────────────────────────────────────────────────\n');

    let problemes = 0;

    // Problème 1: Enseignants sans modules
    const enseignantsSansModules = await Promise.all(
      enseignants.map(async (ens) => {
        const count = await Enseignement.countDocuments({
          enseignant: ens._id,
          actif: true
        });
        return count === 0 ? ens : null;
      })
    );
    const sansMod = enseignantsSansModules.filter(e => e !== null);
    
    if (sansMod.length > 0) {
      problemes++;
      console.log(`   ❌ ${sansMod.length} enseignant(s) sans modules assignés:`);
      sansMod.forEach(e => console.log(`      • ${e.nom} ${e.prenom}`));
      console.log('');
    }

    // Problème 2: Étudiants sans groupe
    const etudiantsSansGroupe = await Promise.all(
      etudiants.map(async (etu) => {
        const inscription = await Inscription.findOne({
          etudiant: etu._id,
          actif: true
        });
        return !inscription ? etu : null;
      })
    );
    const sansGroupe = etudiantsSansGroupe.filter(e => e !== null);
    
    if (sansGroupe.length > 0) {
      problemes++;
      console.log(`   ❌ ${sansGroupe.length} étudiant(s) sans groupe:`);
      sansGroupe.slice(0, 5).forEach(e => console.log(`      • ${e.nom} ${e.prenom}`));
      console.log('');
    }

    // Problème 3: Cours sans ECUE
    const coursSansECUE = await Cours.countDocuments({ ecue: null });
    if (coursSansECUE > 0) {
      problemes++;
      console.log(`   ❌ ${coursSansECUE} cours sans module (ECUE) assigné\n`);
    }

    // Problème 4: Devoirs sans ECUE
    const devoirsSansECUE = await Assignment.countDocuments({ ecue: null });
    if (devoirsSansECUE > 0) {
      problemes++;
      console.log(`   ❌ ${devoirsSansECUE} devoir(s) sans module (ECUE) assigné\n`);
    }

    if (problemes === 0) {
      console.log('   ✅ Aucun problème détecté\n');
    }

    // ========== 8. RECOMMANDATIONS ==========
    console.log('\n💡 8. RECOMMANDATIONS');
    console.log('─────────────────────────────────────────────────────\n');

    if (sansMod.length > 0) {
      console.log('   📌 Affecter des modules aux enseignants:');
      console.log('      → Utiliser l\'API: POST /api/scolarite/affecter-modules');
      console.log('      → Ou exécuter un script de seed\n');
    }

    if (sansGroupe.length > 0) {
      console.log('   📌 Inscrire les étudiants dans des groupes:');
      console.log('      → Vérifier les inscriptions');
      console.log('      → Exécuter: node seed.js\n');
    }

    if (cours.length === 0) {
      console.log('   📌 Aucun cours déposé:');
      console.log('      → Les enseignants doivent déposer des cours');
      console.log('      → Via l\'interface enseignant\n');
    }

    if (devoirs.length === 0) {
      console.log('   📌 Aucun devoir créé:');
      console.log('      → Les enseignants doivent créer des devoirs');
      console.log('      → Via l\'interface enseignant\n');
    }

    // ========== 9. TEST API SIMULATION ==========
    console.log('\n🧪 9. SIMULATION APPELS API');
    console.log('─────────────────────────────────────────────────────\n');

    if (enseignants.length > 0) {
      const ens = enseignants[0];
      console.log(`   Test: GET /api/enseignant/mes-modules`);
      console.log(`   Enseignant: ${ens.nom} ${ens.prenom}\n`);
      
      const enseignements = await Enseignement.find({
        enseignant: ens._id,
        actif: true
      }).populate('ecue');
      
      const modules = enseignements
        .map(e => e.ecue)
        .filter(e => e && e.actif === true);
      
      console.log(`   Résultat: ${modules.length} module(s)`);
      if (modules.length > 0) {
        modules.forEach(m => console.log(`      • ${m.codeECUE} - ${m.nom}`));
      } else {
        console.log('      ⚠️ Aucun module (enseignant ne verra rien)');
      }
      console.log('');
    }

    if (etudiants.length > 0) {
      const etu = etudiants[0];
      console.log(`   Test: GET /api/cours/mes-cours`);
      console.log(`   Étudiant: ${etu.nom} ${etu.prenom}\n`);
      
      const inscription = await Inscription.findOne({
        etudiant: etu._id,
        actif: true
      }).populate('groupe');
      
      if (inscription && inscription.groupe) {
        console.log(`   Groupe: ${inscription.groupe.nom}`);
        
        // Simuler la récupération des cours
        // (logique simplifiée, voir cours.routes.js pour la vraie)
        const coursEtudiant = await Cours.find({}).populate('ecue');
        console.log(`   Résultat: ${coursEtudiant.length} cours disponible(s)`);
        
        if (coursEtudiant.length === 0) {
          console.log('      ⚠️ Aucun cours (étudiant ne verra rien)');
        }
      } else {
        console.log('   ⚠️ Pas de groupe → Aucun cours ne sera retourné');
      }
      console.log('');
    }

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('✅ DIAGNOSTIC TERMINÉ');
    console.log('═══════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

diagnostic();
