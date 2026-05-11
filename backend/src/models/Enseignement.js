const mongoose = require("mongoose");

const enseignementSchema = new mongoose.Schema(
  {
    enseignant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'enseignant est requis"],
      index: true,
    },
    ecue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ECUE",
      required: [true, "L'ECUE est requis"],
      index: true,
    },
    groupe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Groupe",
      required: false, // Optionnel pour affectation simple
      index: true,
    },
    semestre: {
      type: String,
      enum: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
      required: false, // Optionnel pour affectation simple
      index: true,
    },
    anneeUniversitaire: {
      type: String,
      required: [true, "L'année universitaire est requise"],
      match: [/^\d{4}-\d{4}$/, "Format: YYYY-YYYY"],
      index: true,
    },
    actif: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index composé unique (sans groupe et semestre pour permettre affectation simple)
enseignementSchema.index(
  { enseignant: 1, ecue: 1, anneeUniversitaire: 1 },
  { unique: true }
);

module.exports = mongoose.model("Enseignement", enseignementSchema);