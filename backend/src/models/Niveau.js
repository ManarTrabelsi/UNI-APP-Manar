const mongoose = require("mongoose");

const niveauSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      enum: {
        values: ["CP1", "CP2", "ING1", "ING2", "ING3", "L1", "L2", "L3", "M1", "M2"],
        message: "Niveau invalide",
      },
      required: [true, "Le niveau est requis"],
      index: true,
    },
    cycle: {
      type: String,
      enum: ["preparatoire", "ingenieur", "licence", "master"],
      required: [true, "Le cycle est requis"],
      index: true,
    },
    filiere: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Filiere",
      required: [true, "La filière est requise"],
      index: true,
    },
    semestreDebut: {
      type: String,
      enum: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
      required: true,
    },
    semestreFin: {
      type: String,
      enum: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
      required: true,
    },
    creditTotal: {
      type: Number,
      default: 60,
      min: 30,
      max: 120,
    },
    seuilValidation: {
      type: Number,
      default: 10,
      min: 0,
      max: 20,
    },
    actif: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index composé unique
niveauSchema.index({ filiere: 1, nom: 1 }, { unique: true });

// Virtual: groupes de ce niveau
niveauSchema.virtual("groupes", {
  ref: "Groupe",
  localField: "_id",
  foreignField: "niveau",
});

// Virtual: UE de ce niveau
niveauSchema.virtual("ues", {
  ref: "UE",
  localField: "_id",
  foreignField: "niveau",
});

module.exports = mongoose.model("Niveau", niveauSchema);