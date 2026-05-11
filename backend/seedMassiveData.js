(async () => {
  const mongoose = require("mongoose")
  const bcrypt = require("bcryptjs") // ✅ sécurisé Windows
  require("dotenv").config()

  const { faker } = await import("@faker-js/faker")

  await mongoose.connect(process.env.MONGO_URI)
  console.log("✅ Connecté à MongoDB")

  // ================== MODELS ==================
  const User = mongoose.model("User", new mongoose.Schema({}, { strict: false }))
  const Module = mongoose.model("Module", new mongoose.Schema({}, { strict: false }))
  const Inscription = mongoose.model("Inscription", new mongoose.Schema({}, { strict: false }))
  const Note = mongoose.model("Note", new mongoose.Schema({}, { strict: false }))
  const Devoir = mongoose.model("Devoir", new mongoose.Schema({}, { strict: false }))
  const Cours = mongoose.model("Cours", new mongoose.Schema({}, { strict: false }))
  const Certificate = mongoose.model("Certificate", new mongoose.Schema({}, { strict: false }))
  const Demande = mongoose.model("Demande", new mongoose.Schema({}, { strict: false }))

  // ================== CONFIG ==================
  const NB_ETUDIANTS = 2000
  const NB_ENSEIGNANTS = 80
  const NB_MODULES = 30

  const filieres = ["Informatique", "Gestion", "Mathématiques"]
  const niveaux = ["L1", "L2", "L3", "M1", "M2"]

  // ================== USERS FIXES ==================
  const password = await bcrypt.hash("123456", 10)

  const fixedUsers = [
    { email: "admin@test.com", role: "admin", nom: "Admin", prenom: "System", password },
    { email: "agent@test.com", role: "agent", nom: "Agent", prenom: "Scolarite", password },
    { email: "enseignant@test.com", role: "enseignant", nom: "Prof", prenom: "Test", password },
    { email: "etudiant@test.com", role: "etudiant", nom: "Etudiant", prenom: "Test", password, filiere: "Informatique", niveau: "L3" }
  ]

  for (let u of fixedUsers) {
    const exist = await User.findOne({ email: u.email })
    if (!exist) await User.create(u)
  }

  const enseignantFixe = await User.findOne({ email: "enseignant@test.com" })
  const etudiantFixe = await User.findOne({ email: "etudiant@test.com" })

  console.log("✅ Comptes fixes prêts")

  // ================== ENSEIGNANTS ==================
  const enseignants = []
  for (let i = 0; i < NB_ENSEIGNANTS; i++) {
    enseignants.push({
      nom: faker.person.fullName(),
      email: faker.internet.email(),
      role: "enseignant",
      password,
      createdAt: faker.date.past()
    })
  }
  const insertedEns = await User.insertMany(enseignants)

  // ================== ETUDIANTS ==================
  const etudiants = []
  for (let i = 0; i < NB_ETUDIANTS; i++) {
    etudiants.push({
      nom: faker.person.fullName(),
      email: faker.internet.email(),
      role: "etudiant",
      password,
      filiere: faker.helpers.arrayElement(filieres),
      niveau: faker.helpers.arrayElement(niveaux),
      createdAt: faker.date.past()
    })
  }
  const insertedEtu = await User.insertMany(etudiants)

  // ================== MODULES ==================
  const modules = []
  for (let i = 0; i < NB_MODULES; i++) {
    modules.push({
      nom: `Module ${i + 1}`,
      filiere: faker.helpers.arrayElement(filieres),
      niveau: faker.helpers.arrayElement(niveaux),
      enseignantId: faker.helpers.arrayElement(insertedEns)._id,
      createdAt: faker.date.past()
    })
  }

  modules.push({
    nom: "Algorithme",
    filiere: "Informatique",
    niveau: "L3",
    enseignantId: enseignantFixe._id
  })

  const insertedModules = await Module.insertMany(modules)

  // ================== INSCRIPTIONS (FIXED) ==================
  const inscriptions = []
  const uniqueSet = new Set()

  for (let etu of insertedEtu) {
    const mods = faker.helpers.arrayElements(insertedModules, 3)

    for (let mod of mods) {
      const annee = faker.helpers.arrayElement([
        "2022-2023",
        "2023-2024",
        "2024-2025"
      ])

      const key = `${etu._id}-${annee}`

      if (!uniqueSet.has(key)) {
        uniqueSet.add(key)

        inscriptions.push({
          etudiant: etu._id, // ✅ CORRECT
          module: mod._id,   // adapte si ton champ = moduleId
          anneeUniversitaire: annee,
          dateInscription: faker.date.past()
        })
      }
    }
  }

  inscriptions.push({
    etudiant: etudiantFixe._id,
    module: insertedModules[0]._id,
    anneeUniversitaire: "2024-2025"
  })

  await Inscription.insertMany(inscriptions)

  // ================== COURS ==================
  const cours = []
  for (let i = 0; i < 1000; i++) {
    const mod = faker.helpers.arrayElement(insertedModules)

    cours.push({
      titre: faker.lorem.words(4),
      moduleId: mod._id,
      enseignantId: mod.enseignantId,
      contenu: faker.lorem.paragraph(),
      date: faker.date.past()
    })
  }

  await Cours.insertMany(cours)

  // ================== DEVOIRS ==================
  const devoirs = []
  for (let i = 0; i < 1000; i++) {
    const mod = faker.helpers.arrayElement(insertedModules)

    devoirs.push({
      moduleId: mod._id,
      titre: faker.lorem.words(3),
      date_limite: faker.date.future(),
      createdAt: faker.date.past()
    })
  }

  await Devoir.insertMany(devoirs)

  // ================== NOTES ==================
  const notes = []
  for (let i = 0; i < 20000; i++) {
    const etu = faker.helpers.arrayElement(insertedEtu)
    const mod = faker.helpers.arrayElement(insertedModules)

    notes.push({
      etudiantId: etu._id,
      moduleId: mod._id,
      note: faker.number.float({ min: 0, max: 20 }),
      date: faker.date.past()
    })
  }

  await Note.insertMany(notes)

  // ================== CERTIFICATS ==================
  const certificats = []

  for (let i = 0; i < 2000; i++) {
    const etu = faker.helpers.arrayElement(insertedEtu)

    certificats.push({
      etudiant: etu._id,
      type: "attestation_scolarite",
      filiere: etu.filiere,
      niveau: etu.niveau,
      anneeUniversitaire: "2024-2025",
      raison: faker.lorem.sentence(),
      statut: "genere",
      createdAt: faker.date.past()
    })
  }

  await Certificate.insertMany(certificats)

  // ================== DEMANDES ==================
  const demandes = []
  for (let i = 0; i < 1500; i++) {
    const etu = faker.helpers.arrayElement(insertedEtu)

    demandes.push({
      etudiantId: etu._id,
      type: "certificat",
      statut: faker.helpers.arrayElement(["en_attente", "valide", "refuse"]),
      createdAt: faker.date.past()
    })
  }

  await Demande.insertMany(demandes)

  // ================== VERIFICATION ==================
  console.log("📊 Vérification finale:")
  console.log({
    users: await User.countDocuments(),
    modules: await Module.countDocuments(),
    inscriptions: await Inscription.countDocuments(),
    certificats: await Certificate.countDocuments()
  })

  console.log("🎉 SEED TERMINÉ SANS ERREUR")

  process.exit()
})()