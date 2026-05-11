/**
 * Script pour créer des enseignements de test
 * Usage: node seed-enseignements-test.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Enseignement = require('./src/models/Enseignement');
const ECUE = require('./src/models/ECUE');
const UE = require('./src/models/UE');
const Niveau = require('./src/models/Niveau');
const Filiere = require('./src/models/Filiere');
const AnneeUniversitaire = require('./src/models/AnneeUniversitaire');

async function seedEnseignements() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté à MongoDB\n');

    // 1. Trouver ou créer une année universitaire
    console.log('📅 Recherche année universitaire...');
    let annee = await AnneeUniversitaire.findOne({ actif: true });
    if (!annee) {
      annee = await AnneeUniversitaire.create({
        annee: '2025-2026',
        dateDebut: new Date('2025-09-01'),
        dateFin: new Date('2026-06-30'),
        actif: true
      });
      console.log('✅ Année universitaire créée:', annee.annee);
    } else {
      console.log('✅ Année universitaire trouvée:', annee.annee);
    }

    // 2. Trouver ou créer une filière
    console.log('\n📚 Recherche filière...');
    let filiere = await Filiere.findOne({ actif: true });
    if (!filiere) {
      filiere = await Filiere.create({
        code: 'INFO',
        nom: 'Informatique',
        description: 'Licence en Informatique',
        actif: true
      });
      console.log('✅ Filière créée:', filiere.nom);
    } else {
      console.log('✅ Filière trouvée:', filiere.nom);
    }

    // 3. Trouver ou créer un niveau
    console.log('\n🎓 Recherche niveau...');
    let niveau = await Niveau.findOne({ filiere: filiere._id, actif: true });
    if (!niveau) {
      niveau = await Niveau.create({
        filiere: filiere._id,
        annee: 1,
        nom: 'L1 Informatique',
        actif: true
      });
      console.log('✅ Niveau créé:', niveau.nom);
    } else {
      console.log('✅ Niveau trouvé:', niveau.nom);
    }

    // 4. Trouver ou créer des UE
    console.log('\n📖 Recherche UE...');
    let ue1 = await UE.findOne({ niveau: niveau._id, actif: true });
    if (!ue1) {
      ue1 = await UE.create({
        niveau: niveau._id,
        codeUE: 'UE11',
        nom: 'Fondamentaux Informatique',
        coefficient: 3,
        actif: true
      });
      console.log('✅ UE créée:', ue1.nom);
    } else {
      console.log('✅ UE trouvée:', ue1.nom);
    }

    // 5. Créer des ECUE (modules)
    console.log('\n📝 Création des ECUE...');
    const ecuesData = [
      {
        ue: ue1._id,
        codeECUE: 'INF101',
        nom: 'Programmation C',
        coefficient: 2,
        regime: 'RM',
        cmHeures: 21,
        tdHeures: 21,
        tpHeures: 21,
        actif: true
      },
      {
        ue: ue1._id,
        codeECUE: 'INF102',
        nom: 'Algorithmique',
        coefficient: 2,
        regime: 'RM',
        cmHeures: 21,
        tdHeures: 21,
        tpHeures: 0,
        actif: true
      },
      {
        ue: ue1._id,
        codeECUE: 'INF103',
        nom: 'Base de données',
        coefficient: 2,
        regime: 'CC',
        cmHeures: 21,
        tdHeures: 0,
        tpHeures: 21,
        actif: true
      }
    ];

    const ecues = [];
    for (const ecueData of ecuesData) {
      let ecue = await ECUE.findOne({ codeECUE: ecueData.codeECUE });
      if (!ecue) {
        ecue = await ECUE.create(ecueData);
        console.log(`✅ ECUE créé: ${ecue.codeECUE} - ${ecue.nom}`);
      } else {
        console.log(`✅ ECUE existant: ${ecue.codeECUE} - ${ecue.nom}`);
      }
      ecues.push(ecue);
    }

    // 6. Trouver un enseignant
    console.log('\n👤 Recherche enseignant...');
    const enseignant = await User.findOne({ role: 'enseignant' });
    if (!enseignant) {
      console.log('❌ Aucun enseignant trouvé');
      console.log('💡 Créez un enseignant d\'abord avec: node seed-users.js');
      process.exit(1);
    }
    console.log(`✅ Enseignant trouvé: ${enseignant.nom} ${enseignant.prenom}`);

    // 7. Créer les enseignements
    console.log('\n🎯 Création des enseignements...');
    for (const ecue of ecues) {
      const existingEnseignement = await Enseignement.findOne({
        enseignant: enseignant._id,
        ecue: ecue._id,
        anneeUniversitaire: annee._id
      });

      if (!existingEnseignement) {
        await Enseignement.create({
          enseignant: enseignant._id,
          ecue: ecue._id,
          anneeUniversitaire: annee._id,
          typeCours: 'CM',
          actif: true
        });
        console.log(`✅ Enseignement créé: ${ecue.codeECUE} → ${enseignant.nom}`);
      } else {
        console.log(`✅ Enseignement existant: ${ecue.codeECUE} → ${enseignant.nom}`);
      }
    }

    // 8. Vérification finale
    console.log('\n🔍 Vérification finale...');
    const enseignements = await Enseignement.find({
      enseignant: enseignant._id,
      actif: true
    }).populate('ecue');

    console.log(`\n✅ ${enseignements.length} enseignement(s) créé(s) pour ${enseignant.nom} ${enseignant.prenom}:`);
    enseignements.forEach((ens, index) => {
      console.log(`   ${index + 1}. ${ens.ecue.codeECUE} - ${ens.ecue.nom}`);
    });

    console.log('\n✅ Seed terminé avec succès!');
    console.log('💡 Vous pouvez maintenant tester l\'API avec: node test-api-modules.js');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Déconnecté de MongoDB');
  }
}

seedEnseignements();
