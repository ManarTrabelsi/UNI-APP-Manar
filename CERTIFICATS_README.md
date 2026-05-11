# 📜 Système de Gestion des Certificats Universitaires

## 🎯 Vue d'ensemble

Système complet de gestion des demandes de certificats universitaires avec génération automatique de PDF, QR codes de vérification, et gestion des statuts.

## ✨ Fonctionnalités

### 👨‍🎓 Côté Étudiant

- **Demande de certificat** : Formulaire intuitif pour créer une demande
- **Types de certificats disponibles** :
  - Attestation d'inscription
  - Attestation de scolarité
  - Attestation de présence
  - Relevé de notes
  - Attestation de réussite
  - Certificat de diplôme

- **Suivi des demandes** : Visualisation en temps réel du statut
- **Téléchargement** : Téléchargement direct des certificats générés en PDF
- **Historique** : Consultation de toutes les demandes passées

### 👨‍💼 Côté Admin/Scolarité

- **Gestion centralisée** : Vue d'ensemble de toutes les demandes
- **Génération automatique** : Création de PDF professionnels en un clic
- **Filtres avancés** : Recherche par étudiant, type, statut
- **Changement de statut** : Gestion du workflow des demandes
- **Statistiques** : Tableaux de bord avec KPIs
- **Commentaires** : Ajout de notes sur chaque demande

## 🏗️ Architecture Technique

### Backend (Node.js + Express + MongoDB)

#### Modèle Certificate
```javascript
{
  etudiant: ObjectId,           // Référence à l'étudiant
  numeroSerie: String,          // Numéro unique (CERT-YYYY-MM-NNNN)
  type: String,                 // Type de certificat
  filiere: String,              // Filière de l'étudiant
  niveau: String,               // Niveau (L1, L2, ING1, etc.)
  anneeUniversitaire: String,   // Année académique
  raison: String,               // Raison de la demande
  statut: String,               // en_attente, en_cours, genere, telecharge, archive, refuse
  fichierPDF: String,           // Chemin du PDF généré
  qrCode: String,               // QR code pour vérification
  dateGeneration: Date,         // Date de génération du PDF
  dateExpiration: Date,         // Date d'expiration (1 an)
  generePar: ObjectId,          // Agent qui a généré
  commentaireAgent: String,     // Commentaire de l'agent
  nombreTelecharges: Number,    // Compteur de téléchargements
  historique: Array,            // Historique des actions
  metadonnees: Object           // Infos établissement
}
```

#### Routes API

**Étudiants** :
- `POST /api/certificates` - Créer une demande
- `GET /api/certificates/mes-certificats` - Mes certificats
- `GET /api/certificates/:id` - Détails d'un certificat
- `GET /api/certificates/:id/download` - Télécharger le PDF

**Admin/Scolarité** :
- `GET /api/certificates` - Tous les certificats (avec filtres)
- `POST /api/certificates/:id/generer` - Générer le PDF
- `PATCH /api/certificates/:id/statut` - Changer le statut
- `GET /api/certificates/statistiques` - Statistiques globales

### Frontend (React.js)

#### Composants Principaux

1. **DemandeForm** : Formulaire de création de demande
2. **CertificateCard** : Carte d'affichage d'un certificat
3. **MesCertificats** : Page étudiant
4. **GestionCertificats** : Page admin/scolarité

#### Services
- `certificateService.js` : Appels API avec axios

## 🚀 Installation et Configuration

### 1. Installation des dépendances

```bash
# Backend
cd backend
npm install qrcode

# Frontend
cd frontend
npm install
```

### 2. Variables d'environnement

Fichier `backend/.env` :
```env
MONGO_URI=mongodb://localhost:27017/univ_app
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long_for_security
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. Initialisation de la base de données

```bash
cd backend

# Créer les données de base (filières, niveaux, etc.)
node seed.js

# Créer les utilisateurs
node seed-users.js

# Créer des certificats de test
node seed-certificates.js
```

### 4. Lancement de l'application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

## 📋 Utilisation

### Étudiant

1. **Connexion** : `manel.zoghlami@issatso.rnu.tn` / `etudiant123`
2. **Accéder à "Mes Certificats"**
3. **Cliquer sur "Nouvelle demande"**
4. **Remplir le formulaire** :
   - Type de certificat
   - Filière
   - Niveau
   - Raison (minimum 10 caractères)
5. **Soumettre la demande**
6. **Suivre le statut** dans la liste
7. **Télécharger le PDF** une fois généré

### Admin/Scolarité

1. **Connexion** : `admin@issatso.rnu.tn` / `admin123` ou `scolarite@issatso.rnu.tn` / `scolarite123`
2. **Accéder à "Gestion des Certificats"**
3. **Voir les statistiques** en haut de page
4. **Filtrer les demandes** par type, statut, ou rechercher un étudiant
5. **Cliquer sur "Générer PDF"** pour une demande en attente
6. **Le système génère automatiquement** :
   - Document PDF professionnel
   - QR code de vérification
   - Numéro de série unique
7. **Télécharger ou envoyer** le certificat à l'étudiant

## 🎨 Fonctionnalités Avancées

### Génération de PDF

Le système génère des PDF professionnels avec :
- **En-tête officiel** : République Tunisienne, Ministère, Établissement
- **Numéro de série unique** : Format CERT-YYYY-MM-NNNN
- **Informations complètes** : Étudiant, filière, niveau, année
- **Texte personnalisé** selon le type de certificat
- **Date et lieu** : Sousse, date de génération
- **QR Code** : Pour vérification d'authenticité
- **Pied de page** : Date de génération du document

### QR Code de Vérification

Chaque certificat contient un QR code avec :
```json
{
  "numero": "CERT-2024-12-0001",
  "etudiant": "Manel Zoghlami",
  "type": "attestation_inscription",
  "date": "2024-12-04T..."
}
```

### Historique des Actions

Chaque action est tracée :
- Création de la demande
- Génération du PDF
- Téléchargements
- Changements de statut
- Modifications

### Sécurité

- **Authentification JWT** : Toutes les routes protégées
- **Autorisation par rôle** : Étudiant vs Admin/Scolarité
- **Validation des données** : Côté backend et frontend
- **Vérification de propriété** : Un étudiant ne voit que ses certificats
- **Prévention des doublons** : Pas de demande en double pour le même type

## 📊 Statuts des Certificats

| Statut | Description | Actions possibles |
|--------|-------------|-------------------|
| `en_attente` | Demande créée, en attente de traitement | Admin peut générer |
| `en_cours` | En cours de traitement par l'admin | Admin peut générer |
| `genere` | PDF généré et disponible | Téléchargement |
| `telecharge` | Téléchargé au moins une fois | Téléchargement |
| `archive` | Archivé (ancien) | Consultation |
| `refuse` | Demande refusée | Consultation |

## 🔧 Personnalisation

### Modifier les métadonnées de l'établissement

Dans `backend/src/models/Certificate.js` :
```javascript
metadonnees: {
  etablissement: "Votre Établissement",
  adresseEtablissement: "Votre Adresse",
  logoEtablissement: "/assets/votre-logo.png",
  cachetEtablissement: "/assets/votre-cachet.png",
}
```

### Ajouter un nouveau type de certificat

1. **Backend** - `backend/src/models/Certificate.js` :
```javascript
type: {
  enum: [
    // ... types existants
    "nouveau_type"
  ]
}
```

2. **Frontend** - `frontend/src/components/certificates/DemandeForm.jsx` :
```javascript
const typesCertificat = [
  // ... types existants
  { value: 'nouveau_type', label: 'Nouveau Type' }
];
```

3. **PDF** - `backend/src/controllers/certificate.controller.js` :
```javascript
const titres = {
  // ... titres existants
  nouveau_type: "NOUVEAU TYPE DE CERTIFICAT"
};
```

## 📱 Responsive Design

L'interface s'adapte automatiquement :
- **Desktop** : Grille 3 colonnes
- **Tablet** : Grille 2 colonnes
- **Mobile** : 1 colonne

## 🧪 Tests

### Comptes de test

**Étudiants** :
- `manel.zoghlami@issatso.rnu.tn` / `etudiant123`
- `ahmed.bouzid@issatso.rnu.tn` / `etudiant123`
- `hela.bensalem@issatso.rnu.tn` / `etudiant123`

**Admin** :
- `admin@issatso.rnu.tn` / `admin123`

**Scolarité** :
- `scolarite@issatso.rnu.tn` / `scolarite123`

### Données de test

Le script `seed-certificates.js` crée 5 certificats de test avec différents statuts.

## 🐛 Dépannage

### Le PDF ne se génère pas

1. Vérifier que le dossier `backend/uploads/certificates` existe
2. Vérifier les permissions d'écriture
3. Consulter les logs du serveur backend

### Le QR code ne s'affiche pas

1. Vérifier que le package `qrcode` est installé
2. Vérifier les logs lors de la génération

### Erreur 401 Unauthorized

1. Vérifier que le token JWT est valide
2. Se reconnecter si le token a expiré (7 jours)

## 📈 Améliorations Futures

- [ ] Envoi automatique par email
- [ ] Signature numérique électronique
- [ ] Support multilingue (FR/EN/AR)
- [ ] Notifications push
- [ ] Export Excel des statistiques
- [ ] API publique de vérification par QR code
- [ ] Intégration avec un système de signature électronique
- [ ] Watermark sur les PDF
- [ ] Archivage automatique après expiration

## 📄 Licence

Ce projet est développé pour l'ISSAT Sousse.

## 👥 Support

Pour toute question ou problème, contactez l'équipe de développement.
