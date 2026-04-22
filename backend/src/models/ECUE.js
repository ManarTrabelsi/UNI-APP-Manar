const mongoose = require("mongoose");

const ecueSchema = new mongoose.Schema(
  {
    codeECUE: {
      type: String,
      required: [true, "Le code ECUE est requis"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    nom: {
      type: String,
      required: [true, "Le nom de l'ECUE est requis"],
      trim: true,
      index: true,
    },
    ue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UE",
      required: [true, "L'UE parente est requise"],
      index: true,
    },
    coefficient: {
      type: Number,
      required: [true, "Le coefficient dans l'UE est requis"],
      min: 0.5,
    },
    regime: {
      type: String,
      enum: {
        values: ["RM", "CC", "SOUT"],
        message: "Régime invalide: RM (Régime Mixte), CC (Contrôle Continu), SOUT (Soutenance)",
      },
      required: [true, "Le régime d'évaluation est requis"],
    },
    formuleCalcul: {
      type: String,
      default: "",
      comment: "Exemple: '(3*DS + 7*EXAMEN)/10' ou '(DS1+DS2)/2'",
    },
    cmHeures: {
      type: Number,
      default: 0,
      min: 0,
    },
    tdHeures: {
      type: Number,
      default: 0,
      min: 0,
    },
    tpHeures: {
      type: Number,
      default: 0,
      min: 0,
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
ecueSchema.index({ ue: 1 });
ecueSchema.index({ codeECUE: 1 });

// Virtual: enseignements
ecueSchema.virtual("enseignements", {
  ref: "Enseignement",
  localField: "_id",
  foreignField: "ecue",
});

// Virtual: evaluations
ecueSchema.virtual("evaluations", {
  ref: "Evaluation",
  localField: "_id",
  foreignField: "ecue",
});

// Virtual: cours
ecueSchema.virtual("cours", {
  ref: "Cours",
  localField: "_id",
  foreignField: "ecue",
});

module.exports = mongoose.model("ECUE", ecueSchema);