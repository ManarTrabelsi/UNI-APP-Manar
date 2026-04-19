const mongoose = require("mongoose");

const resultatSchema = new mongoose.Schema(
  {
    inscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inscription",
      required: true,
      index: true,
    },
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    ecue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ECUE",
      default: null,
      index: true,
    },
    ue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UE",
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: ["ECUE", "UE", "SEMESTRE", "ANNEE"],
      required: true,
      index: true,
    },
    semestre: {
      type: String,
      enum: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
      required: true,
      index: true,
    },
    anneeUniversitaire: {
      type: String,
      required: true,
      index: true,
    },
    moyenne: {
      type: Number,
      required: true,
      min: 0,
      max: 20,
    },
    valide: {
      type: Boolean,
      default: false,
      index: true,
    },
    mention: {
      type: String,
      enum: ["", "Passable", "Assez Bien", "Bien", "Très Bien", "Excellent"],
      default: "",
    },
    rang: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index composés
resultatSchema.index({ inscription: 1, type: 1, semestre: 1 });
resultatSchema.index({ ue: 1, type: 1 });
resultatSchema.index({ ecue: 1, type: 1 });

module.exports = mongoose.model("Resultat", resultatSchema);