const mongoose = require("mongoose");

const demandeSchema = new mongoose.Schema(
  {
    etudiant: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: [true, "L'etudiant est requis"],
    },
    type: {
      type:     String,
      required: [true, "Le type est requis"],
      enum: {
        values:  ["attestation_inscription","releve_notes","reclamation","autre"],
        message: "Type invalide",
      },
    },
    description: {
      type:      String,
      required:  [true, "La description est requise"],
      trim:      true,
      minlength: [10,  "Minimum 10 caracteres"],
      maxlength: [500, "Maximum 500 caracteres"],
    },
    statut: {
      type:    String,
      enum:    ["en_attente","en_cours","traitee","refusee"],
      default: "en_attente",
    },
    fichierJoint: {
      type:    String,
      default: null,
    },
    commentaireAgent: {
      type:      String,
      trim:      true,
      default:   "",
      maxlength: [300, "Max 300 caracteres"],
    },
    traitePar: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     "User",
      default: null,
    },
    dateTraitement: {
      type:    Date,
      default: null,
    },
  },
  { timestamps: true }
);

demandeSchema.index({ etudiant: 1, createdAt: -1 });
demandeSchema.index({ statut: 1 });
demandeSchema.index({ type: 1 });

module.exports = mongoose.model("Demande", demandeSchema);