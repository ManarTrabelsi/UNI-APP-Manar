const mongoose = require("mongoose");

const ueSchema = new mongoose.Schema(
  {
    codeUE: {
      type: String,
      required: [true, "Le code UE est requis"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    nom: {
      type: String,
      required: [true, "Le nom de l'UE est requis"],
      trim: true,
      index: true,
    },
    credits: {
      type: Number,
      required: [true, "Les crédits ECTS sont requis"],
      min: 1,
      max: 30,
    },
    coefficient: {
      type: Number,
      required: [true, "Le coefficient est requis"],
      min: 0.5,
    },
    semestre: {
      type: String,
      enum: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
      required: [true, "Le semestre est requis"],
      index: true,
    },
    niveau: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Niveau",
      required: [true, "Le niveau est requis"],
      index: true,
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

// Index composé
ueSchema.index({ niveau: 1, semestre: 1 });

// Virtual: ECUE de cette UE
ueSchema.virtual("ecues", {
  ref: "ECUE",
  localField: "_id",
  foreignField: "ue",
});

module.exports = mongoose.model("UE", ueSchema);