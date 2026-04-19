const mongoose = require("mongoose");

const groupeSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom du groupe est requis"],
      trim: true,
      index: true,
    },
    niveau: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Niveau",
      required: [true, "Le niveau est requis"],
      index: true,
    },
    anneeUniversitaire: {
      type: String,
      required: [true, "L'année universitaire est requise"],
      match: [/^\d{4}-\d{4}$/, "Format: YYYY-YYYY"],
      default: () => {
        const year = new Date().getFullYear();
        return `${year}-${year + 1}`;
      },
      index: true,
    },
    capaciteMax: {
      type: Number,
      default: 40,
      min: 1,
      max: 100,
    },
    effectifActuel: {
      type: Number,
      default: 0,
      min: 0,
    },
    actif: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index composé unique
groupeSchema.index({ niveau: 1, nom: 1, anneeUniversitaire: 1 }, { unique: true });

// Virtual: étudiants inscrits
groupeSchema.virtual("etudiants", {
  ref: "Inscription",
  localField: "_id",
  foreignField: "groupe",
});

// Virtual: enseignements
groupeSchema.virtual("enseignements", {
  ref: "Enseignement",
  localField: "_id",
  foreignField: "groupe",
});

// Méthode: vérifier si place disponible
groupeSchema.methods.placeDisponible = function () {
  return this.effectifActuel < this.capaciteMax;
};

module.exports = mongoose.model("Groupe", groupeSchema);