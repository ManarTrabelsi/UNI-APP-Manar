const mongoose = require("mongoose");

const actualiteSchema = new mongoose.Schema(
  {
    titre: {
      type:      String,
      required:  [true, "Le titre est requis"],
      trim:      true,
      maxlength: [150, "Maximum 150 caractères"],
    },
    contenu: {
      type:      String,
      required:  [true, "Le contenu est requis"],
      trim:      true,
      minlength: [10,  "Minimum 10 caractères"],
      maxlength: [2000, "Maximum 2000 caractères"],
    },
    auteur: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: [true, "L'auteur est requis"],
    },
    visible: {
      type:    Boolean,
      default: true,
    },
    categorie: {
      type:    String,
      enum:    ["evenement", "examen", "inscription", "resultat", "general"],
      default: "general",
    },
    dateExpiration: {
      type:    Date,
      default: null,
    },
  },
  { timestamps: true }
);

actualiteSchema.index({ createdAt: -1 });
actualiteSchema.index({ visible: 1 });

module.exports = mongoose.model("Actualite", actualiteSchema);