const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'étudiant est requis"],
      index: true,
    },
    evaluation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Evaluation",
      required: [true, "L'évaluation est requise"],
      index: true,
    },
    valeur: {
      type: Number,
      required: [true, "La note est requise"],
      min: [0, "Note minimale 0"],
      max: [20, "Note maximale 20"],
    },
    publiePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    datePublication: {
      type: Date,
      default: Date.now,
    },
    commentaire: {
      type: String,
      default: "",
      maxlength: [200, "Maximum 200 caractères"],
    },
  },
  {
    timestamps: true,
  }
);

// Index composé unique (un étudiant ne peut avoir qu'une note par évaluation)
noteSchema.index({ etudiant: 1, evaluation: 1 }, { unique: true });

module.exports = mongoose.model("Note", noteSchema);