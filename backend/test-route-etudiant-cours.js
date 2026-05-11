/**
 * Test de la nouvelle route: GET /api/etudiant/cours
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const jwt = require('jsonwebtoken');
const axios = require('axios');

async function testRouteEtudiantCours() {
  try {
    console.log('🔌 Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('TEST ROUTE: GET /api/etudiant/cours');
    console.log('═══════════════════════════════════════════════════════\n');

    // 1. Trouver un étudiant
    const etudiant = await User.findOne({ role: 'etudiant', actif: true });
    if (!etudiant) {
      console.log('❌ Aucun étudiant trouvé\n');
      return;
    }

    console.log(`👨‍🎓 Étudiant: ${etudiant.nom} ${etudiant.prenom}`);
    console.log(`   Email: ${etudiant.email}\n`);

    // 2. Générer un token JWT
    const token = jwt.sign(
      { id: etudiant._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log('🔑 Token JWT généré\n');

    // 3. Appeler l'API
    console.log('📡 Appel API: GET http://localhost:5000/api/etudiant/cours\n');

    try {
      const response = await axios.get('http://localhost:5000/api/etudiant/cours', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('✅ Réponse API reçue\n');
      console.log('📊 Résumé:');
      console.log(`   Niveau: ${response.data.niveau}`);
      console.log(`   Groupe: ${response.data.groupe}`);
      console.log(`   Total cours: ${response.data.totalCours}\n`);

      if (response.data.cours && response.data.cours.length > 0) {
        console.log('📚 Exemples de cours:\n');
        response.data.cours.slice(0, 5).forEach((c, i) => {
          console.log(`   ${i + 1}. ${c.titre}`);
          console.log(`      Module: ${c.module.code} - ${c.module.nom}`);
          console.log(`      Enseignant: ${c.enseignant.nom} ${c.enseignant.prenom}`);
          console.log(`      Date: ${new Date(c.createdAt).toLocaleDateString('fr-FR')}`);
          console.log();
        });
      } else {
        console.log('⚠️  Aucun cours trouvé\n');
      }

      console.log('═══════════════════════════════════════════════════════');
      console.log('✅ TEST RÉUSSI');
      console.log('═══════════════════════════════════════════════════════\n');

      console.log('💡 La route fonctionne correctement!');
      console.log('   Frontend peut maintenant appeler:');
      console.log('   GET /api/etudiant/cours\n');

    } catch (apiError) {
      if (apiError.code === 'ECONNREFUSED') {
        console.log('❌ Erreur: Le serveur backend n\'est pas démarré\n');
        console.log('💡 Démarrez le serveur:');
        console.log('   cd backend');
        console.log('   npm start\n');
      } else {
        console.log('❌ Erreur API:', apiError.response?.data || apiError.message);
        console.log();
      }
    }

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB\n');
  }
}

testRouteEtudiantCours();
