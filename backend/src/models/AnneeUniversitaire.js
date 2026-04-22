const mongoose = require("mongoose");

const anneeUniversitaireSchema = new mongoose.Schema(
  {
    annee: {
      type: String,
      required: [true, "L'année est requise"],
      unique: true,
      match: [/^\d{4}-\d{4}$/, "Format: YYYY-YYYY"],
      index: true,
    },
    actif: {
      type: Boolean,
      default: false,
      index: true,
    },
    dateDebut: {
      type: Date,
      required: true,
    },
    dateFin: {
      type: Date,
      required: true,
    },
    dateDebutS1: {
      type: Date,
      required: true,
    },
    dateFinS1: {
      type: Date,
      required: true,
    },
    dateDebutS2: {
      type: Date,
      required: true,
    },
    dateFinS2: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AnneeUniversitaire", anneeUniversitaireSchema);