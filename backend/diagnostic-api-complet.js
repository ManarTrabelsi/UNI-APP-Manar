/**
 * Diagnostic complet des APIs
 * Teste toutes les routes pour identifier les problèmes
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Enseignement = require('./src/models/Enseignement');
const Inscription = require('./src/models/Inscription');
const Cours = require('./src/models/Cours');
const Assignment = require('./src/models/Assignment');
const ECUE = require('./src/models/ECUE');
const UE = require('./src/models/UE');

async function diagnosticAPI() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('🔍 DIAGNOSTIC COMPLET DES APIs');
    console.log('═══════════════════════════════════════════════════════\n');

    // ========== 1. TEST API ENSEIGNANT - MES MODULES ==========
    console.log('👨‍🏫 1. API ENSEIGNANT - /api/enseignant/mes-modules');
    console.log('─────────────────────────────────────────────────────\n');

    const enseignant = await User.findOne({ 
      email: 'mohamed.gharbi@issatso.rnu.tn' 
    });

    if (!enseignant) {
      console.log('❌ Enseignant non trouvé\n');
      return;
    }

    console.log(`👤 Enseignant: ${enseignant.nom} ${enseignant.prenom}`);
    console.log(`   ID: ${enseignant._id}\n`);

    // Simuler la requête API
    const enseignements = await Enseignement.find({
      enseignant: enseignant._id,
      actif: true
    }).populate("ecue");

    const modules = enseignements
      .map(e => e.ecue)
      .filter(e => e && e.actif === true);

    console.log(`📊 Résultat API:`);
    console.log(`   Enseignements trouvés: ${enseignements.length}`);
    console.log(`   Modules actifs: ${modules.length}\n`);

    if (modules.length > 0) {
      console.log('📚 Modules retournés:');
      modules.forEach((m, i) => {
        console.log(`   ${i + 1}. ${m.codeECUE} - ${m.nom}`);
      });
      console.log('');
    }

    // ========== 2. TEST API ÉTUDIANT - MES COURS ==========
    console.log('\n👨‍🎓 2. API ÉTUDIANT - /api/cours/mes-cours');
    console.log('─────────────────────────────────────────────────────\n');

    const etudiant = await User.findOne({ 
      email: 'manel.zoghlami@issatso.rnu.tn' 
    });

    if (!etudiant) {
      console.log('❌ Étudiant non trouvé\n');
      return;
    }

    console.log(`👨‍🎓 Étudiant: ${etudiant.nom} ${etudiant.prenom}`);
    console.log(`   ID: ${etudiant._id}\n`);

    // Trouver l'inscription
    const inscription = await Inscription.findOne({
      etudiant: etudiant._id,
      statut: "active",
    }).populate({
      path: "groupe",
      populate: { path: "niveau" },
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

    // Récupérer les UE du niveau
    const ues = await UE.find({ niveau: niveauId, actif: true }).sort({
      semestre: 1,
      codeUE: 1,
    });

    console.log(`📚 UEs du niveau: ${ues.length}\n`);

    let totalCours = 0;
    const result = [];

    for (const ue of ues) {
      const ecues = await ECUE.find({ ue: ue._id, actif: true }).sort({
        codeECUE: 1,
      });

      for (const ecue of ecues) {
        const cours = await Cours.find({ ecue: ecue._id, visible: true })
          .populate("enseignant", "nom prenom email")
          .sort({ createdAt: -1 });

        if (cours.length > 0) {
          totalCours += cours.length;
          result.push({
            ue: ue.nom,
            ecue: ecue.nom,
            cours: cours.length
          });
        }
      }
    }

    console.log(`📊 Résultat API:`);
    console.log(`   Total cours visibles: ${totalCours}\n`);

    if (result.length > 0) {
      console.log('📖 Cours par module:');
      result.forEach((r, i) => {
        console.log(`   ${i + 1}. ${r.ecue} (${r.ue}): ${r.cours} cours`);
      });
      console.log('');
    } else {
      console.log('⚠️ Aucun cours trouvé pour cet étudiant\n');
    }

    // ========== 3. TEST API ÉTUDIANT - MES DEVOIRS ==========
    console.log('\n📝 3. API ÉTUDIANT - /api/assignments/mes-devoirs');
    console.log('─────────────────────────────────────────────────────\n');

    // Récupérer tous les ECUE du niveau (méthode corrigée)
    const UE = require("./src/models/UE");
    const uesNiveau = await UE.find({ niveau: niveauId, actif: true });
    const ueIds = uesNiveau.map(u => u._id);
    const ecues = await ECUE.find({ ue: { $in: ueIds }, actif: true });
    const ecueIds = ecues.map(e => e._id);

    console.log(`📚 ECUEs du niveau: ${ecueIds.length}\n`);

    // Récupérer les devoirs
    const assignments = await Assignment.find({
      ecue: { $in: ecueIds },
      actif: true,
      dateLimite: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    })
      .populate("ecue", "codeECUE nom")
      .populate("enseignant", "nom prenom")
      .sort({ dateLimite: 1 });

    console.log(`📊 Résultat API:`);
    console.log(`   Total devoirs: ${assignments.length}\n`);

    if (assignments.length > 0) {
      console.log('📝 Devoirs trouvés:');
      assignments.forEach((a, i) => {
        const dateLimite = new Date(a.dateLimite).toLocaleDateString('fr-FR');
        console.log(`   ${i + 1}. "${a.titre}" (${a.ecue.codeECUE})`);
        console.log(`      Date limite: ${dateLimite}`);
        console.log(`      Enseignant: ${a.enseignant.nom} ${a.enseignant.prenom}`);
      });
      console.log('');
    } else {
      console.log('⚠️ Aucun devoir trouvé pour cet étudiant\n');
    }

    // ========== 4. DIAGNOSTIC DES PROBLÈMES ==========
    console.log('\n🔍 4. DIAGNOSTIC DES PROBLÈMES POTENTIELS');
    console.log('─────────────────────────────────────────────────────\n');

    const problemes = [];

    // Vérifier les modules de l'enseignant
    if (modules.length === 0) {
      problemes.push('❌ L\'enseignant n\'a aucun module assigné');
    } else {
      console.log(`✅ Enseignant a ${modules.length} modules`);
    }

    // Vérifier l'inscription de l'étudiant
    if (!inscription) {
      problemes.push('❌ L\'étudiant n\'a pas d\'inscription active');
    } else {
      console.log(`✅ Étudiant inscrit dans ${inscription.groupe.nom}`);
    }

    // Vérifier les cours
    if (totalCours === 0) {
      problemes.push('⚠️ Aucun cours visible pour l\'étudiant');
      
      // Vérifier pourquoi
      const coursTotal = await Cours.countDocuments();
      const coursVisibles = await Cours.countDocuments({ visible: true });
      
      console.log(`   Total cours en base: ${coursTotal}`);
      console.log(`   Cours visibles: ${coursVisibles}`);
      
      if (coursTotal > 0 && coursVisibles === 0) {
        problemes.push('❌ Des cours existent mais aucun n\'est visible');
      }
    } else {
      console.log(`✅ ${totalCours} cours disponibles pour l'étudiant`);
    }

    // Vérifier les devoirs
    if (assignments.length === 0) {
      problemes.push('⚠️ Aucun devoir pour l\'étudiant');
      
      const devoirsTotal = await Assignment.countDocuments();
      const devoirsActifs = await Assignment.countDocuments({ actif: true });
      
      console.log(`   Total devoirs en base: ${devoirsTotal}`);
      console.log(`   Devoirs actifs: ${devoirsActifs}`);
    } else {
      console.log(`✅ ${assignments.length} devoirs disponibles pour l'étudiant`);
    }

    console.log('');

    // ========== 5. RÉSUMÉ ==========
    console.log('\n📊 5. RÉSUMÉ');
    console.log('─────────────────────────────────────────────────────\n');

    if (problemes.length === 0) {
      console.log('✅ TOUT FONCTIONNE CORRECTEMENT!\n');
      console.log('Si les données ne s\'affichent pas dans le frontend:');
      console.log('   1. Vérifier que le backend est démarré');
      console.log('   2. Vérifier les logs de la console frontend');
      console.log('   3. Vérifier les requêtes dans l\'onglet Network');
      console.log('   4. Vérifier que le token est bien envoyé');
      console.log('   5. Vider le cache du navigateur (Ctrl+Shift+R)');
    } else {
      console.log('⚠️ PROBLÈMES DÉTECTÉS:\n');
      problemes.forEach((p, i) => {
        console.log(`   ${i + 1}. ${p}`);
      });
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

diagnosticAPI();
