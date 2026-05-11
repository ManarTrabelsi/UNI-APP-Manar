const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    destinataire: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["cours", "devoir", "note", "message", "actualite", "general"],
      required: true,
      index: true,
    },
    titre: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    lien: {
      type: String, // URL vers la ressource concernée
    },
    lu: {
      type: Boolean,
      default: false,
      index: true,
    },
    metadata: {
      coursId: { type: mongoose.Schema.Types.ObjectId, ref: "Cours" },
      assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment" },
      ecueId: { type: mongoose.Schema.Types.ObjectId, ref: "ECUE" },
      enseignantId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
  },
  {
    timestamps: true,
  }
);

// Index composé pour optimiser les requêtes
notificationSchema.index({ destinataire: 1, lu: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
