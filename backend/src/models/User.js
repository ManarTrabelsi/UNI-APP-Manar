const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom est requis"],
      trim: true,
      index: true,
    },
    prenom: {
      type: String,
      required: [true, "Le prénom est requis"],
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Format email invalide"],
    },
    motDePasse: {
      type: String,
      required: [true, "Le mot de passe est requis"],
      minlength: [6, "Minimum 6 caractères"],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ["etudiant", "enseignant", "chef_departement", "scolarite", "admin"],
        message: "Rôle invalide",
      },
      default: "etudiant",
      index: true,
    },
    actif: {
      type: Boolean,
      default: true,
      index: true,
    },
    telephone: {
      type: String,
      default: null,
      match: [/^[0-9]{8}$/, "Téléphone doit contenir 8 chiffres"],
    },
    adresse: {
      type: String,
      default: "",
    },
    dateNaissance: {
      type: Date,
      default: null,
    },
    cin: {
      type: String,
      unique: true,
      sparse: true,
      default: null,
    },
    derniereConnexion: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ✅ CORRECTION : fonction normale au lieu de fonction fléchée
userSchema.pre("save", async function(next) {
  if (!this.isModified("motDePasse")) return next();
  try {
    this.motDePasse = await bcrypt.hash(this.motDePasse, 12);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password
userSchema.methods.verifierMotDePasse = async function (motDePasseSaisi) {
  return bcrypt.compare(motDePasseSaisi, this.motDePasse);
};

// Remove password from JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.motDePasse;
  return obj;
};

// Virtual: nom complet
userSchema.virtual("nomComplet").get(function () {
  return `${this.prenom} ${this.nom}`;
});

module.exports = mongoose.model("User", userSchema);