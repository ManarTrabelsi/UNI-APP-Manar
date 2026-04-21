const mongoose = require("mongoose");

const seanceSchema = new mongoose.Schema({
  jourSemaine: {
    type: String,
    enum: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
    required: true,
    index: true,
  },
  heureDebut: {
    type: String,
    required: true,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Format HH:MM requis"],
  },
  heureFin: {
    type: String,
    required: true,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Format HH:MM requis"],
  },
  ecue: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ECUE",
    required: true,
    index: true,
  },
  enseignant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  typeSeance: {
    type: String,
    enum: ["CM", "TD", "TP", "Examen", "Soutenance"],
    default: "CM",
  },
  salle: {
    type: String,
    default: "",
    trim: true,
  },
  semaine: {
    type: Number,
    min: 1,
    max: 53,
    default: null,
    comment: "null = toutes les semaines (séance récurrente)",
  },
});

const emploiDuTempsSchema = new mongoose.Schema(
  {
    groupe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Groupe",
      required: [true, "Le groupe est requis"],
      index: true,
    },
    semestre: {
      type: String,
      enum: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
      required: [true, "Le semestre est requis"],
      index: true,
    },
    anneeUniversitaire: {
      type: String,
      required: [true, "L'année universitaire est requise"],
      match: [/^\d{4}-\d{4}$/, "Format: YYYY-YYYY"],
      index: true,
    },
    seances: [seanceSchema],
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

// Index composé unique
emploiDuTempsSchema.index(
  { groupe: 1, semestre: 1, anneeUniversitaire: 1 },
  { unique: true }
);

module.exports = mongoose.model("EmploiDuTemps", emploiDuTempsSchema);