# 📡 API Documentation - Certificats

## Base URL
```
http://localhost:5000/api/certificates
```

## Authentication
Toutes les routes nécessitent un token JWT dans le header :
```
Authorization: Bearer <token>
```

---

## 📋 Endpoints

### 1. Créer une Demande de Certificat

**POST** `/api/certificates`

**Rôle requis**: `etudiant`

**Body**:
```json
{
  "type": "attestation_inscription",
  "filiere": "Informatique",
  "niveau": "ING1",
  "raison": "Demande de bourse d'études",
  "anneeUniversitaire": "2024-2025"
}
```

**Types disponibles**:
- `attestation_inscription`
- `attestation_scolarite`
- `attestation_presence`
- `releve_notes`
- `attestation_reussite`
- `certificat_diplome`
- `autre`

**Réponse (201)**:
```json
{
  "success": true,
  "message": "Demande créée avec succès",
  "certificate": {
    "_id": "...",
    "numeroSerie": "CERT-2024-12-0001",
    "etudiant": {...},
    "type": "attestation_inscription",
    "filiere": "Informatique",
    "niveau": "ING1",
    "raison": "Demande de bourse d'études",
    "statut": "en_attente",
    "createdAt": "2024-12-04T...",
    "updatedAt": "2024-12-04T..."
  }
}
```

**Erreurs**:
- `400`: Champs manquants ou demande en double
- `401`: Non authentifié
- `403`: Rôle non autorisé

---

### 2. Mes Certificats (Étudiant)

**GET** `/api/certificates/mes-certificats`

**Rôle requis**: `etudiant`

**Query Parameters**:
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `statut` (string, optional): en_attente, en_cours, genere, telecharge, archive, refuse
- `type` (string, optional): type de certificat

**Exemple**:
```
GET /api/certificates/mes-certificats?page=1&limit=10&statut=genere
```

**Réponse (200)**:
```json
{
  "success": true,
  "certificates": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

---

### 3. Tous les Certificats (Admin/Scolarité)

**GET** `/api/certificates`

**Rôle requis**: `admin` ou `scolarite`

**Query Parameters**:
- `page` (number, default: 1)
- `limit` (number, default: 20)
- `statut` (string, optional)
- `type` (string, optional)
- `search` (string, optional): recherche par nom d'étudiant

**Exemple**:
```
GET /api/certificates?search=Manel&statut=en_attente
```

**Réponse (200)**:
```json
{
  "success": true,
  "certificates": [
    {
      "_id": "...",
      "numeroSerie": "CERT-2024-12-0001",
      "etudiant": {
        "_id": "...",
        "nom": "Zoghlami",
        "prenom": "Manel",
        "email": "manel.zoghlami@issatso.rnu.tn"
      },
      "type": "attestation_inscription",
      "filiere": "Informatique",
      "niveau": "ING1",
      "statut": "en_attente",
      ...
    }
  ],
  "pagination": {...}
}
```

---

### 4. Détails d'un Certificat

**GET** `/api/certificates/:id`

**Rôle requis**: Authentifié (étudiant voit le sien, admin/scolarité voient tous)

**Réponse (200)**:
```json
{
  "success": true,
  "certificate": {
    "_id": "...",
    "numeroSerie": "CERT-2024-12-0001",
    "etudiant": {...},
    "type": "attestation_inscription",
    "filiere": "Informatique",
    "niveau": "ING1",
    "raison": "...",
    "statut": "genere",
    "fichierPDF": "/uploads/certificates/certificate_CERT-2024-12-0001_1234567890.pdf",
    "qrCode": "data:image/png;base64,...",
    "dateGeneration": "2024-12-04T...",
    "dateExpiration": "2025-12-04T...",
    "generePar": {...},
    "commentaireAgent": "...",
    "nombreTelecharges": 3,
    "historique": [
      {
        "action": "creation",
        "date": "2024-12-04T...",
        "utilisateur": {...},
        "details": "..."
      }
    ],
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**Erreurs**:
- `403`: Accès refusé (étudiant essaie d'accéder au certificat d'un autre)
- `404`: Certificat non trouvé

---

### 5. Générer le Certificat PDF

**POST** `/api/certificates/:id/generer`

**Rôle requis**: `admin` ou `scolarite`

**Réponse (200)**:
```json
{
  "success": true,
  "message": "Certificat généré avec succès",
  "certificate": {
    "_id": "...",
    "numeroSerie": "CERT-2024-12-0001",
    "statut": "genere",
    "fichierPDF": "/uploads/certificates/certificate_CERT-2024-12-0001_1234567890.pdf",
    "qrCode": "data:image/png;base64,...",
    "dateGeneration": "2024-12-04T10:30:00.000Z",
    "dateExpiration": "2025-12-04T10:30:00.000Z",
    "generePar": "...",
    "urlTelechargement": "/api/certificates/.../download"
  }
}
```

**Erreurs**:
- `400`: Certificat déjà généré
- `404`: Certificat non trouvé

---

### 6. Télécharger le Certificat PDF

**GET** `/api/certificates/:id/download`

**Rôle requis**: Authentifié (étudiant télécharge le sien, admin/scolarité téléchargent tous)

**Réponse**: Fichier PDF (application/pdf)

**Headers**:
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="certificat_CERT-2024-12-0001.pdf"
```

**Erreurs**:
- `400`: Certificat non encore généré
- `403`: Accès refusé
- `404`: Fichier PDF non trouvé

---

### 7. Changer le Statut

**PATCH** `/api/certificates/:id/statut`

**Rôle requis**: `admin` ou `scolarite`

**Body**:
```json
{
  "statut": "archive",
  "commentaire": "Certificat archivé après traitement"
}
```

**Statuts disponibles**:
- `en_attente`
- `en_cours`
- `genere`
- `telecharge`
- `archive`
- `refuse`

**Réponse (200)**:
```json
{
  "success": true,
  "message": "Statut mis à jour avec succès",
  "certificate": {...}
}
```

---

### 8. Statistiques

**GET** `/api/certificates/statistiques`

**Rôle requis**: `admin` ou `scolarite`

**Query Parameters**:
- `annee` (number, optional): année à filtrer
- `mois` (number, optional): mois à filtrer (1-12)

**Exemple**:
```
GET /api/certificates/statistiques?annee=2024&mois=12
```

**Réponse (200)**:
```json
{
  "success": true,
  "statistiques": {
    "global": {
      "total": 150,
      "parStatut": {
        "en_attente": 25,
        "en_cours": 10,
        "genere": 80,
        "telecharge": 30,
        "archive": 3,
        "refuse": 2
      }
    },
    "parType": {
      "attestation_inscription": 50,
      "attestation_scolarite": 40,
      "attestation_presence": 30,
      "releve_notes": 20,
      "attestation_reussite": 8,
      "certificat_diplome": 2
    },
    "evolutionMensuelle": [
      {
        "_id": { "annee": 2024, "mois": 10 },
        "count": 45
      },
      {
        "_id": { "annee": 2024, "mois": 11 },
        "count": 52
      },
      {
        "_id": { "annee": 2024, "mois": 12 },
        "count": 53
      }
    ]
  }
}
```

---

## 🔒 Codes d'Erreur

| Code | Description |
|------|-------------|
| 200 | Succès |
| 201 | Créé avec succès |
| 400 | Requête invalide |
| 401 | Non authentifié |
| 403 | Accès refusé |
| 404 | Ressource non trouvée |
| 500 | Erreur serveur |

---

## 📝 Exemples d'Utilisation

### Avec cURL

```bash
# 1. Connexion
TOKEN=$(curl -X POST http://localhost:5000/api/auth/connexion \
  -H "Content-Type: application/json" \
  -d '{"email":"manel.zoghlami@issatso.rnu.tn","motDePasse":"etudiant123"}' \
  | jq -r '.token')

# 2. Créer une demande
curl -X POST http://localhost:5000/api/certificates \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "attestation_inscription",
    "filiere": "Informatique",
    "niveau": "ING1",
    "raison": "Demande de stage",
    "anneeUniversitaire": "2024-2025"
  }'

# 3. Mes certificats
curl -X GET "http://localhost:5000/api/certificates/mes-certificats?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"

# 4. Télécharger un certificat
curl -X GET http://localhost:5000/api/certificates/ID_CERTIFICAT/download \
  -H "Authorization: Bearer $TOKEN" \
  -o certificat.pdf
```

### Avec JavaScript (Axios)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Créer une demande
const creerDemande = async () => {
  try {
    const response = await api.post('/certificates', {
      type: 'attestation_inscription',
      filiere: 'Informatique',
      niveau: 'ING1',
      raison: 'Demande de stage',
      anneeUniversitaire: '2024-2025'
    });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
};

// Télécharger un certificat
const telecharger = async (id) => {
  try {
    const response = await api.get(`/certificates/${id}/download`, {
      responseType: 'blob'
    });
    
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `certificat_${id}.pdf`;
    link.click();
  } catch (error) {
    console.error(error);
  }
};
```

### Avec Python (Requests)

```python
import requests

BASE_URL = "http://localhost:5000/api"

# 1. Connexion
response = requests.post(f"{BASE_URL}/auth/connexion", json={
    "email": "manel.zoghlami@issatso.rnu.tn",
    "motDePasse": "etudiant123"
})
token = response.json()["token"]

headers = {"Authorization": f"Bearer {token}"}

# 2. Créer une demande
response = requests.post(f"{BASE_URL}/certificates", 
    headers=headers,
    json={
        "type": "attestation_inscription",
        "filiere": "Informatique",
        "niveau": "ING1",
        "raison": "Demande de stage",
        "anneeUniversitaire": "2024-2025"
    }
)
print(response.json())

# 3. Mes certificats
response = requests.get(f"{BASE_URL}/certificates/mes-certificats", 
    headers=headers,
    params={"page": 1, "limit": 10}
)
print(response.json())

# 4. Télécharger
cert_id = "..."
response = requests.get(f"{BASE_URL}/certificates/{cert_id}/download", 
    headers=headers
)
with open("certificat.pdf", "wb") as f:
    f.write(response.content)
```

---

## 🔐 Sécurité

### Token JWT
- Durée de validité: 7 jours
- Stockage: localStorage (frontend)
- Renouvellement: Reconnexion nécessaire après expiration

### Validation
- Tous les champs sont validés côté backend
- Prévention des injections SQL/NoSQL
- Sanitization des entrées utilisateur
- Rate limiting sur les endpoints sensibles

### Autorisation
- Vérification du rôle pour chaque endpoint
- Vérification de propriété pour les étudiants
- Historique complet des actions

---

## 📊 Modèle de Données

```javascript
{
  etudiant: ObjectId,           // Référence User
  numeroSerie: String,          // CERT-YYYY-MM-NNNN
  type: String,                 // Type de certificat
  filiere: String,              // Filière
  niveau: String,               // Niveau (L1, ING1, etc.)
  anneeUniversitaire: String,   // 2024-2025
  raison: String,               // Raison de la demande
  statut: String,               // Statut actuel
  fichierPDF: String,           // Chemin du PDF
  qrCode: String,               // QR code base64
  dateGeneration: Date,         // Date de génération
  dateExpiration: Date,         // Date d'expiration
  generePar: ObjectId,          // Agent générateur
  commentaireAgent: String,     // Commentaire
  nombreTelecharges: Number,    // Compteur
  derniereActivite: Date,       // Dernière action
  metadonnees: Object,          // Infos établissement
  historique: Array,            // Historique actions
  createdAt: Date,              // Date création
  updatedAt: Date               // Date modification
}
```

---

## 🧪 Collection Postman

Importez cette collection pour tester l'API :

```json
{
  "info": {
    "name": "Certificats API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login Etudiant",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"manel.zoghlami@issatso.rnu.tn\",\n  \"motDePasse\": \"etudiant123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/auth/connexion",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "connexion"]
            }
          }
        }
      ]
    },
    {
      "name": "Certificates",
      "item": [
        {
          "name": "Créer Demande",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"type\": \"attestation_inscription\",\n  \"filiere\": \"Informatique\",\n  \"niveau\": \"ING1\",\n  \"raison\": \"Test API\",\n  \"anneeUniversitaire\": \"2024-2025\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/certificates",
              "host": ["{{baseUrl}}"],
              "path": ["certificates"]
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000/api"
    },
    {
      "key": "token",
      "value": ""
    }
  ]
}
```

---

Bonne utilisation de l'API ! 🚀
