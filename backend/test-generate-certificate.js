const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const Certificate = require('./src/models/Certificate');
const User = require('./src/models/User');
const QRCode = require('qrcode');
const { genererPDFParType } = require('./src/services/certificateTemplates.service');

async function testGeneration() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté à MongoDB');

    // Trouver une demande en attente
    const cert = await Certificate.findOne({ statut: 'en_attente' }).populate('etudiant');
    
    if (!cert) {
      console.log('❌ Aucune demande en attente trouvée');
      process.exit(1);
    }

    console.log('📄 Demande trouvée:', cert.numeroSerie);
    console.log('👤 Étudiant:', cert.etudiant.nom, cert.etudiant.prenom);
    console.log('📋 Type:', cert.type);
    console.log('🎓 Filière:', cert.filiere);
    console.log('📊 Niveau:', cert.niveau);

    // Générer le QR Code
    const qrData = {
      numero: cert.numeroSerie,
      etudiant: `${cert.etudiant.nom} ${cert.etudiant.prenom}`,
      type: cert.type,
      date: new Date().toISOString()
    };
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData));
    console.log('✅ QR Code généré');

    // Générer le PDF
    const fileName = `test_${cert.numeroSerie}_${Date.now()}.pdf`;
    const filePath = path.join(__dirname, 'uploads', 'certificates', fileName);
    
    console.log('📝 Génération du PDF...');
    await genererPDFParType(cert, filePath, qrCodeDataURL);
    console.log('✅ PDF généré avec succès:', filePath);

    // Mettre à jour le certificat
    cert.fichierPDF = `/uploads/certificates/${fileName}`;
    cert.qrCode = qrCodeDataURL;
    cert.statut = 'genere';
    cert.dateGeneration = new Date();
    
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      cert.generePar = admin._id;
    }

    await cert.save();
    console.log('✅ Certificat mis à jour dans la base de données');
    console.log('🎉 Test réussi!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

testGeneration();
