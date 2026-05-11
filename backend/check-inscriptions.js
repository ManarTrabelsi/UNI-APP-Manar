require('dotenv').config();
const mongoose = require('mongoose');
const Inscription = require('./src/models/Inscription');
const User = require('./src/models/User');
const Groupe = require('./src/models/Groupe');

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  
  const inscriptions = await Inscription.find({})
    .populate('etudiant', 'nom prenom email')
    .populate('groupe', 'nom');
  
  console.log(`\n${inscriptions.length} inscription(s) trouvée(s):\n`);
  
  inscriptions.forEach(i => {
    console.log(`- ${i.etudiant?.nom} ${i.etudiant?.prenom}`);
    console.log(`  Groupe: ${i.groupe?.nom}`);
    console.log(`  Actif: ${i.actif}`);
    console.log(`  Année: ${i.anneeUniversitaire}\n`);
  });
  
  await mongoose.disconnect();
}

check();
