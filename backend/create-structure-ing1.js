/**
 * Créer la structure complète pour ING1
 * Niveau → UE → ECUE → Cours
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Niveau = require('./src/models/Niveau');
const UE = require('./src/models/UE');
const ECUE = require('./src/models/ECUE');
const Cours = require('./src/models/Cours');
const User = require('./src/models/User');

async function createStructureING1() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('CRÉATION STRUCTURE ING1');
    console.log('═══════════════════════════════════════════════════════\n');

    // 1. Trouver le niveau ING1
    console.log('📋 ÉTAPE 1: Recherche niveau ING1\n');
    
    let niveau = await Niveau.findOne({ nom: 'ING1' });
    if (!niveau) {
      console.log('⚠️  Niveau ING1 non trouvé, création...');
      niveau = await Niveau.create({
        nom: 'ING1',
        ordre: 1,
        actif: true
      });
      console.log('✅ Niveau ING1 créé\n');
    } else {
      console.log(`✅ Niveau ING1 trouvé: ${niveau._id}\n`);
    }

    // 2. Créer des UE pour ING1
    console.log('📋 ÉTAPE 2: Création UE\n');
    
    const uesData = [
      { codeUE: 'UE11', nom: 'Mathématiques 1', credits: 6, coefficient: 3, semestre: 'S1' },
      { codeUE: 'UE12', nom: 'Informatique 1', credits: 6, coefficient: 3, semestre: 'S1' },
      { codeUE: 'UE13', nom: 'Physique 1', credits: 4, coefficient: 2, semestre: 'S1' },
      { codeUE: 'UE21', nom: 'Mathématiques 2', credits: 6, coefficient: 3, semestre: 'S2' },
      { codeUE: 'UE22', nom: 'Informatique 2', credits: 6, coefficient: 3, semestre: 'S2' },
    ];

    const uesCreees = [];
    for (const ueData of uesData) {
      let ue = await UE.findOne({ codeUE: ueData.codeUE });
      if (!ue) {
        ue = await UE.create({
          ...ueData,
          niveau: niveau._id,
          actif: true
        });
        console.log(`✅ UE créée: ${ue.codeUE} - ${ue.nom}`);
      } else {
        console.log(`ℹ️  UE existe: ${ue.codeUE} - ${ue.nom}`);
      }
      uesCreees.push(ue);
    }
    console.log();

    // 3. Créer des ECUE pour chaque UE
    console.log('📋 ÉTAPE 3: Création ECUE\n');
    
    const ecuesData = [
      // UE11 - Mathématiques 1
      { codeECUE: 'MAT101', nom: 'Analyse 1', ueCode: 'UE11', coefficient: 2, regime: 'RM' },
      { codeECUE: 'MAT102', nom: 'Algèbre 1', ueCode: 'UE11', coefficient: 1, regime: 'RM' },
      // UE12 - Informatique 1
      { codeECUE: 'INF101', nom: 'Programmation C', ueCode: 'UE12', coefficient: 2, regime: 'RM' },
      { codeECUE: 'INF102', nom: 'Algorithmique', ueCode: 'UE12', coefficient: 1, regime: 'RM' },
      // UE13 - Physique 1
      { codeECUE: 'PHY101', nom: 'Mécanique', ueCode: 'UE13', coefficient: 1, regime: 'RM' },
      // UE21 - Mathématiques 2
      { codeECUE: 'MAT201', nom: 'Analyse 2', ueCode: 'UE21', coefficient: 2, regime: 'RM' },
      { codeECUE: 'MAT202', nom: 'Algèbre 2', ueCode: 'UE21', coefficient: 1, regime: 'RM' },
      // UE22 - Informatique 2
      { codeECUE: 'INF201', nom: 'Programmation Java', ueCode: 'UE22', coefficient: 2, regime: 'RM' },
      { codeECUE: 'INF202', nom: 'Structures de données', ueCode: 'UE22', coefficient: 1, regime: 'RM' },
    ];

    const ecuesCreees = [];
    for (const ecueData of ecuesData) {
      const ue = uesCreees.find(u => u.codeUE === ecueData.ueCode);
      if (!ue) continue;

      let ecue = await ECUE.findOne({ codeECUE: ecueData.codeECUE });
      if (!ecue) {
        ecue = await ECUE.create({
          codeECUE: ecueData.codeECUE,
          nom: ecueData.nom,
          ue: ue._id,
          coefficient: ecueData.coefficient,
          regime: ecueData.regime,
          cmHeures: 21,
          tdHeures: 21,
          tpHeures: 0,
          actif: true
        });
        console.log(`✅ ECUE créé: ${ecue.codeECUE} - ${ecue.nom}`);
      } else {
        console.log(`ℹ️  ECUE existe: ${ecue.codeECUE} - ${ecue.nom}`);
      }
      ecuesCreees.push(ecue);
    }
    console.log();

    // 4. Trouver un enseignant
    console.log('📋 ÉTAPE 4: Recherche enseignant\n');
    
    const enseignant = await User.findOne({ role: 'enseignant', actif: true });
    if (!enseignant) {
      console.log('❌ Aucun enseignant trouvé\n');
      return;
    }
    console.log(`✅ Enseignant: ${enseignant.nom} ${enseignant.prenom}\n`);

    // 5. Créer des cours pour chaque ECUE
    console.log('📋 ÉTAPE 5: Création cours\n');
    
    const coursData = [
      { titre: 'Introduction à l\'analyse', ecueCode: 'MAT101' },
      { titre: 'Limites et continuité', ecueCode: 'MAT101' },
      { titre: 'Dérivées', ecueCode: 'MAT101' },
      { titre: 'Espaces vectoriels', ecueCode: 'MAT102' },
      { titre: 'Matrices', ecueCode: 'MAT102' },
      { titre: 'Introduction au langage C', ecueCode: 'INF101' },
      { titre: 'Les pointeurs en C', ecueCode: 'INF101' },
      { titre: 'Structures de contrôle', ecueCode: 'INF101' },
      { titre: 'Algorithmes de tri', ecueCode: 'INF102' },
      { titre: 'Complexité algorithmique', ecueCode: 'INF102' },
      { titre: 'Cinématique', ecueCode: 'PHY101' },
      { titre: 'Dynamique', ecueCode: 'PHY101' },
    ];

    let coursCreesCount = 0;
    for (const coursInfo of coursData) {
      const ecue = ecuesCreees.find(e => e.codeECUE === coursInfo.ecueCode);
      if (!ecue) continue;

      const coursExiste = await Cours.findOne({
        titre: coursInfo.titre,
        ecue: ecue._id
      });

      if (!coursExiste) {
        await Cours.create({
          titre: coursInfo.titre,
          description: `Cours de ${coursInfo.titre}`,
          ecue: ecue._id,
          enseignant: enseignant._id,
          visible: true,
          typeFichier: 'pdf',
          nombreVues: 0
        });
        console.log(`✅ Cours créé: ${coursInfo.titre} (${ecue.codeECUE})`);
        coursCreesCount++;
      } else {
        console.log(`ℹ️  Cours existe: ${coursInfo.titre}`);
      }
    }
    console.log();

    // 6. Résumé
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 RÉSUMÉ');
    console.log('═══════════════════════════════════════════════════════\n');

    const totalUE = await UE.countDocuments({ niveau: niveau._id });
    const totalECUE = await ECUE.countDocuments({ ue: { $in: uesCreees.map(u => u._id) } });
    const totalCours = await Cours.countDocuments({ ecue: { $in: ecuesCreees.map(e => e._id) }, visible: true });

    console.log(`✅ Niveau: ${niveau.nom}`);
    console.log(`   UE: ${totalUE}`);
    console.log(`   ECUE: ${totalECUE}`);
    console.log(`   Cours visibles: ${totalCours}\n`);

    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ STRUCTURE CRÉÉE');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('💡 Prochaines étapes:');
    console.log('   1. Redémarrer le backend');
    console.log('   2. Se connecter en tant qu\'étudiant ING1');
    console.log('   3. Vérifier que les cours s\'affichent\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

createStructureING1();
