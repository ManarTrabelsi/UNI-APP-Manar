const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    etudiant: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: [true, "L'étudiant est requis"],
    },
    module: {
      type:     String,
      required: [true, "Le module est requis"],
      trim:     true,
    },
    note: {
      type:     Number,
      required: [true, "La note est requise"],
      min:      [0,  "La note minimale est 0"],
      max:      [20, "La note maximale est 20"],
    },
    type: {
      type:    String,
      enum:    ["examen", "controle", "tp", "projet"],
      default: "examen",
    },
    semestre: {
      type:    String,
      enum:    ["S1", "S2", "S3", "S4", "S5", "S6"],
      default: "S1",
    },
    anneeUniversitaire: {
      type:    String,
      default: "2024-2025",
    },
    publiePar: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     "User",
      default: null,
    },
    commentaire: {
      type:    String,
      default: "",
      maxlength: [200, "Maximum 200 caractères"],
    },
  },
  { timestamps: true }
);

noteSchema.index({ etudiant: 1, module: 1 });
noteSchema.index({ module: 1, semestre: 1 });

module.exports = mongoose.model("Note", noteSchema);