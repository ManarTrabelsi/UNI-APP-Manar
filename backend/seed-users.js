require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Définition simple du schéma User pour éviter les problèmes
const userSchema = new mongoose.Schema({
  nom: String,
  prenom: String,
  email: { type: String, unique: true },
  motDePasse: String,
  role: String,
  actif: { type: Boolean, default: true },
});

const User = mongoose.model("User", userSchema);

const usersData = [
  { nom: "Admin", prenom: "Super", email: "admin@issatso.rnu.tn", password: "admin123", role: "admin" },
  { nom: "Ben Ali", prenom: "Scolarite", email: "scolarite@issatso.rnu.tn", password: "scolarite123", role: "scolarite" },
  { nom: "Zoghlami", prenom: "Manel", email: "manel.zoghlami@issatso.rnu.tn", password: "etudiant123", role: "etudiant" },
  { nom: "Bouzid", prenom: "Ahmed", email: "ahmed.bouzid@issatso.rnu.tn", password: "etudiant123", role: "etudiant" },
  { nom: "Ben Salem", prenom: "Hela", email: "hela.bensalem@issatso.rnu.tn", password: "etudiant123", role: "etudiant" },
  { nom: "Gharbi", prenom: "Mohamed", email: "mohamed.gharbi@issatso.rnu.tn", password: "enseignant123", role: "enseignant" },
  { nom: "Karray", prenom: "Sonia", email: "sonia.karray@issatso.rnu.tn", password: "enseignant123", role: "enseignant" },
  { nom: "Chaabane", prenom: "Hichem", email: "hichem.chaabane@issatso.rnu.tn", password: "enseignant123", role: "enseignant" },
  { nom: "Mhamdi", prenom: "Rim", email: "rim.mhamdi@issatso.rnu.tn", password: "chef123", role: "chef_departement" },
];

async function seedUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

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
        console.log(`✅ Créé: ${u.email} (${u.role})`);
      } else {
        console.log(`⏩ Déjà existant: ${u.email}`);
      }
    }

    console.log("\n✅ Import des utilisateurs terminé !");
    await mongoose.disconnect();
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    process.exit(1);
  }
}

seedUsers();