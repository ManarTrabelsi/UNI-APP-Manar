require("dotenv").config();
const mongoose = require("mongoose");
const Inscription = require("./src/models/Inscription");
const Note = require("./src/models/Note");
const Evaluation = require("./src/models/Evaluation");
const ECUE = require("./src/models/ECUE");
const Resultat = require("./src/models/Resultat");

async function fixAllResults() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // Supprimer les anciens résultats
    await Resultat.deleteMany({});
    console.log("🗑️ Anciens résultats supprimés\n");

    const inscriptions = await Inscription.find({ statut: "active" });
    console.log(`📝 ${inscriptions.length} inscriptions trouvées\n`);

    for (const inscription of inscriptions) {
      console.log(`📊 Traitement inscription ${inscription._id}...`);
      
      // Récupérer les notes de l'étudiant
      const notes = await Note.find({ etudiant: inscription.etudiant })
        .populate({
          path: "evaluation",
          populate: { path: "ecue" }
        });
      
      if (notes.length === 0) {
        console.log(`   ⚠️ Aucune note trouvée\n`);
        continue;
      }
      
      // Grouper les notes par ECUE
      const notesParECUE = {};
      for (const note of notes) {
        const ecueId = note.evaluation?.ecue?._id?.toString();
        if (ecueId) {
          if (!notesParECUE[ecueId]) {
            notesParECUE[ecueId] = {
              ecue: note.evaluation.ecue,
              notes: []
            };
          }
          notesParECUE[ecueId].notes.push({
            valeur: note.valeur,
            type: note.evaluation.type,
            coefficient: note.evaluation.coefficient || 1
          });
        }
      }
      
      let totalMoyennes = 0;
      let nbECUE = 0;
      
      // Calculer les moyennes par ECUE
      for (const [ecueId, data] of Object.entries(notesParECUE)) {
        const { ecue, notes: notesList } = data;
        
        let moyenne = 0;
        if (ecue.regime === "RM") {
          const dsNotes = notesList.filter(n => n.type.startsWith("DS"));
          const examenNote = notesList.find(n => n.type === "EXAMEN");
          
          if (dsNotes.length > 0 && examenNote) {
            const moyenneDS = dsNotes.reduce((sum, n) => sum + n.valeur, 0) / dsNotes.length;
            moyenne = (3 * moyenneDS + 7 * examenNote.valeur) / 10;
          } else if (examenNote) {
            moyenne = examenNote.valeur;
          } else if (dsNotes.length > 0) {
            moyenne = dsNotes.reduce((sum, n) => sum + n.valeur, 0) / dsNotes.length;
          }
        } else {
          let somme = 0;
          let coeffs = 0;
          for (const n of notesList) {
            somme += n.valeur * n.coefficient;
            coeffs += n.coefficient;
          }
          moyenne = coeffs > 0 ? somme / coeffs : 0;
        }
        
        moyenne = Math.round(moyenne * 100) / 100;
        totalMoyennes += moyenne;
        nbECUE++;
        
        // Sauvegarder le résultat ECUE
        await Resultat.create({
          inscription: inscription._id,
          etudiant: inscription.etudiant,
          ecue: ecue._id,
          type: "ECUE",
          semestre: "S1",
          anneeUniversitaire: inscription.anneeUniversitaire,
          moyenne: moyenne,
          valide: moyenne >= 10
        });
        console.log(`   ✅ ECUE ${ecue.codeECUE} : ${moyenne}/20`);
      }
      
      // Calculer la moyenne générale
      if (nbECUE > 0) {
        const moyenneGenerale = totalMoyennes / nbECUE;
        const moyenneArrondie = Math.round(moyenneGenerale * 100) / 100;
        
        let mention = "";
        if (moyenneArrondie >= 18) mention = "Excellent";
        else if (moyenneArrondie >= 16) mention = "Très Bien";
        else if (moyenneArrondie >= 14) mention = "Bien";
        else if (moyenneArrondie >= 12) mention = "Assez Bien";
        else if (moyenneArrondie >= 10) mention = "Passable";
        
        await Resultat.create({
          inscription: inscription._id,
          etudiant: inscription.etudiant,
          type: "ANNEE",
          semestre: "S1",
          anneeUniversitaire: inscription.anneeUniversitaire,
          moyenne: moyenneArrondie,
          valide: moyenneArrondie >= 10,
          mention: mention
        });
        
        console.log(`   📊 Moyenne générale : ${moyenneArrondie}/20 (${mention || "Non validé"})`);
      }
      
      console.log("");
    }

    const totalResultats = await Resultat.countDocuments();
    console.log("=".repeat(50));
    console.log(`✅ Total résultats calculés: ${totalResultats}`);
    console.log("=".repeat(50));
    
    await mongoose.disconnect();
    console.log("\n✅ Tous les résultats ont été recalculés !");
    
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    console.error(error.stack);
  }
}

fixAllResults();