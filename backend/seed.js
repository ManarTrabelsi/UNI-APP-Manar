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

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connecte");

  const email = "admin@univ.com";
  const exist = await User.findOne({ email });

  if (exist) {
    console.log("✅ Admin existe deja :", exist.email, "| role:", exist.role, "| actif:", exist.actif);
  } else {
    const hash = await bcrypt.hash("123456", 12);
    await User.create({
      nom:        "Admin",
      prenom:     "Super",
      email,
      motDePasse: hash,
      role:       "admin",
      actif:      true,
    });
    console.log("✅ Admin cree avec succes !");
    console.log("   Email       : admin@univ.com");
    console.log("   Mot de passe : 123456");
    console.log("   Role        : admin");
  }

  await mongoose.disconnect();
  console.log("Termine.");
}

seed().catch(err => {
  console.error("Erreur :", err.message);
  process.exit(1);
});