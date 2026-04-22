require("dotenv").config();
const mongoose = require("mongoose");

// ========== MODÈLES ==========
const User = require("./src/models/User");
const Filiere = require("./src/models/Filiere");
const Niveau = require("./src/models/Niveau");
const Groupe = require("./src/models/Groupe");
const ECUE = require("./src/models/ECUE");
const Inscription = require("./src/models/Inscription");
const Evaluation = require("./src/models/Evaluation");
const Note = require("./src/models/Note");
const Resultat = require("./src/models/Resultat");

// ========== NOTES ALÉATOIRES ==========
const genererNoteAleatoire = () => {
  const distribution = Math.random();
  if (distribution < 0.1) return Math.floor(Math.random() * 5) + 0;      // 0-5 : 10%
  if (distribution < 0.25) return Math.floor(Math.random() * 5) + 5;     // 5-10 : 15%
  if (distribution < 0.55) return Math.floor(Math.random() * 6) + 10;    // 10-16 : 30%
  if (distribution < 0.85) return Math.floor(Math.random() * 4) + 16;    // 16-20 : 30%
  return Math.floor(Math.random() * 5) + 15; // 15-20 : 15%
};

const genererCommentaire = (note) => {
  if (note >= 18) return "Excellent !";
  if (note >= 16) return "Très bien";
  if (note >= 14) return "Bien";
  if (note >= 12) return "Assez bien";
  if (note >= 10) return "Passable";
  if (note >= 8) return "Peut mieux faire";
  return "Insuffisant, travail à revoir";
};

async function seedDonneesMassives() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // ========== RÉCUPÉRATION DES DONNÉES EXISTANTES ==========
    console.log("📚 Récupération des données existantes...");
    
    // Récupérer TOUS les étudiants existants
    const etudiantsExistants = await User.find({ role: "etudiant" });
    console.log(`   👤 Étudiants existants: ${etudiantsExistants.length}`);
    
    const groupes = await Groupe.find();
    const groupeCP1_1 = groupes.find(g => g.nom === "Groupe 1");
    const groupeCP1_2 = groupes.find(g => g.nom === "Groupe 2");
    
    const ecues = await ECUE.find();
    console.log(`   📘 ECUE trouvés: ${ecues.length}`);
    
    const admin = await User.findOne({ role: "admin" });
    if (!admin) {
      console.log("❌ Admin non trouvé !");
      process.exit(1);
    }
    console.log(`   👑 Admin: ${admin.email}\n`);

    // ========== 1. CRÉATION DES INSCRIPTIONS POUR LES ÉTUDIANTS EXISTANTS ==========
    console.log("📝 Création des inscriptions pour les étudiants existants...");
    const anneeUniversitaire = "2024-2025";
    let inscriptionsCrees = 0;
    
    for (const etudiant of etudiantsExistants) {
      const inscriptionExistante = await Inscription.findOne({
        etudiant: etudiant._id,
        anneeUniversitaire
      });
      
      if (!inscriptionExistante) {
        const groupe = (inscriptionsCrees % 2 === 0) ? groupeCP1_1 : groupeCP1_2;
        if (groupe) {
          await Inscription.create({
            etudiant: etudiant._id,
            groupe: groupe._id,
            anneeUniversitaire,
            statut: "active",
          });
          inscriptionsCrees++;
          console.log(`   ✅ ${etudiant.prenom} ${etudiant.nom} -> ${groupe.nom}`);
          
          // Mettre à jour l'effectif du groupe
          groupe.effectifActuel += 1;
          await groupe.save();
        }
      }
    }
    console.log(`   📊 Total inscriptions créées: ${inscriptionsCrees}\n`);

    // ========== 2. RÉCUPÉRATION DES INSCRIPTIONS ACTIVES ==========
    const inscriptions = await Inscription.find({ statut: "active", anneeUniversitaire });
    console.log(`📝 Inscriptions actives: ${inscriptions.length}\n`);

    // ========== 3. CRÉATION DES ÉVALUATIONS SI NÉCESSAIRE ==========
    console.log("📋 Vérification des évaluations...");
    const evaluationsExistantes = await Evaluation.countDocuments();
    
    if (evaluationsExistantes === 0 && ecues.length > 0 && groupes.length > 0) {
      for (const ecue of ecues) {
        for (const groupe of groupes) {
          await Evaluation.create({
            ecue: ecue._id,
            groupe: groupe._id,
            type: "DS1",
            titre: `Devoir surveillé 1 - ${ecue.nom}`,
            date: new Date("2024-11-15"),
            coefficient: 1,
            actif: true,
          });
          await Evaluation.create({
            ecue: ecue._id,
            groupe: groupe._id,
            type: "EXAMEN",
            titre: `Examen final - ${ecue.nom}`,
            date: new Date("2025-01-20"),
            coefficient: 2,
            actif: true,
          });
        }
      }
      console.log(`   ✅ Évaluations créées`);
    } else {
      console.log(`   ⏩ Évaluations existantes: ${evaluationsExistantes}`);
    }
    
    const evaluations = await Evaluation.find();
    console.log(`   📋 Total évaluations: ${evaluations.length}\n`);

    // ========== 4. CRÉATION DES NOTES ==========
    console.log("✏️ Création des notes pour tous les étudiants...");
    let notesCrees = 0;
    
    for (const inscription of inscriptions) {
      for (const evaluation of evaluations) {
        const noteExistante = await Note.findOne({
          etudiant: inscription.etudiant,
          evaluation: evaluation._id
        });
        
        if (!noteExistante) {
          const noteValeur = genererNoteAleatoire();
          await Note.create({
            etudiant: inscription.etudiant,
            evaluation: evaluation._id,
            valeur: noteValeur,
            commentaire: genererCommentaire(noteValeur),
            publiePar: admin._id,
            datePublication: new Date(),
          });
          notesCrees++;
        }
      }
      console.log(`   ✅ Notes pour ${inscription.etudiant}`);
    }
    console.log(`   📊 Total notes créées: ${notesCrees}\n`);

    // ========== 5. CALCUL DES RÉSULTATS ==========
    console.log("📊 Calcul des résultats...");
    const { sauvegarderTousLesResultats } = require("./src/services/calcul.service");
    let resultatsCalcules = 0;
    
    for (const inscription of inscriptions) {
      await sauvegarderTousLesResultats(inscription.etudiant, inscription._id);
      resultatsCalcules++;
      console.log(`   ✅ Résultats calculés pour inscription ${inscription._id}`);
    }
    console.log(`   📊 Total résultats calculés: ${resultatsCalcules}\n`);

    // ========== 6. RÉCAPITULATIF ==========
    const totalEtudiants = await User.countDocuments({ role: "etudiant" });
    const totalInscriptions = await Inscription.countDocuments({ statut: "active" });
    const totalNotes = await Note.countDocuments();
    const totalResultats = await Resultat.countDocuments();
    
    console.log("=".repeat(50));
    console.log("📊 RÉCAPITULATIF FINAL");
    console.log("=".repeat(50));
    console.log(`   ✅ Étudiants: ${totalEtudiants}`);
    console.log(`   ✅ Inscriptions actives: ${totalInscriptions}`);
    console.log(`   ✅ Notes saisies: ${totalNotes}`);
    console.log(`   ✅ Résultats calculés: ${totalResultats}`);
    console.log("=".repeat(50));

    await mongoose.disconnect();
    console.log("\n✅ Import des données massives terminé avec succès !");
    
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

seedDonneesMassives();