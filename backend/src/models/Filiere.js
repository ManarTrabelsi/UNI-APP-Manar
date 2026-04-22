const mongoose = require("mongoose");

const filiereSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Le code filière est requis"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    nom: {
      type: String,
      required: [true, "Le nom de la filière est requis"],
      trim: true,
      index: true,
    },
    departement: {
      type: String,
      enum: ["informatique", "energetique", "electronique", "mecanique", "civil"],
      required: [true, "Le département est requis"],
      index: true,
    },
    directeur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    actif: {
      type: Boolean,
      default: true,
      index: true,
    },
    description: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: niveaux de cette filière
filiereSchema.virtual("niveaux", {
  ref: "Niveau",
  localField: "_id",
  foreignField: "filiere",
});

module.exports = mongoose.model("Filiere", filiereSchema);