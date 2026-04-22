const mongoose = require("mongoose");
const Assignment = require("./src/models/Assignment");
require("dotenv").config();

const seedAssignments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Récupérer un ECUE existant
    const ecue = await mongoose.connection.db.collection("ecues").findOne({});
    if (!ecue) {
      console.log("❌ Aucun ECUE trouvé, crée d'abord des ECUE");
      process.exit(1);
    }
    
    // Récupérer un enseignant
    const enseignant = await mongoose.connection.db.collection("users").findOne({ role: "enseignant" });
    if (!enseignant) {
      console.log("❌ Aucun enseignant trouvé");
      process.exit(1);
    }
    
    // Créer des devoirs
    const assignments = await Assignment.insertMany([
      {
        titre: "TD Algorithmique - Complexité",
        description: "Exercices 1 à 5 sur la notation Big O",
        ecue: ecue._id,
        enseignant: enseignant._id,
        dateLimite: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // +2 jours
        coefficient: 2,
        type: "td",
        estObligatoire: true,
        actif: true,
      },
      {
        titre: "Projet Base de Données",
        description: "Concevoir un schéma relationnel pour une bibliothèque",
        ecue: ecue._id,
        enseignant: enseignant._id,
        dateLimite: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 jours
        coefficient: 3,
        type: "projet",
        estObligatoire: true,
        actif: true,
      },
      {
        titre: "Quiz Génie Logiciel - Semaine 3",
        description: "QCM sur les patrons de conception",
        ecue: ecue._id,
        enseignant: enseignant._id,
        dateLimite: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Hier (en retard)
        coefficient: 1,
        type: "quiz",
        estObligatoire: true,
        actif: true,
      },
    ]);
    
    console.log(`✅ ${assignments.length} devoirs créés avec succès!`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur:", error);
    process.exit(1);
  }
};

seedAssignments();