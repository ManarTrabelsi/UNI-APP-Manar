const mongoose = require('mongoose');
require('dotenv').config();

const Certificate = require('./src/models/Certificate');
const User = require('./src/models/User');

async function seedMoreCertificates() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté');

    // Trouver des étudiants
    const etudiants = await User.find({ role: 'etudiant' }).limit(3);
    
    if (etudiants.length === 0) {
      console.log('❌ Aucun étudiant trouvé');
      process.exit(1);
    }

    const types = [
      'attestation_scolarite',
      'attestation_presence',
      'releve_notes',
      'attestation_reussite',
      'certificat_diplome',
      'autre'
    ];

    const filieres = ['Informatique', 'Génie Électrique', 'Génie Mécanique'];
    const niveaux = ['L1', 'L2', 'L3', 'M1', 'M2', 'ING1', 'ING2', 'ING3'];

    console.log('📝 Création de demandes de certificats...');

    for (let i = 0; i < types.length; i++) {
      const etudiant = etudiants[i % etudiants.length];
      const type = types[i];
      
      const cert = await Certificate.create({
        etudiant: etudiant._id,
        type,
        filiere: filieres[i % filieres.length],
        niveau: niveaux[i % niveaux.length],
        raison: `Demande de ${type.replace(/_/g, ' ')} pour raisons administratives`,
        anneeUniversitaire: '2024-2025',
        statut: 'en_attente'
      });

      await cert.ajouterHistorique('creation', etudiant._id, 'Demande créée par l\'étudiant');
      
      console.log(`✅ ${cert.numeroSerie} - ${type} (${etudiant.nom} ${etudiant.prenom})`);
    }

    console.log('🎉 Terminé!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

seedMoreCertificates();
