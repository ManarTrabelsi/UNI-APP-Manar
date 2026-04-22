const mongoose = require("mongoose");

const actualiteSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre est requis"],
      trim: true,
      maxlength: [150, "Maximum 150 caractères"],
      index: true,
    },
    contenu: {
      type: String,
      required: [true, "Le contenu est requis"],
      trim: true,
      minlength: [10, "Minimum 10 caractères"],
      maxlength: [5000, "Maximum 5000 caractères"],
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'auteur est requis"],
    },
    visible: {
      type: Boolean,
      default: true,
      index: true,
    },
    categorie: {
      type: String,
      enum: ["evenement", "examen", "inscription", "resultat", "general"],
      default: "general",
      index: true,
    },
    dateExpiration: {
      type: Date,
      default: null,
      index: true,
    },
    image: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour récupérer les actualités visibles et non expirées
actualiteSchema.index({ visible: 1, dateExpiration: 1 });

module.exports = mongoose.model("Actualite", actualiteSchema);