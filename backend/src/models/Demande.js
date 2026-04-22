const mongoose = require("mongoose");

const demandeSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'étudiant est requis"],
      index: true,
    },
    type: {
      type: String,
      enum: ["attestation_inscription", "releve_notes", "reclamation", "autre"],
      required: [true, "Le type est requis"],
      index: true,
    },
    description: {
      type: String,
      required: [true, "La description est requise"],
      trim: true,
      minlength: [10, "Minimum 10 caractères"],
      maxlength: [1000, "Maximum 1000 caractères"],
    },
    statut: {
      type: String,
      enum: ["en_attente", "en_cours", "traitee", "refusee"],
      default: "en_attente",
      index: true,
    },
    fichierJoint: {
      type: String,
      default: null,
    },
    commentaireAgent: {
      type: String,
      default: "",
      maxlength: [500, "Maximum 500 caractères"],
    },
    traitePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    dateTraitement: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index composé
demandeSchema.index({ etudiant: 1, createdAt: -1 });

module.exports = mongoose.model("Demande", demandeSchema);