const { validationResult } = require("express-validator");
const Resultat = require("../models/Resultat");
const Inscription = require("../models/Inscription");
const Note = require("../models/Note");
const Evaluation = require("../models/Evaluation");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");

// ========== CALCULER LA MOYENNE D'UN ECUE POUR UN ÉTUDIANT ==========
const calculerMoyenneECUE = async (etudiantId, ecueId, inscriptionId) => {
  // Récupérer l'ECUE avec sa formule
  const ecue = await ECUE.findById(ecueId);
  if (!ecue) return null;

  // Récupérer toutes les évaluations de cet ECUE pour le groupe de l'étudiant
  const inscription = await Inscription.findById(inscriptionId).populate("groupe");
  if (!inscription) return null;

  const evaluations = await Evaluation.find({
    ecue: ecueId,
    groupe: inscription.groupe._id,
    actif: true,
  });

  // Récupérer les notes de l'étudiant pour ces évaluations
  const notes = [];
  for (const eval of evaluations) {
    const note = await Note.findOne({
      etudiant: etudiantId,
      evaluation: eval._id,
    });
    if (note) {
      notes.push({
        type: eval.type,
        valeur: note.valeur,
        coefficient: eval.coefficient || 1,
      });
    }
  }

  if (notes.length === 0) return null;

  // Calcul selon le régime
  let moyenne = 0;
  let sommeCoeffs = 0;

  switch (ecue.regime) {
    case "RM": // Régime Mixte (DS + Examen)
      const dsNotes = notes.filter(n => n.type.startsWith("DS"));
      const examenNote = notes.find(n => n.type === "EXAMEN");
      
      if (dsNotes.length > 0 && examenNote) {
        const moyenneDS = dsNotes.reduce((sum, n) => sum + n.valeur, 0) / dsNotes.length;
        moyenne = (3 * moyenneDS + 7 * examenNote.valeur) / 10;
      } else if (examenNote) {
        moyenne = examenNote.valeur;
      } else if (dsNotes.length > 0) {
        moyenne = dsNotes.reduce((sum, n) => sum + n.valeur, 0) / dsNotes.length;
      }
      break;

    case "CC": // Contrôle Continu
      for (const note of notes) {
        moyenne += note.valeur * note.coefficient;
        sommeCoeffs += note.coefficient;
      }
      moyenne = sommeCoeffs > 0 ? moyenne / sommeCoeffs : 0;
      break;

    case "SOUT": // Soutenance
      const soutenance = notes.find(n => n.type === "SOUTENANCE");
      moyenne = soutenance ? soutenance.valeur : 0;
      break;

    default:
      moyenne = notes.reduce((sum, n) => sum + n.valeur, 0) / notes.length;
  }

  return Math.round(moyenne * 100) / 100;
};

// ========== CALCULER LA MOYENNE D'UNE UE ==========
const calculerMoyenneUE = async (etudiantId, ueId, inscriptionId) => {
  const ue = await UE.findById(ueId);
  if (!ue) return null;

  const ecues = await ECUE.find({ ue: ueId, actif: true });
  
  let sommeNotes = 0;
  let sommeCoeffs = 0;

  for (const ecue of ecues) {
    const moyenneECUE = await calculerMoyenneECUE(etudiantId, ecue._id, inscriptionId);
    if (moyenneECUE !== null) {
      sommeNotes += moyenneECUE * ecue.coefficient;
      sommeCoeffs += ecue.coefficient;
    }
  }

  if (sommeCoeffs === 0) return null;
  
  const moyenne = sommeNotes / sommeCoeffs;
  return Math.round(moyenne * 100) / 100;
};

// ========== CALCULER ET ENREGISTRER LES RÉSULTATS ==========
exports.calculerResultats = async (req, res) => {
  try {
    const { inscriptionId, niveauCalcul } = req.body;
    // niveauCalcul: "ECUE", "UE", "SEMESTRE", "ANNEE"

    const inscription = await Inscription.findById(inscriptionId)
      .populate({
        path: "groupe",
        populate: {
          path: "niveau",
        },
      });

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Inscription introuvable",
      });
    }

    const etudiantId = inscription.etudiant;
    const anneeUniversitaire = inscription.anneeUniversitaire;
    const semestres = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"];
    const niveau = inscription.groupe.niveau;
    const semestreDebut = niveau.semestreDebut;
    const semestreFin = niveau.semestreFin;

    const results = [];

    // Calcul par ECUE
    if (niveauCalcul === "ECUE" || !niveauCalcul) {
      const ecues = await ECUE.find({ actif: true });
      for (const ecue of ecues) {
        const moyenne = await calculerMoyenneECUE(etudiantId, ecue._id, inscriptionId);
        if (moyenne !== null) {
          const ueParente = await UE.findById(ecue.ue);
          const resultat = await Resultat.findOneAndUpdate(
            {
              inscription: inscriptionId,
              ecue: ecue._id,
              type: "ECUE",
              semestre: ueParente?.semestre || "S1",
              anneeUniversitaire,
            },
            {
              etudiant: etudiantId,
              moyenne,
              valide: moyenne >= 10,
            },
            { upsert: true, new: true }
          );
          results.push(resultat);
        }
      }
    }

    // Calcul par UE
    if (niveauCalcul === "UE" || niveauCalcul === "SEMESTRE" || niveauCalcul === "ANNEE") {
      const ues = await UE.find({ niveau: niveau._id, actif: true });
      for (const ue of ues) {
        const moyenne = await calculerMoyenneUE(etudiantId, ue._id, inscriptionId);
        if (moyenne !== null) {
          const resultat = await Resultat.findOneAndUpdate(
            {
              inscription: inscriptionId,
              ue: ue._id,
              type: "UE",
              semestre: ue.semestre,
              anneeUniversitaire,
            },
            {
              etudiant: etudiantId,
              moyenne,
              valide: moyenne >= ue.credits ? 10 : 10, // seuil standard
            },
            { upsert: true, new: true }
          );
          results.push(resultat);
        }
      }
    }

    // Calcul par semestre
    if (niveauCalcul === "SEMESTRE" || niveauCalcul === "ANNEE") {
      for (const semestre of semestres) {
        const numSem = parseInt(semestre.substring(1));
        const numDebut = parseInt(semestreDebut.substring(1));
        const numFin = parseInt(semestreFin.substring(1));
        
        if (numSem >= numDebut && numSem <= numFin) {
          const uesSemestre = await UE.find({ niveau: niveau._id, semestre, actif: true });
          
          let sommeMoyennes = 0;
          let sommeCredits = 0;
          
          for (const ue of uesSemestre) {
            const resultatUE = await Resultat.findOne({
              inscription: inscriptionId,
              ue: ue._id,
              type: "UE",
              semestre,
            });
            if (resultatUE) {
              sommeMoyennes += resultatUE.moyenne * ue.credits;
              sommeCredits += ue.credits;
            }
          }
          
          if (sommeCredits > 0) {
            const moyenneSemestre = sommeMoyennes / sommeCredits;
            const resultat = await Resultat.findOneAndUpdate(
              {
                inscription: inscriptionId,
                type: "SEMESTRE",
                semestre,
                anneeUniversitaire,
              },
              {
                etudiant: etudiantId,
                moyenne: Math.round(moyenneSemestre * 100) / 100,
                valide: moyenneSemestre >= 10,
              },
              { upsert: true, new: true }
            );
            results.push(resultat);
          }
        }
      }
    }

    // Calcul par année
    if (niveauCalcul === "ANNEE") {
      const resultatsSemestres = await Resultat.find({
        inscription: inscriptionId,
        type: "SEMESTRE",
        anneeUniversitaire,
      });
      
      if (resultatsSemestres.length > 0) {
        const moyenneAnnuelle = resultatsSemestres.reduce((sum, r) => sum + r.moyenne, 0) / resultatsSemestres.length;
        
        let mention = "";
        if (moyenneAnnuelle >= 16) mention = "Très Bien";
        else if (moyenneAnnuelle >= 14) mention = "Bien";
        else if (moyenneAnnuelle >= 12) mention = "Assez Bien";
        else if (moyenneAnnuelle >= 10) mention = "Passable";
        
        const resultat = await Resultat.findOneAndUpdate(
          {
            inscription: inscriptionId,
            type: "ANNEE",
            semestre: "",
            anneeUniversitaire,
          },
          {
            etudiant: etudiantId,
            moyenne: Math.round(moyenneAnnuelle * 100) / 100,
            valide: moyenneAnnuelle >= 10,
            mention,
          },
          { upsert: true, new: true }
        );
        results.push(resultat);
        
        // Mettre à jour l'inscription
        inscription.moyenneAnnuelle = Math.round(moyenneAnnuelle * 100) / 100;
        inscription.valide = moyenneAnnuelle >= 10;
        inscription.mention = mention;
        await inscription.save();
      }
    }

    res.json({
      success: true,
      message: "Résultats calculés avec succès",
      count: results.length,
      results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== OBTENIR LES RÉSULTATS D'UN ÉTUDIANT ==========
exports.mesResultats = async (req, res) => {
  try {
    const { anneeUniversitaire, semestre, type } = req.query;

    // Trouver l'inscription active de l'étudiant
    const inscription = await Inscription.findOne({
      etudiant: req.user._id,
      statut: "active",
      ...(anneeUniversitaire && { anneeUniversitaire }),
    }).populate({
      path: "groupe",
      populate: { path: "niveau", populate: { path: "filiere" } },
    });

    if (!inscription) {
      return res.status(404).json({
        success: false,
        message: "Aucune inscription active trouvée",
      });
    }

    const filtre = {
      inscription: inscription._id,
    };
    if (type) filtre.type = type;
    if (semestre) filtre.semestre = semestre;
    if (anneeUniversitaire) filtre.anneeUniversitaire = anneeUniversitaire;

    const resultats = await Resultat.find(filtre)
      .populate("ecue", "codeECUE nom coefficient regime")
      .populate("ue", "codeUE nom credits coefficient")
      .sort({ semestre: 1, type: 1 });

    // Grouper par semestre
    const parSemestre = {};
    for (const res of resultats) {
      if (!parSemestre[res.semestre]) {
        parSemestre[res.semestre] = {
          ecues: [],
          ues: [],
          moyenneSemestre: null,
        };
      }
      if (res.type === "ECUE") parSemestre[res.semestre].ecues.push(res);
      if (res.type === "UE") parSemestre[res.semestre].ues.push(res);
      if (res.type === "SEMESTRE") parSemestre[res.semestre].moyenneSemestre = res.moyenne;
    }

    // Moyenne générale
    const resultatAnnuel = resultats.find(r => r.type === "ANNEE");

    res.json({
      success: true,
      inscription: {
        id: inscription._id,
        anneeUniversitaire: inscription.anneeUniversitaire,
        moyenneAnnuelle: inscription.moyenneAnnuelle,
        valide: inscription.valide,
        mention: inscription.mention,
      },
      parSemestre,
      resultats,
      moyenneGenerale: resultatAnnuel?.moyenne || null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========== CLASSEMENT PAR GROUPE ==========
exports.classementGroupe = async (req, res) => {
  try {
    const { groupeId, anneeUniversitaire } = req.params;

    const inscriptions = await Inscription.find({
      groupe: groupeId,
      anneeUniversitaire,
      statut: "active",
    }).populate("etudiant", "nom prenom email");

    const classement = [];
    for (const ins of inscriptions) {
      const resultatAnnuel = await Resultat.findOne({
        inscription: ins._id,
        type: "ANNEE",
      });
      classement.push({
        etudiant: ins.etudiant,
        moyenne: resultatAnnuel?.moyenne || 0,
        valide: resultatAnnuel?.valide || false,
        mention: resultatAnnuel?.mention || "",
      });
    }

    // Trier par moyenne décroissante
    classement.sort((a, b) => b.moyenne - a.moyenne);

    // Ajouter le rang
    classement.forEach((item, index) => {
      item.rang = index + 1;
    });

    res.json({
      success: true,
      total: classement.length,
      classement,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};