const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
      index: true,
    },
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fichierRendu: {
      type: String,
      required: true,
    },
    commentaire: {
      type: String,
      default: "",
    },
    dateRendu: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: Number,
      min: 0,
      max: 20,
      default: null,
    },
    commentaireEnseignant: {
      type: String,
      default: "",
    },
    statut: {
      type: String,
      enum: ["pending", "submitted", "late", "graded"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Un étudiant ne peut rendre qu'une fois par devoir
submissionSchema.index({ assignment: 1, etudiant: 1 }, { unique: true });

module.exports = mongoose.model("Submission", submissionSchema);