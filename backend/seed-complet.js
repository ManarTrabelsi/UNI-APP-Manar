require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ========== MODÈLES ==========
const User = require("./src/models/User");
const Filiere = require("./src/models/Filiere");
const Niveau = require("./src/models/Niveau");
const Groupe = require("./src/models/Groupe");
const UE = require("./src/models/UE");
const ECUE = require("./src/models/ECUE");
const AnneeUniversitaire = require("./src/models/AnneeUniversitaire");
const Inscription = require("./src/models/Inscription");
const Evaluation = require("./src/models/Evaluation");
const Note = require("./src/models/Note");
const Resultat = require("./src/models/Resultat");

// ========== DONNÉES DES FILIÈRES ==========
const filieresData = [
  {
    code: "INFO",
    nom: "Informatique",
    departement: "informatique",
    description: "Filière Informatique - Génie Logiciel, Systèmes Embarqués, IoT",
  },
  {
    code: "EEA",
    nom: "Electronique Electrotechnique Automatique",
    departement: "electronique",
    description: "Filière EEA - Automatique, Electronique Industrielle, Systèmes Embarqués",
  },
  {
    code: "GMC",
    nom: "Génie Mécanique",
    departement: "mecanique",
    description: "Filière Génie Mécanique - Conception, Productique, Mécatronique",
  },
  {
    code: "GC",
    nom: "Génie Civil",
    departement: "civil",
    description: "Filière Génie Civil - Bâtiments, Ponts et Chaussées",
  },
  {
    code: "GE",
    nom: "Génie Energétique",
    departement: "energetique",
    description: "Filière Génie Energétique - Froid et Climatisation",
  },
];

// ========== DONNÉES DES NIVEAUX ==========
const niveauxData = [
  { nom: "CP1", cycle: "preparatoire", semestreDebut: "S1", semestreFin: "S2", creditTotal: 60 },
  { nom: "CP2", cycle: "preparatoire", semestreDebut: "S3", semestreFin: "S4", creditTotal: 60 },
  { nom: "ING1", cycle: "ingenieur", semestreDebut: "S5", semestreFin: "S6", creditTotal: 60 },
  { nom: "ING2", cycle: "ingenieur", semestreDebut: "S7", semestreFin: "S8", creditTotal: 60 },
  { nom: "ING3", cycle: "ingenieur", semestreDebut: "S9", semestreFin: "S10", creditTotal: 60 },
  { nom: "L1", cycle: "licence", semestreDebut: "S1", semestreFin: "S2", creditTotal: 60 },
  { nom: "L2", cycle: "licence", semestreDebut: "S3", semestreFin: "S4", creditTotal: 60 },
  { nom: "L3", cycle: "licence", semestreDebut: "S5", semestreFin: "S6", creditTotal: 60 },
  { nom: "M1", cycle: "master", semestreDebut: "S7", semestreFin: "S8", creditTotal: 60 },
  { nom: "M2", cycle: "master", semestreDebut: "S9", semestreFin: "S10", creditTotal: 60 },
];

// ========== DONNÉES DES UE ==========
const uesData = [
  { codeUE: "CP1-MATH1", nom: "Mathématiques 1", credits: 4, coefficient: 2, semestre: "S1" },
  { codeUE: "CP1-PHYS1", nom: "Physique 1", credits: 4, coefficient: 2, semestre: "S1" },
  { codeUE: "CP1-INFO1", nom: "Informatique 1", credits: 6, coefficient: 3, semestre: "S1" },
  { codeUE: "CP1-TRANS1", nom: "Transversale 1", credits: 5, coefficient: 2.5, semestre: "S1" },
  { codeUE: "CP1-MATH2", nom: "Mathématiques 2", credits: 4, coefficient: 2, semestre: "S2" },
  { codeUE: "CP1-PHYS2", nom: "Physique 2", credits: 3, coefficient: 1.5, semestre: "S2" },
  { codeUE: "CP1-INFO2", nom: "Informatique 2", credits: 6, coefficient: 3, semestre: "S2" },
  { codeUE: "CP1-ELEC", nom: "Electronique", credits: 5, coefficient: 2.5, semestre: "S2" },
  { codeUE: "CP1-TRANS2", nom: "Transversale 2", credits: 4, coefficient: 2, semestre: "S2" },
];

// ========== DONNÉES DES ECUE ==========
const ecuesData = [
  { codeECUE: "CP1-ANAL1", nom: "Analyse 1", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ALGB1", nom: "Algèbre 1", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ELMAG", nom: "Electrostatique - Magnétostatique", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ELCIN", nom: "Electrocinétique", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ALSD1", nom: "Algorithmique", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 3, tpHeures: 0 },
  { codeECUE: "CP1-PROC1", nom: "Programmation C", coefficient: 0.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 0, tpHeures: 0 },
];

// ========== UTILISATEURS ==========
const usersData = [
  { nom: "Admin", prenom: "Super", email: "admin@issatso.rnu.tn", password: "admin123", role: "admin" },
  { nom: "Ben Ali", prenom: "Scolarite", email: "scolarite@issatso.rnu.tn", password: "scolarite123", role: "scolarite" },
  { nom: "Zoghlami", prenom: "Manel", email: "manel.zoghlami@issatso.rnu.tn", password: "etudiant123", role: "etudiant" },
  { nom: "Bouzid", prenom: "Ahmed", email: "ahmed.bouzid@issatso.rnu.tn", password: "etudiant123", role: "etudiant" },
  { nom: "Ben Salem", prenom: "Hela", email: "hela.bensalem@issatso.rnu.tn", password: "etudiant123", role: "etudiant" },
  { nom: "Gharbi", prenom: "Mohamed", email: "mohamed.gharbi@issatso.rnu.tn", password: "enseignant123", role: "enseignant" },
];

// ========== ANNÉES UNIVERSITAIRES ==========
const anneesData = [
  { annee: "2024-2025", actif: true, dateDebut: new Date("2024-09-15"), dateFin: new Date("2025-06-30"), dateDebutS1: new Date("2024-09-15"), dateFinS1: new Date("2025-01-15"), dateDebutS2: new Date("2025-02-01"), dateFinS2: new Date("2025-06-30") },
];

// ========== NOTES DE TEST ==========
const notesData = [
  { valeur: 15.5, commentaire: "Bon travail" },
  { valeur: 12.0, commentaire: "Correct" },
  { valeur: 18.0, commentaire: "Excellent" },
  { valeur: 8.5, commentaire: "Peut mieux faire" },
  { valeur: 14.0, commentaire: "Satisfaisant" },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // ========== 1. SUPPRESSION ==========
    console.log("🗑️ Suppression des données existantes...");
    await Filiere.deleteMany({});
    await Niveau.deleteMany({});
    await Groupe.deleteMany({});
    await UE.deleteMany({});
    await ECUE.deleteMany({});
    await AnneeUniversitaire.deleteMany({});
    await Inscription.deleteMany({});
    await Evaluation.deleteMany({});
    await Note.deleteMany({});
    await Resultat.deleteMany({});
    console.log("✅ Toutes les collections vidées\n");

    // ========== 2. FILIÈRES ==========
    console.log("📚 Import des filières...");
    const filiereMap = new Map();
    for (const f of filieresData) {
      const filiere = await Filiere.create(f);
      filiereMap.set(f.code, filiere);
      console.log(`   ✅ ${f.code} - ${f.nom}`);
    }

    // ========== 3. NIVEAUX ==========
    console.log("\n📊 Import des niveaux...");
    const niveauMap = new Map();
    const filiereInfo = filiereMap.get("INFO");
    for (const n of niveauxData) {
      const niveau = await Niveau.create({ ...n, filiere: filiereInfo._id, seuilValidation: 10 });
      niveauMap.set(n.nom, niveau);
      console.log(`   ✅ ${n.nom} (${n.cycle})`);
    }

    // ========== 4. ANNÉES ==========
    console.log("\n📅 Import des années universitaires...");
    for (const a of anneesData) {
      await AnneeUniversitaire.create(a);
      console.log(`   ✅ ${a.annee}`);
    }

    // ========== 5. UE ==========
    console.log("\n📖 Import des UE...");
    const ueMap = new Map();
    const niveauCP1 = niveauMap.get("CP1");
    for (const u of uesData) {
      const ue = await UE.create({ ...u, niveau: niveauCP1._id });
      ueMap.set(u.codeUE, ue);
      console.log(`   ✅ ${u.codeUE} - ${u.nom}`);
    }

    // ========== 6. ECUE ==========
    console.log("\n📘 Import des ECUE...");
    const ecueUEMapping = [
      { codes: ["CP1-ANAL1", "CP1-ALGB1"], ueCode: "CP1-MATH1" },
      { codes: ["CP1-ELMAG", "CP1-ELCIN"], ueCode: "CP1-PHYS1" },
      { codes: ["CP1-ALSD1", "CP1-PROC1"], ueCode: "CP1-INFO1" },
    ];
    for (const mapping of ecueUEMapping) {
      const ue = ueMap.get(mapping.ueCode);
      if (ue) {
        for (const code of mapping.codes) {
          const ecueData = ecuesData.find(e => e.codeECUE === code);
          if (ecueData) {
            await ECUE.create({ ...ecueData, ue: ue._id });
            console.log(`   ✅ ${code} -> ${mapping.ueCode}`);
          }
        }
      }
    }

    // ========== 7. GROUPES ==========
    console.log("\n👥 Création des groupes...");
    const groupes = [];
    const groupesData = [
      { niveau: "CP1", nom: "Groupe 1" },
      { niveau: "CP1", nom: "Groupe 2" },
    ];
    for (const g of groupesData) {
      const niveau = niveauMap.get(g.niveau);
      const groupe = await Groupe.create({
        nom: g.nom,
        niveau: niveau._id,
        anneeUniversitaire: "2024-2025",
        capaciteMax: 40,
        effectifActuel: 0,
      });
      groupes.push(groupe);
      console.log(`   ✅ ${g.niveau} - ${g.nom}`);
    }
// ========== 8. RÉCUPÉRATION DES UTILISATEURS EXISTANTS ==========
console.log("👤 Récupération des utilisateurs...");
const etudiants = [];
const enseignants = [];
let adminId = null;

const allUsers = await User.find({});
for (const user of allUsers) {
  if (user.role === "etudiant") etudiants.push(user);
  if (user.role === "enseignant") enseignants.push(user);
  if (user.role === "admin") adminId = user._id;
  console.log(`   ✅ Trouvé: ${user.email} (${user.role})`);
}

if (etudiants.length === 0) {
  console.log("   ⚠️ Aucun étudiant trouvé !");
}
console.log("");
    // ========== 9. INSCRIPTIONS ==========
    console.log("\n📝 Création des inscriptions...");
    const inscriptions = [];
    for (let i = 0; i < etudiants.length; i++) {
      const groupe = groupes[i % groupes.length];
      const inscription = await Inscription.create({
        etudiant: etudiants[i]._id,
        groupe: groupe._id,
        anneeUniversitaire: "2024-2025",
        statut: "active",
      });
      inscriptions.push(inscription);
      console.log(`   ✅ ${etudiants[i].prenom} ${etudiants[i].nom} -> ${groupe.nom}`);
      
      // Mettre à jour l'effectif du groupe
      groupe.effectifActuel += 1;
      await groupe.save();
    }

    // ========== 10. ÉVALUATIONS ==========
    console.log("\n📋 Création des évaluations...");
    const ecues = await ECUE.find();
    const evaluations = [];
    for (const ecue of ecues) {
      for (const groupe of groupes) {
        // DS1
        const ds1 = await Evaluation.create({
          ecue: ecue._id,
          groupe: groupe._id,
          type: "DS1",
          titre: `Devoir surveillé 1 - ${ecue.nom}`,
          date: new Date("2024-11-15"),
          coefficient: 1,
          actif: true,
        });
        evaluations.push(ds1);
        
        // Examen
        const examen = await Evaluation.create({
          ecue: ecue._id,
          groupe: groupe._id,
          type: "EXAMEN",
          titre: `Examen final - ${ecue.nom}`,
          date: new Date("2025-01-20"),
          coefficient: 2,
          actif: true,
        });
        evaluations.push(examen);
      }
      console.log(`   ✅ Évaluations créées pour ${ecue.codeECUE}`);
    }

    // ========== 11. NOTES ==========
console.log("\n✏️ Création des notes...");
for (const inscription of inscriptions) {
  for (const evaluation of evaluations) {
    const noteAleatoire = notesData[Math.floor(Math.random() * notesData.length)];
    await Note.create({
      etudiant: inscription.etudiant,
      evaluation: evaluation._id,
      valeur: noteAleatoire.valeur,
      commentaire: noteAleatoire.commentaire,
      publiePar: adminId,  // Utiliser l'ID admin récupéré
      datePublication: new Date(),
    });
  }
  console.log(`   ✅ Notes créées pour étudiant ${inscription.etudiant}`);
}
    // ========== 12. RÉSULTATS ==========
    console.log("\n📊 Calcul des résultats...");
    const { sauvegarderTousLesResultats } = require("./src/services/calcul.service");
    for (const inscription of inscriptions) {
      await sauvegarderTousLesResultats(inscription.etudiant, inscription._id);
      console.log(`   ✅ Résultats calculés pour inscription ${inscription._id}`);
    }

    // ========== 13. RÉCAPITULATIF ==========
    console.log("\n" + "=".repeat(50));
    console.log("📊 RÉCAPITULATIF DE L'IMPORT");
    console.log("=".repeat(50));
    console.log(`   ✅ Filières: ${filieresData.length}`);
    console.log(`   ✅ Niveaux: ${niveauxData.length}`);
    console.log(`   ✅ UE: ${uesData.length}`);
    console.log(`   ✅ ECUE: ${ecuesData.length}`);
    console.log(`   ✅ Groupes: ${groupes.length}`);
    console.log(`   ✅ Utilisateurs: ${usersData.length}`);
    console.log(`   ✅ Inscriptions: ${inscriptions.length}`);
    console.log(`   ✅ Évaluations: ${evaluations.length}`);
    console.log(`   ✅ Années universitaires: ${anneesData.length}`);
    console.log("=".repeat(50));

    // ========== 14. COMPTES ==========
    console.log("\n🔐 COMPTES DE TEST");
    console.log("=".repeat(50));
    console.log("📧 admin@issatso.rnu.tn        | 🔑 admin123        | 👑 Admin");
    console.log("📧 scolarite@issatso.rnu.tn    | 🔑 scolarite123    | 📋 Scolarité");
    console.log("📧 manel.zoghlami@issatso.rnu.tn | 🔑 etudiant123    | 🧑‍🎓 Étudiant");
    console.log("📧 ahmed.bouzid@issatso.rnu.tn   | 🔑 etudiant123    | 🧑‍🎓 Étudiant");
    console.log("📧 hela.bensalem@issatso.rnu.tn  | 🔑 etudiant123    | 🧑‍🎓 Étudiant");
    console.log("📧 mohamed.gharbi@issatso.rnu.tn | 🔑 enseignant123  | 👨‍🏫 Enseignant");
    console.log("=".repeat(50));

    await mongoose.disconnect();
    console.log("\n✅ Import terminé avec succès !");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    process.exit(1);
  }
}

seed();