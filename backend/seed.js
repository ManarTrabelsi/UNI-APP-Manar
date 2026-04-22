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
  // Cycle Préparatoire
  { nom: "CP1", cycle: "preparatoire", semestreDebut: "S1", semestreFin: "S2", creditTotal: 60 },
  { nom: "CP2", cycle: "preparatoire", semestreDebut: "S3", semestreFin: "S4", creditTotal: 60 },
  // Cycle Ingénieur (Informatique)
  { nom: "ING1", cycle: "ingenieur", semestreDebut: "S5", semestreFin: "S6", creditTotal: 60 },
  { nom: "ING2", cycle: "ingenieur", semestreDebut: "S7", semestreFin: "S8", creditTotal: 60 },
  { nom: "ING3", cycle: "ingenieur", semestreDebut: "S9", semestreFin: "S10", creditTotal: 60 },
  // Licence
  { nom: "L1", cycle: "licence", semestreDebut: "S1", semestreFin: "S2", creditTotal: 60 },
  { nom: "L2", cycle: "licence", semestreDebut: "S3", semestreFin: "S4", creditTotal: 60 },
  { nom: "L3", cycle: "licence", semestreDebut: "S5", semestreFin: "S6", creditTotal: 60 },
  // Master
  { nom: "M1", cycle: "master", semestreDebut: "S7", semestreFin: "S8", creditTotal: 60 },
  { nom: "M2", cycle: "master", semestreDebut: "S9", semestreFin: "S10", creditTotal: 60 },
];

// ========== DONNÉES DES UE (Informatique - Cycle Préparatoire) ==========
const uesData = [
  // CP1 - S1
  { codeUE: "CP1-MATH1", nom: "Mathématiques 1", credits: 4, coefficient: 2, semestre: "S1" },
  { codeUE: "CP1-PHYS1", nom: "Physique 1", credits: 4, coefficient: 2, semestre: "S1" },
  { codeUE: "CP1-INFO1", nom: "Informatique 1", credits: 6, coefficient: 3, semestre: "S1" },
  { codeUE: "CP1-TRANS1", nom: "Transversale 1", credits: 5, coefficient: 2.5, semestre: "S1" },
  // CP1 - S2
  { codeUE: "CP1-MATH2", nom: "Mathématiques 2", credits: 4, coefficient: 2, semestre: "S2" },
  { codeUE: "CP1-PHYS2", nom: "Physique 2", credits: 3, coefficient: 1.5, semestre: "S2" },
  { codeUE: "CP1-INFO2", nom: "Informatique 2", credits: 6, coefficient: 3, semestre: "S2" },
  { codeUE: "CP1-ELEC", nom: "Electronique", credits: 5, coefficient: 2.5, semestre: "S2" },
  { codeUE: "CP1-TRANS2", nom: "Transversale 2", credits: 4, coefficient: 2, semestre: "S2" },
  // CP2 - S3
  { codeUE: "CP2-MATH3", nom: "Mathématiques 3", credits: 4, coefficient: 2, semestre: "S3" },
  { codeUE: "CP2-ARCHI1", nom: "Architecture 1", credits: 5, coefficient: 2.5, semestre: "S3" },
  { codeUE: "CP2-INFO3", nom: "Informatique 3", credits: 6, coefficient: 3, semestre: "S3" },
  { codeUE: "CP2-TRANS3", nom: "Transversale 3", credits: 3, coefficient: 1.5, semestre: "S3" },
  // CP2 - S4
  { codeUE: "CP2-MATH4", nom: "Mathématiques 4", credits: 4, coefficient: 2, semestre: "S4" },
  { codeUE: "CP2-ARCHI2", nom: "Architecture 2", credits: 2, coefficient: 1, semestre: "S4" },
  { codeUE: "CP2-INFO4", nom: "Informatique 4", credits: 6, coefficient: 3, semestre: "S4" },
  { codeUE: "CP2-RESEAUX", nom: "Réseaux", credits: 5, coefficient: 2.5, semestre: "S4" },
  { codeUE: "CP2-TRANS4", nom: "Transversale 4", credits: 3, coefficient: 1.5, semestre: "S4" },
];

// ========== DONNÉES DES ECUE (Informatique - Cycle Préparatoire) ==========
const ecuesData = [
  // CP1 - S1 - Mathématiques 1
  { codeECUE: "CP1-ANAL1", nom: "Analyse 1", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ALGB1", nom: "Algèbre 1", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  // CP1 - S1 - Physique 1
  { codeECUE: "CP1-ELMAG", nom: "Electrostatique - Magnétostatique", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ELCIN", nom: "Electrocinétique", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-OPTIQ", nom: "Optique", coefficient: 1, regime: "RM", formuleCalcul: "(DS+TP+2EX)/4", cmHeures: 0.75, tdHeures: 0.75, tpHeures: 1.5 },
  { codeECUE: "CP1-ATPH1", nom: "Atelier de Physique 1", coefficient: 0.5, regime: "CC", formuleCalcul: "Moy(TP)", cmHeures: 0, tdHeures: 0, tpHeures: 1.5 },
  // CP1 - S1 - Informatique 1
  { codeECUE: "CP1-ALSD1", nom: "Algorithmique et structures de données 1", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 3, tpHeures: 0 },
  { codeECUE: "CP1-PROC1", nom: "Programmation C 1", coefficient: 0.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 0, tpHeures: 0 },
  { codeECUE: "CP1-ATPR1", nom: "Atelier de Programmation 1", coefficient: 1, regime: "CC", formuleCalcul: "Moy(TP)", cmHeures: 0, tdHeures: 0, tpHeures: 3 },
  // CP1 - S1 - Transversale 1
  { codeECUE: "CP1-ANG1", nom: "Anglais 1", coefficient: 0.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 0, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-FRA1", nom: "Français 1", coefficient: 0.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 0, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-C2I1", nom: "C2i 1", coefficient: 1, regime: "RM", formuleCalcul: "(2DS+2TP+6EX)/10", cmHeures: 1.5, tdHeures: 0, tpHeures: 1.5 },
  { codeECUE: "CP1-GEST", nom: "Introduction à la Gestion", coefficient: 0.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 0, tdHeures: 1.5, tpHeures: 0 },

  // CP1 - S2 - Mathématiques 2
  { codeECUE: "CP1-ANAL2", nom: "Analyse 2", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ALGB2", nom: "Algèbre 2", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  // CP1 - S2 - Physique 2
  { codeECUE: "CP1-ELMAG2", nom: "Electromagnétisme", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ATPH2", nom: "Atelier de Physique 2", coefficient: 0.5, regime: "CC", formuleCalcul: "Moy(TP)", cmHeures: 0, tdHeures: 0, tpHeures: 1.5 },
  // CP1 - S2 - Informatique 2
  { codeECUE: "CP1-ALSD2", nom: "Algorithmique et structures de données 2", coefficient: 1.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 3, tpHeures: 0 },
  { codeECUE: "CP1-PROC2", nom: "Programmation C 2", coefficient: 0.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 0, tpHeures: 0 },
  { codeECUE: "CP1-ATPR2", nom: "Atelier de Programmation 2", coefficient: 1, regime: "CC", formuleCalcul: "Moy(TP)", cmHeures: 0, tdHeures: 0, tpHeures: 3 },
  // CP1 - S2 - Electronique
  { codeECUE: "CP1-ELANA", nom: "Electronique Analogique", coefficient: 1, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ELNUM", nom: "Electronique Numérique", coefficient: 1, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 1.5, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-ATELEC", nom: "Atelier d'électronique", coefficient: 0.5, regime: "CC", formuleCalcul: "Moy(TP)", cmHeures: 0, tdHeures: 0, tpHeures: 1.5 },
  // CP1 - S2 - Transversale 2
  { codeECUE: "CP1-ANG2", nom: "Anglais 2", coefficient: 0.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 0, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-FRA2", nom: "Français 2", coefficient: 0.5, regime: "RM", formuleCalcul: "(3DS+7EX)/10", cmHeures: 0, tdHeures: 1.5, tpHeures: 0 },
  { codeECUE: "CP1-C2I2", nom: "C2i 2", coefficient: 1, regime: "RM", formuleCalcul: "(2DS+2TP+6EX)/10", cmHeures: 1.5, tdHeures: 0, tpHeures: 1.5 },
];

// ========== DONNÉES DES UTILISATEURS ==========
const usersData = [
  {
    nom: "Admin", prenom: "Super",
    email: "admin@issatso.rnu.tn", password: "admin123", role: "admin",
  },
  {
    nom: "Ben Ali", prenom: "Scolarite",
    email: "scolarite@issatso.rnu.tn", password: "scolarite123", role: "scolarite",
  },
  {
    nom: "Zoghlami", prenom: "Manel",
    email: "manel.zoghlami@issatso.rnu.tn", password: "etudiant123", role: "etudiant",
  },
  {
    nom: "Bouzid", prenom: "Ahmed",
    email: "ahmed.bouzid@issatso.rnu.tn", password: "etudiant123", role: "etudiant",
  },
  {
    nom: "Ben Salem", prenom: "Hela",
    email: "hela.bensalem@issatso.rnu.tn", password: "etudiant123", role: "etudiant",
  },
  {
    nom: "Gharbi", prenom: "Mohamed",
    email: "mohamed.gharbi@issatso.rnu.tn", password: "enseignant123", role: "enseignant",
  },
  {
    nom: "Karray", prenom: "Sonia",
    email: "sonia.karray@issatso.rnu.tn", password: "enseignant123", role: "enseignant",
  },
  {
    nom: "Chaabane", prenom: "Hichem",
    email: "hichem.chaabane@issatso.rnu.tn", password: "enseignant123", role: "enseignant",
  },
  {
    nom: "Mhamdi", prenom: "Rim",
    email: "rim.mhamdi@issatso.rnu.tn", password: "chef123", role: "chef_departement",
  },
];

// ========== ANNÉES UNIVERSITAIRES ==========
const anneesData = [
  {
    annee: "2023-2024",
    actif: false,
    dateDebut: new Date("2023-09-15"),
    dateFin: new Date("2024-06-30"),
    dateDebutS1: new Date("2023-09-15"),
    dateFinS1: new Date("2024-01-15"),
    dateDebutS2: new Date("2024-02-01"),
    dateFinS2: new Date("2024-06-30"),
  },
  {
    annee: "2024-2025",
    actif: true,
    dateDebut: new Date("2024-09-15"),
    dateFin: new Date("2025-06-30"),
    dateDebutS1: new Date("2024-09-15"),
    dateFinS1: new Date("2025-01-15"),
    dateDebutS2: new Date("2025-02-01"),
    dateFinS2: new Date("2025-06-30"),
  },
];

// ========== FONCTION PRINCIPALE ==========
async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    // ========== 1. SUPPRESSION DES DONNÉES EXISTANTES ==========
    console.log("🗑️  Suppression des données existantes...");
    await User.deleteMany({});
    await Filiere.deleteMany({});
    await Niveau.deleteMany({});
    await Groupe.deleteMany({});
    await UE.deleteMany({});
    await ECUE.deleteMany({});
    await AnneeUniversitaire.deleteMany({});
    console.log("✅ Toutes les collections ont été vidées\n");

    // ========== 2. IMPORT DES FILIÈRES ==========
    console.log("📚 Import des filières...");
    const filiereMap = new Map();
    for (const f of filieresData) {
      const filiere = await Filiere.create(f);
      filiereMap.set(f.code, filiere);
      console.log(`   ✅ Créée: ${f.code} - ${f.nom}`);
    }
    console.log("");

    // ========== 3. IMPORT DES NIVEAUX ==========
    console.log("📊 Import des niveaux...");
    const niveauMap = new Map();
    const filiereInfo = filiereMap.get("INFO");
    
    for (const n of niveauxData) {
      const niveau = await Niveau.create({
        ...n,
        filiere: filiereInfo._id,
        seuilValidation: 10,
      });
      niveauMap.set(n.nom, niveau);
      console.log(`   ✅ Créé: ${n.nom} (${n.cycle})`);
    }
    console.log("");

    // ========== 4. IMPORT DES ANNÉES UNIVERSITAIRES ==========
    console.log("📅 Import des années universitaires...");
    for (const a of anneesData) {
      await AnneeUniversitaire.create(a);
      console.log(`   ✅ Créée: ${a.annee} ${a.actif ? "(active)" : ""}`);
    }
    console.log("");

    // ========== 5. IMPORT DES UE ==========
    console.log("📖 Import des UE...");
    const ueMap = new Map();
    const niveauCP1 = niveauMap.get("CP1");
    const niveauCP2 = niveauMap.get("CP2");

    for (const u of uesData) {
      let niveau = null;
      if (u.semestre === "S1" || u.semestre === "S2") niveau = niveauCP1;
      else if (u.semestre === "S3" || u.semestre === "S4") niveau = niveauCP2;
      else niveau = niveauCP1;

      const ue = await UE.create({
        ...u,
        niveau: niveau._id,
      });
      ueMap.set(u.codeUE, ue);
      console.log(`   ✅ Créée: ${u.codeUE} - ${u.nom} (${u.semestre})`);
    }
    console.log("");

    // ========== 6. IMPORT DES ECUE ==========
    console.log("📘 Import des ECUE...");
    
    // Association ECUE -> UE
    const ecueUEMapping = [
      // Mathématiques 1 (CP1-S1)
      { codes: ["CP1-ANAL1", "CP1-ALGB1"], ueCode: "CP1-MATH1" },
      // Physique 1 (CP1-S1)
      { codes: ["CP1-ELMAG", "CP1-ELCIN", "CP1-OPTIQ", "CP1-ATPH1"], ueCode: "CP1-PHYS1" },
      // Informatique 1 (CP1-S1)
      { codes: ["CP1-ALSD1", "CP1-PROC1", "CP1-ATPR1"], ueCode: "CP1-INFO1" },
      // Transversale 1 (CP1-S1)
      { codes: ["CP1-ANG1", "CP1-FRA1", "CP1-C2I1", "CP1-GEST"], ueCode: "CP1-TRANS1" },
      // Mathématiques 2 (CP1-S2)
      { codes: ["CP1-ANAL2", "CP1-ALGB2"], ueCode: "CP1-MATH2" },
      // Physique 2 (CP1-S2)
      { codes: ["CP1-ELMAG2", "CP1-ATPH2"], ueCode: "CP1-PHYS2" },
      // Informatique 2 (CP1-S2)
      { codes: ["CP1-ALSD2", "CP1-PROC2", "CP1-ATPR2"], ueCode: "CP1-INFO2" },
      // Electronique (CP1-S2)
      { codes: ["CP1-ELANA", "CP1-ELNUM", "CP1-ATELEC"], ueCode: "CP1-ELEC" },
      // Transversale 2 (CP1-S2)
      { codes: ["CP1-ANG2", "CP1-FRA2", "CP1-C2I2"], ueCode: "CP1-TRANS2" },
    ];

    for (const mapping of ecueUEMapping) {
      const ue = ueMap.get(mapping.ueCode);
      if (ue) {
        for (const code of mapping.codes) {
          const ecueData = ecuesData.find(e => e.codeECUE === code);
          if (ecueData) {
            await ECUE.create({
              ...ecueData,
              ue: ue._id,
            });
            console.log(`   ✅ Créé: ${code} -> ${mapping.ueCode}`);
          }
        }
      }
    }
    console.log("");

    // ========== 7. CRÉATION DES GROUPES ==========
    console.log("👥 Création des groupes...");
    const anneeActive = "2024-2025";
    
    const niveauxGroupes = [
      { niveau: "CP1", groupes: ["Groupe 1", "Groupe 2", "Groupe 3"] },
      { niveau: "CP2", groupes: ["Groupe 1", "Groupe 2"] },
      { niveau: "ING1", groupes: ["Groupe 1", "Groupe 2"] },
      { niveau: "L1", groupes: ["Groupe A", "Groupe B"] },
    ];

    for (const ng of niveauxGroupes) {
      const niveau = niveauMap.get(ng.niveau);
      if (niveau) {
        for (const nomGroupe of ng.groupes) {
          await Groupe.create({
            nom: nomGroupe,
            niveau: niveau._id,
            anneeUniversitaire: anneeActive,
            capaciteMax: 40,
            effectifActuel: 0,
          });
          console.log(`   ✅ Créé: ${ng.niveau} - ${nomGroupe}`);
        }
      }
    }
    console.log("");

   /* // ========== 8. IMPORT DES UTILISATEURS ==========
    console.log("👤 Import des utilisateurs...");
    for (const u of usersData) {
      const existant = await User.findOne({ email: u.email });
      if (!existant) {
        const hashedPassword = await bcrypt.hash(u.password, 12);
        await User.create({
          nom: u.nom,
          prenom: u.prenom,
          email: u.email,
          motDePasse: hashedPassword,
          role: u.role,
          actif: true,
        });
        console.log(`   ✅ Créé: ${u.email} (${u.role})`);
      }
    }
    console.log("");
*/
    // ========== 9. RÉCAPITULATIF ==========
    console.log("=".repeat(50));
    console.log("📊 RÉCAPITULATIF DE L'IMPORT");
    console.log("=".repeat(50));
    console.log(`   ✅ Filières: ${filieresData.length}`);
    console.log(`   ✅ Niveaux: ${niveauxData.length}`);
    console.log(`   ✅ UE: ${uesData.length}`);
    console.log(`   ✅ ECUE: ${ecuesData.length}`);
    console.log(`   ✅ Utilisateurs: ${usersData.length}`);
    console.log(`   ✅ Groupes: 9`);
    console.log(`   ✅ Années universitaires: ${anneesData.length}`);
    console.log("=".repeat(50));

    // ========== 10. COMPTES DE TEST ==========
    console.log("\n🔐 COMPTES DE TEST");
    console.log("=".repeat(50));
    console.log("📧 admin@issatso.rnu.tn     | 🔑 admin123     | 👑 Admin");
    console.log("📧 scolarite@issatso.rnu.tn | 🔑 scolarite123 | 📋 Scolarité");
    console.log("📧 manel.zoghlami@issatso.rnu.tn | 🔑 etudiant123 | 🧑‍🎓 Étudiant");
    console.log("📧 ahmed.bouzid@issatso.rnu.tn   | 🔑 etudiant123 | 🧑‍🎓 Étudiant");
    console.log("📧 hela.bensalem@issatso.rnu.tn  | 🔑 etudiant123 | 🧑‍🎓 Étudiant");
    console.log("📧 mohamed.gharbi@issatso.rnu.tn | 🔑 enseignant123 | 👨‍🏫 Enseignant");
    console.log("📧 sonia.karray@issatso.rnu.tn   | 🔑 enseignant123 | 👩‍🏫 Enseignant");
    console.log("📧 hichem.chaabane@issatso.rnu.tn| 🔑 enseignant123 | 👨‍🏫 Enseignant");
    console.log("📧 rim.mhamdi@issatso.rnu.tn     | 🔑 chef123       | 🧑‍💼 Chef Département");
    console.log("=".repeat(50));

    await mongoose.disconnect();
    console.log("\n✅ Import terminé avec succès !");
  } catch (error) {
    console.error("❌ Erreur lors de l'import :", error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Exécution du seed
seed();