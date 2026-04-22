const Note = require("../models/Note");
const Evaluation = require("../models/Evaluation");
const ECUE = require("../models/ECUE");
const UE = require("../models/UE");
const Resultat = require("../models/Resultat");
const Inscription = require("../models/Inscription");
const Groupe = require("../models/Groupe");  // ← AJOUTER CETTE LIGNE

/**
 * Calcule la moyenne d'un ECUE pour un étudiant selon son régime
 * @param {string} etudiantId - ID de l'étudiant
 * @param {string} ecueId - ID de l'ECUE
 * @param {string} inscriptionId - ID de l'inscription
 * @returns {Promise<Object>} - { moyenne, notes, valide }
 */
async function calculerMoyenneECUE(etudiantId, ecueId, inscriptionId) {
  try {
    // Récupérer l'ECUE
    const ecue = await ECUE.findById(ecueId);
    if (!ecue) return { moyenne: null, notes: [], valide: false, message: "ECUE non trouvé" };

    // Récupérer l'inscription pour avoir le groupe
    const inscription = await Inscription.findById(inscriptionId).populate("groupe");
    if (!inscription) return { moyenne: null, notes: [], valide: false, message: "Inscription non trouvée" };

    // Récupérer toutes les évaluations de cet ECUE pour ce groupe
    const evaluations = await Evaluation.find({
      ecue: ecueId,
      groupe: inscription.groupe._id,
      actif: true
    });

    // Récupérer les notes de l'étudiant pour ces évaluations
    const notesDetails = [];
    for (const eval of evaluations) {
      const note = await Note.findOne({
        etudiant: etudiantId,
        evaluation: eval._id
      });
      
      notesDetails.push({
        type: eval.type,
        titre: eval.titre,
        valeur: note ? note.valeur : null,
        coefficient: eval.coefficient || 1,
        date: eval.date,
        evaluationId: eval._id
      });
    }

    // Filtrer les notes existantes
    const notesExistantes = notesDetails.filter(n => n.valeur !== null);
    
    if (notesExistantes.length === 0) {
      return { moyenne: null, notes: notesDetails, valide: false, message: "Aucune note saisie" };
    }

    let moyenne = 0;
    let methode = "";

    // Calcul selon le régime de l'ECUE
    switch (ecue.regime) {
      case "RM": // Régime Mixte (DS + Examen)
        const dsNotes = notesExistantes.filter(n => n.type.startsWith("DS"));
        const examenNote = notesExistantes.find(n => n.type === "EXAMEN");
        
        if (dsNotes.length > 0 && examenNote) {
          const moyenneDS = dsNotes.reduce((sum, n) => sum + n.valeur, 0) / dsNotes.length;
          moyenne = (3 * moyenneDS + 7 * examenNote.valeur) / 10;
          methode = "RM: (3×MoyenneDS + 7×Examen)/10";
        } else if (examenNote) {
          moyenne = examenNote.valeur;
          methode = "RM: Uniquement examen";
        } else if (dsNotes.length > 0) {
          moyenne = dsNotes.reduce((sum, n) => sum + n.valeur, 0) / dsNotes.length;
          methode = "RM: Uniquement DS";
        } else {
          moyenne = notesExistantes[0].valeur;
          methode = "RM: Note unique";
        }
        break;

      case "CC": // Contrôle Continu
        let sommePonderee = 0;
        let sommeCoeffs = 0;
        for (const note of notesExistantes) {
          sommePonderee += note.valeur * note.coefficient;
          sommeCoeffs += note.coefficient;
        }
        moyenne = sommeCoeffs > 0 ? sommePonderee / sommeCoeffs : 0;
        methode = "CC: Moyenne pondérée par coefficient";
        break;

      case "SOUT": // Soutenance
        const soutenance = notesExistantes.find(n => n.type === "SOUTENANCE");
        moyenne = soutenance ? soutenance.valeur : 0;
        methode = "SOUT: Note de soutenance";
        break;

      default:
        // Par défaut, moyenne simple
        moyenne = notesExistantes.reduce((sum, n) => sum + n.valeur, 0) / notesExistantes.length;
        methode = "Défaut: Moyenne simple";
    }

    moyenne = Math.round(moyenne * 100) / 100;
    const valide = moyenne >= 10;

    return {
      moyenne,
      notes: notesDetails,
      valide,
      methode,
      regime: ecue.regime,
      coefficient: ecue.coefficient
    };
  } catch (error) {
    console.error("Erreur calcul ECUE:", error);
    return { moyenne: null, notes: [], valide: false, message: error.message };
  }
}

/**
 * Calcule la moyenne d'une UE pour un étudiant
 * @param {string} etudiantId - ID de l'étudiant
 * @param {string} ueId - ID de l'UE
 * @param {string} inscriptionId - ID de l'inscription
 * @returns {Promise<Object>} - { moyenne, ecuesDetails, valide }
 */
async function calculerMoyenneUE(etudiantId, ueId, inscriptionId) {
  try {
    const ue = await UE.findById(ueId);
    if (!ue) return { moyenne: null, valide: false, message: "UE non trouvée" };

    const ecues = await ECUE.find({ ue: ueId, actif: true });
    
    let sommeMoyennes = 0;
    let sommeCoeffs = 0;
    const ecuesDetails = [];

    for (const ecue of ecues) {
      const resultatECUE = await calculerMoyenneECUE(etudiantId, ecue._id, inscriptionId);
      
      ecuesDetails.push({
        ecue: {
          id: ecue._id,
          codeECUE: ecue.codeECUE,
          nom: ecue.nom,
          coefficient: ecue.coefficient,
          regime: ecue.regime
        },
        moyenne: resultatECUE.moyenne,
        valide: resultatECUE.valide,
        notes: resultatECUE.notes
      });

      if (resultatECUE.moyenne !== null) {
        sommeMoyennes += resultatECUE.moyenne * ecue.coefficient;
        sommeCoeffs += ecue.coefficient;
      }
    }

    let moyenne = null;
    let valide = false;
    
    if (sommeCoeffs > 0) {
      moyenne = Math.round((sommeMoyennes / sommeCoeffs) * 100) / 100;
      valide = moyenne >= 10;
    }

    return {
      ue: {
        id: ue._id,
        codeUE: ue.codeUE,
        nom: ue.nom,
        credits: ue.credits,
        coefficient: ue.coefficient
      },
      moyenne,
      valide,
      ecuesDetails,
      methode: "Moyenne des ECUE pondérée par leurs coefficients"
    };
  } catch (error) {
    console.error("Erreur calcul UE:", error);
    return { moyenne: null, valide: false, message: error.message };
  }
}

/**
 * Calcule la moyenne d'un semestre pour un étudiant
 * @param {string} etudiantId - ID de l'étudiant
 * @param {string} inscriptionId - ID de l'inscription
 * @param {string} semestre - Semestre (S1, S2, etc.)
 * @returns {Promise<Object>} - { moyenne, uesDetails, valide, creditsValides, creditsTotal }
 */
async function calculerMoyenneSemestre(etudiantId, inscriptionId, semestre) {
  try {
    const inscription = await Inscription.findById(inscriptionId).populate({
      path: "groupe",
      populate: { path: "niveau" }
    });
    
    if (!inscription) return { moyenne: null, valide: false, message: "Inscription non trouvée" };

    const ues = await UE.find({
      niveau: inscription.groupe.niveau._id,
      semestre: semestre,
      actif: true
    });

    let sommeMoyennes = 0;
    let sommeCredits = 0;
    const uesDetails = [];

    for (const ue of ues) {
      const resultatUE = await calculerMoyenneUE(etudiantId, ue._id, inscriptionId);
      
      uesDetails.push({
        ue: resultatUE.ue,
        moyenne: resultatUE.moyenne,
        valide: resultatUE.valide,
        ecues: resultatUE.ecuesDetails
      });

      if (resultatUE.moyenne !== null) {
        sommeMoyennes += resultatUE.moyenne * ue.credits;
        sommeCredits += ue.credits;
      }
    }

    let moyenne = null;
    let valide = false;
    
    if (sommeCredits > 0) {
      moyenne = Math.round((sommeMoyennes / sommeCredits) * 100) / 100;
      valide = moyenne >= 10;
    }

    // Vérifier si tous les ECUE obligatoires sont validés
    const ecuesNonValides = [];
    for (const ueDetail of uesDetails) {
      for (const ecue of ueDetail.ecues || []) {
        if (ecue.moyenne !== null && !ecue.valide) {
          ecuesNonValides.push(ecue.ecue?.codeECUE || "Inconnu");
        }
      }
    }

    return {
      semestre,
      moyenne,
      valide,
      creditsValides: sommeCredits,
      creditsTotal: 30,
      uesDetails,
      ecuesNonValides,
      tauxReussite: sommeCredits > 0 ? Math.round((sommeCredits / 30) * 100) : 0
    };
  } catch (error) {
    console.error("Erreur calcul semestre:", error);
    return { moyenne: null, valide: false, message: error.message };
  }
}

/**
 * Calcule la moyenne annuelle pour un étudiant
 * @param {string} etudiantId - ID de l'étudiant
 * @param {string} inscriptionId - ID de l'inscription
 * @returns {Promise<Object>} - { moyenne, semestresDetails, valide, mention }
 */
async function calculerMoyenneAnnuelle(etudiantId, inscriptionId) {
  try {
    const inscription = await Inscription.findById(inscriptionId).populate({
      path: "groupe",
      populate: { path: "niveau" }
    });
    
    if (!inscription) return { moyenne: null, valide: false, message: "Inscription non trouvée" };

    const semestreDebut = inscription.groupe.niveau.semestreDebut;
    const semestreFin = inscription.groupe.niveau.semestreFin;
    
    const semestres = [];
    const numDebut = parseInt(semestreDebut.substring(1));
    const numFin = parseInt(semestreFin.substring(1));
    
    for (let i = numDebut; i <= numFin; i++) {
      semestres.push(`S${i}`);
    }

    let sommeMoyennes = 0;
    let semestresValides = 0;
    const semestresDetails = [];

    for (const semestre of semestres) {
      const resultatSemestre = await calculerMoyenneSemestre(etudiantId, inscriptionId, semestre);
      semestresDetails.push(resultatSemestre);
      
      if (resultatSemestre.moyenne !== null) {
        sommeMoyennes += resultatSemestre.moyenne;
        semestresValides++;
      }
    }

    let moyenneAnnuelle = null;
    let valide = false;
    let mention = "";
    
    if (semestresValides > 0) {
      moyenneAnnuelle = Math.round((sommeMoyennes / semestresValides) * 100) / 100;
      valide = moyenneAnnuelle >= 10;
      
      // Déterminer la mention
      if (moyenneAnnuelle >= 18) mention = "Excellent";
      else if (moyenneAnnuelle >= 16) mention = "Très Bien";
      else if (moyenneAnnuelle >= 14) mention = "Bien";
      else if (moyenneAnnuelle >= 12) mention = "Assez Bien";
      else if (moyenneAnnuelle >= 10) mention = "Passable";
    }

    return {
      moyenne: moyenneAnnuelle,
      valide,
      mention,
      semestresDetails,
      methode: "Moyenne des semestres"
    };
  } catch (error) {
    console.error("Erreur calcul annuel:", error);
    return { moyenne: null, valide: false, message: error.message };
  }
}

/**
 * Sauvegarde tous les résultats en base de données
 * @param {string} etudiantId - ID de l'étudiant
 * @param {string} inscriptionId - ID de l'inscription
 * @returns {Promise<Object>} - Résultats sauvegardés
 */
async function sauvegarderTousLesResultats(etudiantId, inscriptionId) {
  try {
    const inscription = await Inscription.findById(inscriptionId);
    if (!inscription) throw new Error("Inscription non trouvée");

    const resultatsSauvegardes = [];

    // 1. Calculer et sauvegarder les résultats par ECUE
    const ecues = await ECUE.find({ actif: true });
    for (const ecue of ecues) {
      const resultat = await calculerMoyenneECUE(etudiantId, ecue._id, inscriptionId);
      
      if (resultat.moyenne !== null) {
        const ueParente = await UE.findById(ecue.ue);
        const saved = await Resultat.findOneAndUpdate(
          {
            inscription: inscriptionId,
            etudiant: etudiantId,
            ecue: ecue._id,
            type: "ECUE",
            semestre: ueParente?.semestre || "S1",
            anneeUniversitaire: inscription.anneeUniversitaire
          },
          {
            moyenne: resultat.moyenne,
            valide: resultat.valide
          },
          { upsert: true, new: true }
        );
        resultatsSauvegardes.push(saved);
      }
    }

    // 2. Calculer et sauvegarder les résultats par UE
    const ues = await UE.find({ actif: true });
    for (const ue of ues) {
      const resultat = await calculerMoyenneUE(etudiantId, ue._id, inscriptionId);
      
      if (resultat.moyenne !== null) {
        const saved = await Resultat.findOneAndUpdate(
          {
            inscription: inscriptionId,
            etudiant: etudiantId,
            ue: ue._id,
            type: "UE",
            semestre: ue.semestre,
            anneeUniversitaire: inscription.anneeUniversitaire
          },
          {
            moyenne: resultat.moyenne,
            valide: resultat.valide
          },
          { upsert: true, new: true }
        );
        resultatsSauvegardes.push(saved);
      }
    }

    // 3. Calculer et sauvegarder les résultats par semestre
    const niveau = await inscription.populate("groupe.niveau");
    const semestreDebut = inscription.groupe.niveau.semestreDebut;
    const semestreFin = inscription.groupe.niveau.semestreFin;
    
    const numDebut = parseInt(semestreDebut.substring(1));
    const numFin = parseInt(semestreFin.substring(1));
    
    for (let i = numDebut; i <= numFin; i++) {
      const semestre = `S${i}`;
      const resultat = await calculerMoyenneSemestre(etudiantId, inscriptionId, semestre);
      
      if (resultat.moyenne !== null) {
        const saved = await Resultat.findOneAndUpdate(
          {
            inscription: inscriptionId,
            etudiant: etudiantId,
            type: "SEMESTRE",
            semestre: semestre,
            anneeUniversitaire: inscription.anneeUniversitaire
          },
          {
            moyenne: resultat.moyenne,
            valide: resultat.valide
          },
          { upsert: true, new: true }
        );
        resultatsSauvegardes.push(saved);
      }
    }

    // 4. Calculer et sauvegarder le résultat annuel
    const resultatAnnuel = await calculerMoyenneAnnuelle(etudiantId, inscriptionId);
    
    if (resultatAnnuel.moyenne !== null) {
      const saved = await Resultat.findOneAndUpdate(
        {
          inscription: inscriptionId,
          etudiant: etudiantId,
          type: "ANNEE",
          semestre: "",
          anneeUniversitaire: inscription.anneeUniversitaire
        },
        {
          moyenne: resultatAnnuel.moyenne,
          valide: resultatAnnuel.valide,
          mention: resultatAnnuel.mention
        },
        { upsert: true, new: true }
      );
      resultatsSauvegardes.push(saved);
      
      // Mettre à jour l'inscription
      inscription.moyenneAnnuelle = resultatAnnuel.moyenne;
      inscription.valide = resultatAnnuel.valide;
      inscription.mention = resultatAnnuel.mention;
      await inscription.save();
    }

    return {
      success: true,
      message: "Tous les résultats ont été calculés et sauvegardés",
      total: resultatsSauvegardes.length,
      resultats: resultatsSauvegardes,
      synthese: {
        moyenneAnnuelle: resultatAnnuel.moyenne,
        valide: resultatAnnuel.valide,
        mention: resultatAnnuel.mention
      }
    };
  } catch (error) {
    console.error("Erreur sauvegarde résultats:", error);
    return { success: false, message: error.message };
  }
}

/**
 * Génère le relevé de notes complet pour un étudiant
 * @param {string} etudiantId - ID de l'étudiant
 * @param {string} anneeUniversitaire - Année universitaire
 * @returns {Promise<Object>} - Relevé de notes complet
 */
async function genererReleveNotes(etudiantId, anneeUniversitaire) {
  try {
    const inscription = await Inscription.findOne({
      etudiant: etudiantId,
      anneeUniversitaire: anneeUniversitaire
    }).populate({
      path: "groupe",
      populate: {
        path: "niveau",
        populate: { path: "filiere" }
      }
    });

    if (!inscription) {
      return { success: false, message: "Aucune inscription trouvée pour cette année" };
    }

    const resultats = await Resultat.find({
      inscription: inscription._id,
      anneeUniversitaire: anneeUniversitaire
    })
      .populate("ecue", "codeECUE nom coefficient regime")
      .populate("ue", "codeUE nom credits")
      .sort({ semestre: 1, type: 1 });

    // Organiser par semestre
    const parSemestre = {};
    for (const res of resultats) {
      if (!parSemestre[res.semestre]) {
        parSemestre[res.semestre] = {
          ecues: [],
          ues: [],
          moyenneSemestre: null
        };
      }
      if (res.type === "ECUE") parSemestre[res.semestre].ecues.push(res);
      if (res.type === "UE") parSemestre[res.semestre].ues.push(res);
      if (res.type === "SEMESTRE") parSemestre[res.semestre].moyenneSemestre = res.moyenne;
    }

    const resultatAnnuel = resultats.find(r => r.type === "ANNEE");

    return {
      success: true,
      etudiant: {
        id: inscription.etudiant,
        nom: inscription.etudiant?.nom,
        prenom: inscription.etudiant?.prenom
      },
      filiere: inscription.groupe?.niveau?.filiere?.nom,
      niveau: inscription.groupe?.niveau?.nom,
      groupe: inscription.groupe?.nom,
      anneeUniversitaire: inscription.anneeUniversitaire,
      parSemestre,
      resultatAnnuel: {
        moyenne: resultatAnnuel?.moyenne || null,
        valide: resultatAnnuel?.valide || false,
        mention: resultatAnnuel?.mention || ""
      }
    };
  } catch (error) {
    console.error("Erreur génération relevé:", error);
    return { success: false, message: error.message };
  }
}

module.exports = {
  calculerMoyenneECUE,
  calculerMoyenneUE,
  calculerMoyenneSemestre,
  calculerMoyenneAnnuelle,
  sauvegarderTousLesResultats,
  genererReleveNotes
};