const mongoose = require("mongoose");

const evaluationSchema = new mongoose.Schema(
  {
    ecue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ECUE",
      required: [true, "L'ECUE est requis"],
      index: true,
    },
    groupe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Groupe",
      required: [true, "Le groupe est requis"],
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ["DS1", "DS2", "DS3", "TP", "EXAMEN", "PROJET", "SOUTENANCE"],
        message: "Type d'évaluation invalide",
      },
      required: [true, "Le type d'évaluation est requis"],
    },
    titre: {
      type: String,
      required: [true, "Le titre est requis"],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "La date est requise"],
      index: true,
    },
    coefficient: {
      type: Number,
      default: 1,
      min: 0,
      max: 10,
    },
    bareme: {
      type: Number,
      default: 20,
      min: 0,
      max: 20,
    },
    actif: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index composé
evaluationSchema.index({ ecue: 1, groupe: 1, type: 1 });

module.exports = mongoose.model("Evaluation", evaluationSchema);