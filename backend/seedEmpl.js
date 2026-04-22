/**
 * SEED : Emploi du Temps + Cours pour Groupe 1 / CP1 / S1
 * Utilise les IDs existants extraits de la réponse API
 *
 * Usage : node seed.js
 * (depuis le dossier backend, avec MONGO_URI dans .env)
 */

require("dotenv").config();
const mongoose = require("mongoose");

// ── IDs extraits de votre base ──────────────────────────────────────
const IDS = {
  groupe:       "69e55bd551b1eb75a8d799dd",
  // UEs
  ue_info1:     "69e55bd551b1eb75a8d799c3",
  ue_math1:     "69e55bd551b1eb75a8d799bf",
  ue_phys1:     "69e55bd551b1eb75a8d799c1",
  // ECUEs
  ecue_alsd1:   "69e55bd551b1eb75a8d799d9",  // Algorithmique
  ecue_proc1:   "69e55bd551b1eb75a8d799db",  // Programmation C
  ecue_algb1:   "69e55bd551b1eb75a8d799d3",  // Algèbre 1
  ecue_anal1:   "69e55bd551b1eb75a8d799d1",  // Analyse 1
  ecue_elcin:   "69e55bd551b1eb75a8d799d7",  // Electrocinétique
  ecue_elmag:   "69e55bd551b1eb75a8d799d5",  // Electrostatique
};

// ── Schémas inline (évite d'importer les modèles avec leurs dépendances) ──
const seanceSchema = new mongoose.Schema({
  jourSemaine: String,
  heureDebut:  String,
  heureFin:    String,
  ecue:        mongoose.Schema.Types.ObjectId,
  enseignant:  { type: mongoose.Schema.Types.ObjectId, default: null },
  typeSeance:  String,
  salle:       String,
  semaine:     { type: Number, default: null },
});

const EmploiDuTemps = mongoose.model("EmploiDuTemps", new mongoose.Schema({
  groupe:             mongoose.Schema.Types.ObjectId,
  semestre:           String,
  anneeUniversitaire: String,
  seances:            [seanceSchema],
  actif:              { type: Boolean, default: true },
}, { timestamps: true }));

const Cours = mongoose.model("Cours", new mongoose.Schema({
  titre:          String,
  description:    { type: String, default: "" },
  ecue:           mongoose.Schema.Types.ObjectId,
  enseignant:     mongoose.Schema.Types.ObjectId,
  fichierSupport: { type: String, default: null },
  visible:        { type: Boolean, default: true },
  typeFichier:    { type: String, default: "pdf" },
  nombreVues:     { type: Number, default: 0 },
}, { timestamps: true }));

// ── Enseignant fictif (on prend le 1er admin/enseignant trouvé) ─────
async function getEnseignantId() {
  const User = mongoose.connection.db.collection("users");
  const u = await User.findOne({ role: { $in: ["enseignant", "admin"] } });
  return u ? u._id : null;
}

// ── SEED EDT ────────────────────────────────────────────────────────
async function seedEDT(enseignantId) {
  // Supprimer l'EDT existant pour ce groupe/semestre
  await EmploiDuTemps.deleteMany({
    groupe: IDS.groupe,
    semestre: "S1",
    anneeUniversitaire: "2024-2025",
  });

  const seances = [
    // ── Lundi ──
    {
      jourSemaine: "Lundi",
      heureDebut:  "08:30",
      heureFin:    "10:00",
      ecue:        IDS.ecue_alsd1,
      enseignant:  enseignantId,
      typeSeance:  "CM",
      salle:       "Amphi A",
    },
    {
      jourSemaine: "Lundi",
      heureDebut:  "10:30",
      heureFin:    "12:00",
      ecue:        IDS.ecue_anal1,
      enseignant:  enseignantId,
      typeSeance:  "TD",
      salle:       "Salle 12",
    },
    {
      jourSemaine: "Lundi",
      heureDebut:  "14:00",
      heureFin:    "15:30",
      ecue:        IDS.ecue_proc1,
      enseignant:  enseignantId,
      typeSeance:  "TP",
      salle:       "Labo Info 1",
    },

    // ── Mardi ──
    {
      jourSemaine: "Mardi",
      heureDebut:  "08:30",
      heureFin:    "10:00",
      ecue:        IDS.ecue_algb1,
      enseignant:  enseignantId,
      typeSeance:  "CM",
      salle:       "Amphi B",
    },
    {
      jourSemaine: "Mardi",
      heureDebut:  "10:30",
      heureFin:    "12:00",
      ecue:        IDS.ecue_elmag,
      enseignant:  enseignantId,
      typeSeance:  "CM",
      salle:       "Amphi A",
    },
    {
      jourSemaine: "Mardi",
      heureDebut:  "14:00",
      heureFin:    "15:30",
      ecue:        IDS.ecue_alsd1,
      enseignant:  enseignantId,
      typeSeance:  "TD",
      salle:       "Salle 08",
    },

    // ── Mercredi ──
    {
      jourSemaine: "Mercredi",
      heureDebut:  "08:30",
      heureFin:    "10:00",
      ecue:        IDS.ecue_elcin,
      enseignant:  enseignantId,
      typeSeance:  "CM",
      salle:       "Amphi A",
    },
    {
      jourSemaine: "Mercredi",
      heureDebut:  "10:30",
      heureFin:    "12:00",
      ecue:        IDS.ecue_algb1,
      enseignant:  enseignantId,
      typeSeance:  "TD",
      salle:       "Salle 05",
    },
    {
      jourSemaine: "Mercredi",
      heureDebut:  "14:00",
      heureFin:    "15:30",
      ecue:        IDS.ecue_elcin,
      enseignant:  enseignantId,
      typeSeance:  "TP",
      salle:       "Labo Physique",
    },

    // ── Jeudi ──
    {
      jourSemaine: "Jeudi",
      heureDebut:  "08:30",
      heureFin:    "10:00",
      ecue:        IDS.ecue_anal1,
      enseignant:  enseignantId,
      typeSeance:  "CM",
      salle:       "Amphi B",
    },
    {
      jourSemaine: "Jeudi",
      heureDebut:  "10:30",
      heureFin:    "12:00",
      ecue:        IDS.ecue_proc1,
      enseignant:  enseignantId,
      typeSeance:  "CM",
      salle:       "Amphi A",
    },
    {
      jourSemaine: "Jeudi",
      heureDebut:  "14:00",
      heureFin:    "15:30",
      ecue:        IDS.ecue_elmag,
      enseignant:  enseignantId,
      typeSeance:  "TD",
      salle:       "Salle 10",
    },

    // ── Vendredi ──
    {
      jourSemaine: "Vendredi",
      heureDebut:  "08:30",
      heureFin:    "10:00",
      ecue:        IDS.ecue_alsd1,
      enseignant:  enseignantId,
      typeSeance:  "TP",
      salle:       "Labo Info 2",
    },
    {
      jourSemaine: "Vendredi",
      heureDebut:  "10:30",
      heureFin:    "12:00",
      ecue:        IDS.ecue_elmag,
      enseignant:  enseignantId,
      typeSeance:  "TP",
      salle:       "Labo Physique",
    },
  ];

  const edt = await EmploiDuTemps.create({
    groupe:             IDS.groupe,
    semestre:           "S1",
    anneeUniversitaire: "2024-2025",
    seances,
    actif:              true,
  });

  console.log(`✅ EDT créé : ${edt._id} (${edt.seances.length} séances)`);
}

// ── SEED COURS ───────────────────────────────────────────────────────
async function seedCours(enseignantId) {
  await Cours.deleteMany({
    ecue: { $in: Object.values(IDS).filter((_, i) => i >= 3) },
  });

  const tousLesCours = [
    // ── Algorithmique ──
    {
      titre:          "Cours 1 – Introduction à l'algorithmique",
      description:    "Notions de base : variables, types, instructions séquentielles",
      ecue:           IDS.ecue_alsd1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     14,
    },
    {
      titre:          "Cours 2 – Structures de contrôle",
      description:    "Conditions if/else, boucles for, while, do-while",
      ecue:           IDS.ecue_alsd1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     9,
    },
    {
      titre:          "TD 1 – Exercices algorithmiques",
      description:    "Série d'exercices corrigés sur les structures de base",
      ecue:           IDS.ecue_alsd1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     22,
    },
    {
      titre:          "Cours 3 – Tableaux et matrices",
      description:    "Manipulation des tableaux 1D et 2D en algorithmique",
      ecue:           IDS.ecue_alsd1,
      enseignant:     enseignantId,
      typeFichier:    "presentation",
      fichierSupport: null,
      nombreVues:     7,
    },

    // ── Programmation C ──
    {
      titre:          "Cours 1 – Introduction au langage C",
      description:    "Structure d'un programme C, compilation, types de données",
      ecue:           IDS.ecue_proc1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     18,
    },
    {
      titre:          "Cours 2 – Pointeurs en C",
      description:    "Déclaration, initialisation et manipulation des pointeurs",
      ecue:           IDS.ecue_proc1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     11,
    },
    {
      titre:          "TP 1 – Premiers programmes en C",
      description:    "Énoncés des TP : calculs, boucles et fonctions simples",
      ecue:           IDS.ecue_proc1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     25,
    },

    // ── Algèbre 1 ──
    {
      titre:          "Cours 1 – Espaces vectoriels",
      description:    "Définition, sous-espaces vectoriels, bases et dimension",
      ecue:           IDS.ecue_algb1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     10,
    },
    {
      titre:          "Cours 2 – Applications linéaires",
      description:    "Noyau, image, rang et théorème du rang",
      ecue:           IDS.ecue_algb1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     8,
    },
    {
      titre:          "TD 1 – Déterminants et systèmes linéaires",
      description:    "Exercices corrigés sur le calcul de déterminants et la résolution de systèmes",
      ecue:           IDS.ecue_algb1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     20,
    },

    // ── Analyse 1 ──
    {
      titre:          "Cours 1 – Suites réelles",
      description:    "Convergence, limites, suites monotones et suites de Cauchy",
      ecue:           IDS.ecue_anal1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     13,
    },
    {
      titre:          "Cours 2 – Fonctions de variable réelle",
      description:    "Continuité, dérivabilité, théorèmes de Rolle et des accroissements finis",
      ecue:           IDS.ecue_anal1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     6,
    },
    {
      titre:          "Cours 3 – Intégration",
      description:    "Intégrale de Riemann, primitives, intégration par parties",
      ecue:           IDS.ecue_anal1,
      enseignant:     enseignantId,
      typeFichier:    "presentation",
      fichierSupport: null,
      nombreVues:     5,
    },
    {
      titre:          "TD 2 – Séries numériques",
      description:    "Convergence, critères de d'Alembert, de Cauchy et de Riemann",
      ecue:           IDS.ecue_anal1,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     17,
    },

    // ── Electrocinétique ──
    {
      titre:          "Cours 1 – Lois de Kirchhoff",
      description:    "Loi des nœuds, loi des mailles et méthodes d'analyse",
      ecue:           IDS.ecue_elcin,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     12,
    },
    {
      titre:          "Cours 2 – Régimes transitoires RC et RL",
      description:    "Équations différentielles, constantes de temps, réponses indicielle",
      ecue:           IDS.ecue_elcin,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     9,
    },
    {
      titre:          "TP 1 – Mesures en circuit DC",
      description:    "Procédures et compte-rendus du TP : voltmètre, ampèremètre, oscilloscope",
      ecue:           IDS.ecue_elcin,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     15,
    },

    // ── Electrostatique - Magnétostatique ──
    {
      titre:          "Cours 1 – Champ électrostatique",
      description:    "Loi de Coulomb, champ et potentiel électrostatique, théorème de Gauss",
      ecue:           IDS.ecue_elmag,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     11,
    },
    {
      titre:          "Cours 2 – Dipôle électrostatique",
      description:    "Moment dipolaire, champ et potentiel dipolaire, dipôle dans un champ extérieur",
      ecue:           IDS.ecue_elmag,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     7,
    },
    {
      titre:          "Cours 3 – Magnétostatique",
      description:    "Loi de Biot-Savart, théorème d'Ampère, champ magnétique des distributions",
      ecue:           IDS.ecue_elmag,
      enseignant:     enseignantId,
      typeFichier:    "presentation",
      fichierSupport: null,
      nombreVues:     8,
    },
    {
      titre:          "TD 1 – Exercices d'électrostatique corrigés",
      description:    "Condensateurs plans, cylindriques, sphériques – énergie électrostatique",
      ecue:           IDS.ecue_elmag,
      enseignant:     enseignantId,
      typeFichier:    "pdf",
      fichierSupport: null,
      nombreVues:     19,
    },
  ];

  const inserted = await Cours.insertMany(tousLesCours);
  console.log(`✅ ${inserted.length} cours insérés`);

  // Résumé par ECUE
  const parECUE = {};
  for (const c of inserted) {
    const key = c.ecue.toString();
    parECUE[key] = (parECUE[key] || 0) + 1;
  }
  const noms = {
    [IDS.ecue_alsd1]: "Algorithmique",
    [IDS.ecue_proc1]: "Programmation C",
    [IDS.ecue_algb1]: "Algèbre 1",
    [IDS.ecue_anal1]: "Analyse 1",
    [IDS.ecue_elcin]: "Electrocinétique",
    [IDS.ecue_elmag]: "Electrostatique",
  };
  for (const [id, count] of Object.entries(parECUE)) {
    console.log(`   • ${noms[id] || id} : ${count} cours`);
  }
}

// ── MAIN ─────────────────────────────────────────────────────────────
async function main() {
  console.log("🔌 Connexion à MongoDB...");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connecté\n");

  const enseignantId = await getEnseignantId();
  if (!enseignantId) {
    console.warn("⚠️  Aucun enseignant/admin trouvé – les cours n'auront pas d'enseignant lié");
  } else {
    console.log(`👤 Enseignant utilisé : ${enseignantId}\n`);
  }

  console.log("📅 Seed EDT...");
  await seedEDT(enseignantId);

  console.log("\n📚 Seed Cours...");
  await seedCours(enseignantId);

  console.log("\n🎉 Seed terminé avec succès !");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("❌ Erreur seed :", err.message);
  mongoose.disconnect();
  process.exit(1);
});