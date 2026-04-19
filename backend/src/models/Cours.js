const mongoose = require("mongoose");

const coursSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre est requis"],
      trim: true,
      maxlength: [200, "Maximum 200 caractères"],
      index: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: [1000, "Maximum 1000 caractères"],
    },
    ecue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ECUE",
      required: [true, "L'ECUE est requis"],
      index: true,
    },
    enseignant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'enseignant est requis"],
      index: true,
    },
    fichierSupport: {
      type: String,
      default: null,
    },
    visible: {
      type: Boolean,
      default: true,
      index: true,
    },
    typeFichier: {
      type: String,
      enum: ["pdf", "video", "presentation", "autre"],
      default: "pdf",
    },
    nombreVues: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index composé
coursSchema.index({ ecue: 1, enseignant: 1 });

module.exports = mongoose.model("Cours", coursSchema);