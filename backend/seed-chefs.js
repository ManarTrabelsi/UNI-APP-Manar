// backend/seed-chefs-v2.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const chefsData = [
  { nom: "Rouis", prenom: "Moeiz", email: "moeiz.rouis@issatso.rnu.tn", password: "chef123", role: "chef_departement" },
  { nom: "Mazgar", prenom: "Akram", email: "akram.mazgar@issatso.rnu.tn", password: "chef123", role: "chef_departement" },
  { nom: "Trabelsi", prenom: "Ramzi", email: "ramzi.trabelsi@issatso.rnu.tn", password: "chef123", role: "chef_departement" },
  { nom: "Feki", prenom: "Nabih", email: "nabih.feki@issatso.rnu.tn", password: "chef123", role: "chef_departement" },
  { nom: "Zouaghi", prenom: "Abderrazak", email: "abderrazak.zouaghi@issatso.rnu.tn", password: "chef123", role: "chef_departement" },
];

async function seedChefs() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté\n");

    const db = mongoose.connection.db;
    const usersCollection = db.collection("users");

    for (const chef of chefsData) {
      const existing = await usersCollection.findOne({ email: chef.email });
      if (!existing) {
        const hashedPassword = await bcrypt.hash(chef.password, 12);
        await usersCollection.insertOne({
          nom: chef.nom,
          prenom: chef.prenom,
          email: chef.email,
          motDePasse: hashedPassword,
          role: chef.role,
          actif: true,
          telephone: null,
          adresse: "",
          dateNaissance: null,
          cin: null,
          derniereConnexion: null,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`✅ Créé: ${chef.email} (${chef.role})`);
      } else {
        console.log(`⏩ Déjà existant: ${chef.email}`);
      }
    }

    // Récupérer les filières et assigner les directeurs
    const filieresCollection = db.collection("filieres");
    const filieres = await filieresCollection.find({}).toArray();
    const chefs = await usersCollection.find({ role: "chef_departement" }).toArray();
    
    console.log("\n📚 Assignation des directeurs aux filières:");
    for (let i = 0; i < filieres.length; i++) {
      const filiere = filieres[i];
      const chef = chefs[i % chefs.length];
      
      await filieresCollection.updateOne(
        { _id: filiere._id },
        { $set: { directeur: chef._id } }
      );
      console.log(`   ✅ ${filiere.code} -> Directeur: ${chef.prenom} ${chef.nom}`);
    }

    await mongoose.disconnect();
    console.log("\n✅ Chefs créés et directeurs assignés !");
  } catch (error) {
    console.error("❌ Erreur:", error.message);
  }
}

seedChefs();