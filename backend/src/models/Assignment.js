const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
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
      required: true,
    },
    dateLimite: {
      type: Date,
      required: true,
      index: true,
    },
    coefficient: {
      type: Number,
      default: 1,
      min: 0.5,
      max: 5,
    },
    fichierConsigne: {
      type: String,
      default: null,
    },
    type: {
      type: String,
      enum: ["devoir", "quiz", "projet", "td", "examen_blanc"],
      default: "devoir",
    },
    estObligatoire: {
      type: Boolean,
      default: true,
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

// Index pour récupérer les devoirs à venir
assignmentSchema.index({ dateLimite: 1, actif: 1 });
assignmentSchema.index({ ecue: 1, dateLimite: -1 });

module.exports = mongoose.model("Assignment", assignmentSchema);