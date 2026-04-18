const mongoose = require("mongoose");

const coursSchema = new mongoose.Schema(
  {
    titre: {
      type:      String,
      required:  [true, "Le titre est requis"],
      trim:      true,
      maxlength: [100, "Maximum 100 caractères"],
    },
    description: {
      type:    String,
      trim:    true,
      default: "",
      maxlength: [500, "Maximum 500 caractères"],
    },
    module: {
      type:     String,
      required: [true, "Le module est requis"],
      trim:     true,
      enum: {
        values: [
          "mathematiques",
          "informatique",
          "physique",
          "electronique",
          "automatique",
          "reseaux",
          "base_de_donnees",
          "genie_logiciel",
          "autre",
        ],
        message: "Module invalide",
      },
    },
    enseignant: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: [true, "L'enseignant est requis"],
    },
    fichierSupport: {
      type:    String,
      default: null,
    },
    visible: {
      type:    Boolean,
      default: true,
    },
    niveau: {
      type:    String,
      enum:    ["L1", "L2", "L3", "M1", "M2"],
      default: "L1",
    },
  },
  { timestamps: true }
);

coursSchema.index({ enseignant: 1, createdAt: -1 });
coursSchema.index({ module: 1 });

module.exports = mongoose.model("Cours", coursSchema);