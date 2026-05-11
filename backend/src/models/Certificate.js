const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    etudiant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'étudiant est requis"],
      index: true,
    },
    numeroSerie: {
      type: String,
      unique: true,
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: [
          "attestation_inscription",
          "attestation_scolarite", 
          "attestation_presence",
          "releve_notes",
          "attestation_reussite",
          "certificat_diplome",
          "autre"
        ],
        message: "Type de certificat invalide",
      },
      required: [true, "Le type de certificat est requis"],
      index: true,
    },
    filiere: {
      type: String,
      required: [true, "La filière est requise"],
      trim: true,
    },
    niveau: {
      type: String,
      required: [true, "Le niveau est requis"],
      trim: true,
    },
    anneeUniversitaire: {
      type: String,
      required: [true, "L'année universitaire est requise"],
      default: "2024-2025",
    },
    raison: {
      type: String,
      required: [true, "La raison de la demande est requise"],
      trim: true,
      minlength: [10, "Minimum 10 caractères"],
      maxlength: [500, "Maximum 500 caractères"],
    },
    statut: {
      type: String,
      enum: {
        values: ["en_attente", "en_cours", "genere", "telecharge", "archive", "refuse"],
        message: "Statut invalide",
      },
      default: "en_attente",
      index: true,
    },
    fichierPDF: {
      type: String,
      default: null,
    },
    qrCode: {
      type: String,
      default: null,
    },
    dateGeneration: {
      type: Date,
      default: null,
    },
    dateExpiration: {
      type: Date,
      default: null,
    },
    generePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    commentaireAgent: {
      type: String,
      default: "",
      maxlength: [500, "Maximum 500 caractères"],
    },
    nombreTelecharges: {
      type: Number,
      default: 0,
    },
    derniereActivite: {
      type: Date,
      default: Date.now,
    },
    metadonnees: {
      etablissement: {
        type: String,
        default: "Institut Supérieur des Sciences Appliquées et de Technologie de Sousse",
      },
      adresseEtablissement: {
        type: String,
        default: "Cité Taffala, Ibn Khaldoun 4003 Sousse, Tunisie",
      },
      logoEtablissement: {
        type: String,
        default: "/assets/logo-issatso.png",
      },
      cachetEtablissement: {
        type: String,
        default: "/assets/cachet-issatso.png",
      },
    },
    historique: [{
      action: {
        type: String,
        enum: ["creation", "generation", "telechargement", "modification", "refus"],
        required: true,
      },
      date: {
        type: Date,
        default: Date.now,
      },
      utilisateur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      details: {
        type: String,
        default: "",
      },
    }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index composé pour les recherches fréquentes
certificateSchema.index({ etudiant: 1, statut: 1 });
certificateSchema.index({ type: 1, anneeUniversitaire: 1 });
certificateSchema.index({ numeroSerie: 1 }, { unique: true });

// Virtual pour le nom complet de l'étudiant
certificateSchema.virtual("etudiantNomComplet").get(function () {
  if (this.etudiant && typeof this.etudiant === 'object') {
    return `${this.etudiant.prenom} ${this.etudiant.nom}`;
  }
  return "";
});

// Virtual pour vérifier si le certificat est valide
certificateSchema.virtual("estValide").get(function () {
  if (!this.dateExpiration) return true;
  return new Date() <= this.dateExpiration;
});

// Virtual pour le statut d'affichage
certificateSchema.virtual("statutAffichage").get(function () {
  const statuts = {
    en_attente: "En attente",
    en_cours: "En cours de traitement",
    genere: "Généré",
    telecharge: "Téléchargé",
    archive: "Archivé",
    refuse: "Refusé"
  };
  return statuts[this.statut] || this.statut;
});

// Middleware pre-save pour générer le numéro de série et mettre à jour la dernière activité
certificateSchema.pre("save", async function () {
  if (this.isNew && !this.numeroSerie) {
    const annee = new Date().getFullYear();
    const mois = String(new Date().getMonth() + 1).padStart(2, '0');
    
    // Compter les certificats existants cette année
    const count = await mongoose.model('Certificate').countDocuments({
      createdAt: {
        $gte: new Date(annee, 0, 1),
        $lt: new Date(annee + 1, 0, 1)
      }
    });
    
    // Format: CERT-YYYY-MM-NNNN (ex: CERT-2024-12-0001)
    this.numeroSerie = `CERT-${annee}-${mois}-${String(count + 1).padStart(4, '0')}`;
  }
  
  // Mettre à jour la dernière activité
  this.derniereActivite = new Date();
});

// Méthode pour ajouter une entrée à l'historique
certificateSchema.methods.ajouterHistorique = function (action, utilisateur, details = "") {
  this.historique.push({
    action,
    utilisateur,
    details,
    date: new Date()
  });
  return this.save();
};

// Méthode pour marquer comme téléchargé
certificateSchema.methods.marquerTelecharge = function (utilisateur) {
  this.nombreTelecharges += 1;
  this.statut = "telecharge";
  return this.ajouterHistorique("telechargement", utilisateur);
};

// Méthode pour générer l'URL de téléchargement
certificateSchema.methods.getUrlTelechargement = function () {
  if (!this.fichierPDF) return null;
  return `/api/certificates/${this._id}/download`;
};

// Méthode statique pour les statistiques
certificateSchema.statics.getStatistiques = async function (filtre = {}) {
  const pipeline = [
    { $match: filtre },
    {
      $group: {
        _id: "$statut",
        count: { $sum: 1 }
      }
    }
  ];
  
  const stats = await this.aggregate(pipeline);
  const total = await this.countDocuments(filtre);
  
  return {
    total,
    parStatut: stats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {})
  };
};

module.exports = mongoose.model("Certificate", certificateSchema);