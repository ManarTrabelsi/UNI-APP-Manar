const mongoose = require("mongoose");

const inscriptionSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'étudiant est requis"],
      index: true,
    },
    groupe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Groupe",
      required: [true, "Le groupe est requis"],
      index: true,
    },
    anneeUniversitaire: {
      type: String,
      required: [true, "L'année universitaire est requise"],
      match: [/^\d{4}-\d{4}$/, "Format: YYYY-YYYY"],
      index: true,
    },
    dateInscription: {
      type: Date,
      default: Date.now,
    },
    statut: {
      type: String,
      enum: ["active", "suspendue", "terminee", "reinscrite"],
      default: "active",
      index: true,
    },
    moyenneAnnuelle: {
      type: Number,
      default: null,
      min: 0,
      max: 20,
    },
    valide: {
      type: Boolean,
      default: false,
      index: true,
    },
    redoublement: {
      type: Boolean,
      default: false,
    },
    rang: {
      type: Number,
      default: null,
    },
    mention: {
      type: String,
      enum: ["", "Passable", "Assez Bien", "Bien", "Très Bien", "Excellent"],
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index composé unique
inscriptionSchema.index({ etudiant: 1, anneeUniversitaire: 1 }, { unique: true });

// Virtual: résultats
inscriptionSchema.virtual("resultats", {
  ref: "Resultat",
  localField: "_id",
  foreignField: "inscription",
});

module.exports = mongoose.model("Inscription", inscriptionSchema);