require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema({
  nom:        String,
  prenom:     String,
  email:      { type: String, unique: true, lowercase: true },
  motDePasse: String,
  role:       { type: String, default: "etudiant" },
  actif:      { type: Boolean, default: true },
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

const comptes = [
  {
    nom: "Admin", prenom: "Super",
    email: "admin@univ.com", password: "123456", role: "admin",
  },
  {
    nom: "Zoghlami", prenom: "Manel",
    email: "manel@univ.com", password: "123456", role: "etudiant",
  },
  {
    nom: "Ben Ali", prenom: "Agent",
    email: "agent@univ.com", password: "123456", role: "agent_scolarite",
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connecte\n");

  for (const c of comptes) {
    const exist = await User.findOne({ email: c.email });
    if (exist) {
      console.log("deja cree  ->  " + c.email + "  (role: " + exist.role + ")");
    } else {
      const hash = await bcrypt.hash(c.password, 12);
      await User.create({
        nom: c.nom, prenom: c.prenom,
        email: c.email, motDePasse: hash,
        role: c.role, actif: true,
      });
      console.log("cree       ->  " + c.email + "  (role: " + c.role + ")");
    }
  }

  console.log("\n--- Comptes disponibles ---");
  console.log("admin@univ.com  / 123456  ->  Dashboard admin");
  console.log("manel@univ.com  / 123456  ->  Mes demandes (etudiant)");
  console.log("agent@univ.com  / 123456  ->  Liste demandes (agent)");
  await mongoose.disconnect();
  console.log("\nTermine.");
}

seed().catch(err => {
  console.error("Erreur :", err.message);
  process.exit(1);
});