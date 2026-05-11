const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  expediteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destinataires: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  typeDestinataire: {
    type: String,
    enum: ['groupe', 'classe', 'individuel', 'tous'],
    default: 'tous'
  },
  groupe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Groupe'
  },
  sujet: {
    type: String,
    required: true,
    trim: true
  },
  contenu: {
    type: String,
    required: true
  },
  lu: [{
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    dateHeure: {
      type: Date,
      default: Date.now
    }
  }],
  priorite: {
    type: String,
    enum: ['normale', 'importante', 'urgente'],
    default: 'normale'
  },
  statut: {
    type: String,
    enum: ['envoye', 'lu', 'archive'],
    default: 'envoye'
  }
}, {
  timestamps: true
});

// Index pour améliorer les performances
messageSchema.index({ expediteur: 1, createdAt: -1 });
messageSchema.index({ destinataires: 1, createdAt: -1 });
messageSchema.index({ groupe: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
