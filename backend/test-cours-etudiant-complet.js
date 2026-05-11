/**
 * Test complet: Vérifier le flux cours enseignant → étudiant
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Inscription = require('./src/models/Inscription');
const Cours = require('./src/models/Cours');
const ECUE = require('./src/models/ECUE');
const UE = require('./src/models/UE');
const Groupe = require('./src/models/Groupe');
const Niveau = require('./src/models/Niveau');

async function testCoursEtudiant() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('TEST FLUX COURS: ENSEIGNANT → ÉTUDIANT');
    console.log('═══════════════════════════════════════════════════════\n');

    // 1. Trouver un étudiant avec inscription active
    console.log('📋 ÉTAPE 1: Recherche étudiant\n');
    
    const etudiant = await User.findOne({ role: 'etudiant', actif: true });
    if (!etudiant) {
      console.log('❌ Aucun étudiant trouvé\n');
      return;
    }

    console.log(`✅ Étudiant: ${etudiant.nom} ${etudiant.prenom}`);
    console.log(`   Email: ${etudiant.email}\n`);

    // 2. Trouver son inscription
    console.log('📋 ÉTAPE 2: Vérification inscription\n');
    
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

    console.log(`✅ Inscription:`);
    console.log(`   Groupe: ${inscription.groupe.nom}`);
    console.log(`   Niveau: ${inscription.groupe.niveau.nom}`);
    console.log(`   Année: ${inscription.anneeUniversitaire}\n`);

    const niveauId = inscription.groupe.niveau._id;

    // 3. Récupérer les UE du niveau
    console.log('📋 ÉTAPE 3: Récupération UE du niveau\n');
    
    const ues = await UE.find({ niveau: niveauId, actif: true }).sort({
      semestre: 1,
      codeUE: 1
    });

    console.log(`✅ UE trouvées: ${ues.length}`);
    ues.forEach(ue => {
      console.log(`   - ${ue.codeUE}: ${ue.nom} (${ue.semestre})`);
    });
    console.log();

    // 4. Récupérer les ECUE de ces UE
    console.log('📋 ÉTAPE 4: Récupération ECUE\n');
    
    const ueIds = ues.map(u => u._id);
    const ecues = await ECUE.find({ ue: { $in: ueIds }, actif: true });

    console.log(`✅ ECUE trouvés: ${ecues.length}`);
    ecues.slice(0, 5).forEach(ecue => {
      console.log(`   - ${ecue.codeECUE}: ${ecue.nom}`);
    });
    if (ecues.length > 5) {
      console.log(`   ... et ${ecues.length - 5} autres`);
    }
    console.log();

    // 5. Récupérer les cours de ces ECUE
    console.log('📋 ÉTAPE 5: Récupération cours\n');
    
    const ecueIds = ecues.map(e => e._id);
    const cours = await Cours.find({
      ecue: { $in: ecueIds },
      visible: true
    })
      .populate('enseignant', 'nom prenom email')
      .populate('ecue', 'codeECUE nom')
      .sort({ createdAt: -1 });

    console.log(`✅ Cours trouvés: ${cours.length}\n`);

    if (cours.length > 0) {
      console.log('📚 Exemples de cours:');
      cours.slice(0, 5).forEach((c, i) => {
        console.log(`\n   ${i + 1}. ${c.titre}`);
        console.log(`      ECUE: ${c.ecue?.codeECUE || 'N/A'} - ${c.ecue?.nom || 'N/A'}`);
        console.log(`      Enseignant: ${c.enseignant?.nom || 'N/A'} ${c.enseignant?.prenom || 'N/A'}`);
        console.log(`      Date: ${c.createdAt.toLocaleDateString('fr-FR')}`);
        console.log(`      Visible: ${c.visible ? 'Oui' : 'Non'}`);
      });
      console.log();
    }

    // 6. Statistiques par ECUE
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 STATISTIQUES PAR ECUE');
    console.log('═══════════════════════════════════════════════════════\n');

    const statsParEcue = {};
    for (const ecue of ecues) {
      const nbCours = await Cours.countDocuments({
        ecue: ecue._id,
        visible: true
      });
      if (nbCours > 0) {
        statsParEcue[ecue.codeECUE] = {
          nom: ecue.nom,
          nbCours
        };
      }
    }

    Object.entries(statsParEcue).forEach(([code, data]) => {
      console.log(`   ${code}: ${data.nbCours} cours - ${data.nom}`);
    });
    console.log();

    // 7. Diagnostic
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔍 DIAGNOSTIC');
    console.log('═══════════════════════════════════════════════════════\n');

    const totalCoursDB = await Cours.countDocuments();
    const coursVisibles = await Cours.countDocuments({ visible: true });

    console.log(`📊 Base de données:`);
    console.log(`   Total cours: ${totalCoursDB}`);
    console.log(`   Cours visibles: ${coursVisibles}`);
    console.log(`   Cours pour cet étudiant: ${cours.length}\n`);

    if (cours.length === 0) {
      console.log('⚠️  PROBLÈME: Aucun cours trouvé pour cet étudiant\n');
      console.log('💡 Causes possibles:');
      console.log('   1. Aucun cours créé pour les ECUE de ce niveau');
      console.log('   2. Les cours existent mais ne sont pas visibles');
      console.log('   3. Les cours sont liés à des ECUE d\'autres niveaux\n');
      
      console.log('🔧 Solutions:');
      console.log('   1. Créer des cours pour les ECUE listés ci-dessus');
      console.log('   2. Vérifier que les cours sont marqués visible: true');
      console.log('   3. Vérifier les relations: Cours → ECUE → UE → Niveau\n');
    } else {
      console.log('✅ SUCCÈS: Les cours sont correctement liés\n');
      console.log('💡 Si l\'étudiant ne les voit pas dans l\'interface:');
      console.log('   1. Vérifier que l\'API /api/cours/mes-cours est appelée');
      console.log('   2. Vérifier les logs frontend (F12 → Console)');
      console.log('   3. Vérifier que le token JWT est valide');
      console.log('   4. Vérifier que le composant affiche les données\n');
    }

    // 8. Test de la route API (simulation)
    console.log('═══════════════════════════════════════════════════════');
    console.log('🧪 SIMULATION ROUTE API');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('Route: GET /api/cours/mes-cours');
    console.log('Headers: Authorization: Bearer <token>');
    console.log('User: etudiant\n');

    console.log('Réponse attendue:');
    console.log(JSON.stringify({
      success: true,
      niveau: inscription.groupe.niveau.nom,
      groupe: inscription.groupe.nom,
      anneeUniversitaire: inscription.anneeUniversitaire,
      totalUEs: ues.length,
      totalCours: cours.length
    }, null, 2));
    console.log();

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

testCoursEtudiant();
