# 📋 Plan d'Améliorations - Étudiant & Enseignant

## 🎯 Objectifs

### 1. Côté Étudiant: Cours & Devoirs
- ✅ Pages déjà créées et bien développées
- ❌ Besoin de vérifier les APIs backend
- ❌ Besoin de vérifier les données retournées

### 2. Affectation Modules aux Enseignants
- ❌ Créer interface agent/scolarité
- ❌ Modifier logique backend
- ❌ Créer système d'affectation

---

## 📊 État Actuel

### Frontend Étudiant ✅
- **CoursEtudiantPage.jsx** - Page cours complète et moderne
- **AssignmentsPage.jsx** - Page devoirs complète avec upload
- Routes configurées dans App.js
- Menu sidebar configuré

### Backend à Vérifier ❓
- API `/api/cours/mes-cours` - Retourne-t-elle les cours de l'étudiant?
- API `/api/assignments/mes-devoirs` - Retourne-t-elle les devoirs de l'étudiant?
- Filtrage par étudiant/groupe/niveau

---

## 🔧 Actions à Réaliser

### PHASE 1: Vérification & Correction APIs Étudiant

#### 1.1 API Cours Étudiant
**Endpoint:** `GET /api/cours/mes-cours`

**À vérifier:**
- [ ] Route existe
- [ ] Controller existe
- [ ] Filtre par étudiant connecté
- [ ] Filtre par groupe/niveau de l'étudiant
- [ ] Retourne les cours avec structure correcte

**Structure attendue:**
```json
{
  "niveau": "L1 Informatique",
  "groupe": "Groupe A",
  "anneeUniversitaire": "2024-2025",
  "cours": [
    {
      "id": "ue_id",
      "codeUE": "UE11",
      "nom": "Fondamentaux Informatique",
      "semestre": "S1",
      "credits": 6,
      "totalCours": 5,
      "ecues": [
        {
          "id": "ecue_id",
          "codeECUE": "INF101",
          "nom": "Programmation C",
          "regime": "RM",
          "coefficient": 2,
          "cmHeures": 21,
          "tdHeures": 21,
          "tpHeures": 21,
          "totalCours": 3,
          "cours": [
            {
              "id": "cours_id",
              "titre": "Introduction au C",
              "description": "...",
              "typeFichier": "pdf",
              "fichierSupport": "/uploads/cours/...",
              "nombreVues": 15,
              "enseignant": {
                "nom": "Dupont",
                "prenom": "Jean"
              },
              "createdAt": "2024-01-15"
            }
          ]
        }
      ]
    }
  ]
}
```

#### 1.2 API Devoirs Étudiant
**Endpoint:** `GET /api/assignments/mes-devoirs`

**À vérifier:**
- [ ] Route existe
- [ ] Controller existe
- [ ] Filtre par étudiant connecté
- [ ] Retourne devoirs avec statut
- [ ] Inclut les soumissions de l'étudiant

**Structure attendue:**
```json
{
  "assignments": [
    {
      "_id": "assignment_id",
      "titre": "TP1 - Pointeurs",
      "description": "...",
      "type": "devoir",
      "dateLimite": "2024-02-15T23:59:00",
      "coefficient": 2,
      "statut": "pending", // pending, submitted, late, graded
      "note": null, // ou note si graded
      "fichierRendu": null, // ou path si submitted
      "dateRendu": null, // ou date si submitted
      "ecue": {
        "codeECUE": "INF101",
        "nom": "Programmation C"
      }
    }
  ]
}
```

---

### PHASE 2: Système d'Affectation Modules

#### 2.1 Modifier Modèle Enseignement
**Fichier:** `backend/src/models/Enseignement.js`

**Problème actuel:**
- Modèle trop complexe (nécessite groupe, semestre, etc.)
- Difficile d'assigner simplement un module à un enseignant

**Solution:**
- Rendre certains champs optionnels
- Permettre affectation simple: enseignant → module

**Modification:**
```javascript
// Rendre groupe et semestre optionnels
groupe: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Groupe",
  required: false, // ← Changé
  index: true,
},
semestre: {
  type: String,
  enum: ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"],
  required: false, // ← Changé
  index: true,
},
```

#### 2.2 API Affectation (Agent/Scolarité)
**Nouveau fichier:** `backend/src/controllers/scolarite.controller.js`

**Endpoints à créer:**
```javascript
// Affecter modules à un enseignant
POST /api/scolarite/affecter-modules
Body: {
  enseignantId: "...",
  ecueIds: ["...", "..."],
  anneeUniversitaire: "2024-2025"
}

// Récupérer affectations d'un enseignant
GET /api/scolarite/affectations/:enseignantId

// Supprimer une affectation
DELETE /api/scolarite/affectations/:affectationId

// Liste tous les enseignants avec leurs modules
GET /api/scolarite/enseignants-modules
```

#### 2.3 Modifier API Enseignant
**Fichier:** `backend/src/controllers/enseignant.controller.js`

**Changement:**
```javascript
// AVANT: Retourne tous les modules si aucun enseignement
if (enseignements.length === 0) {
  modules = await ECUE.find({ actif: true });
}

// APRÈS: Retourne uniquement modules assignés
if (enseignements.length === 0) {
  modules = []; // Vide si rien assigné
}
```

#### 2.4 Interface Agent (Frontend)
**Nouveau fichier:** `frontend/src/pages/scolarite/AffectationModules.jsx`

**Fonctionnalités:**
- Liste des enseignants
- Pour chaque enseignant:
  - Voir modules assignés
  - Ajouter modules
  - Retirer modules
- Interface moderne avec drag & drop (optionnel)

**Design:**
```
┌─────────────────────────────────────────┐
│ Affectation des Modules                │
├─────────────────────────────────────────┤
│                                         │
│ Enseignants          Modules Assignés  │
│ ┌─────────────┐     ┌──────────────┐  │
│ │ Dupont Jean │ →   │ INF101       │  │
│ │ 3 modules   │     │ INF102       │  │
│ └─────────────┘     │ INF103       │  │
│                     └──────────────┘  │
│ ┌─────────────┐     ┌──────────────┐  │
│ │ Martin Paul │ →   │ MATH101      │  │
│ │ 2 modules   │     │ MATH102      │  │
│ └─────────────┘     └──────────────┘  │
│                                         │
│ [+ Affecter des modules]                │
└─────────────────────────────────────────┘
```

---

## 📝 Fichiers à Créer/Modifier

### Backend

#### À Créer:
1. `backend/src/controllers/scolarite.controller.js`
2. `backend/src/routes/scolarite.routes.js`
3. `backend/test-affectations.js` (script de test)

#### À Modifier:
1. `backend/src/models/Enseignement.js` - Champs optionnels
2. `backend/src/controllers/enseignant.controller.js` - Retirer fallback "tous les modules"
3. `backend/src/controllers/cours.controller.js` - Vérifier filtrage étudiant
4. `backend/src/controllers/assignment.controller.js` - Vérifier filtrage étudiant
5. `backend/src/server.js` - Ajouter route scolarite

### Frontend

#### À Créer:
1. `frontend/src/pages/scolarite/AffectationModules.jsx`
2. `frontend/src/services/scolariteService.js`
3. `frontend/src/components/scolarite/AffectationCard.jsx`
4. `frontend/src/components/scolarite/ModuleSelector.jsx`

#### À Modifier:
1. `frontend/src/App.js` - Ajouter route affectation
2. `frontend/src/components/layout/Sidebar.jsx` - Ajouter menu scolarité

---

## 🧪 Tests à Effectuer

### Test 1: Cours Étudiant
```bash
# 1. Vérifier API
curl -H "Authorization: Bearer TOKEN_ETUDIANT" \
     http://localhost:5000/api/cours/mes-cours

# 2. Vérifier frontend
# - Se connecter en tant qu'étudiant
# - Aller sur /etudiant/cours
# - Vérifier que les cours s'affichent
```

### Test 2: Devoirs Étudiant
```bash
# 1. Vérifier API
curl -H "Authorization: Bearer TOKEN_ETUDIANT" \
     http://localhost:5000/api/assignments/mes-devoirs

# 2. Vérifier frontend
# - Se connecter en tant qu'étudiant
# - Aller sur /etudiant/devoirs
# - Vérifier que les devoirs s'affichent
```

### Test 3: Affectation Modules
```bash
# 1. Créer affectation
curl -X POST http://localhost:5000/api/scolarite/affecter-modules \
     -H "Authorization: Bearer TOKEN_AGENT" \
     -H "Content-Type: application/json" \
     -d '{"enseignantId":"...","ecueIds":["..."]}'

# 2. Vérifier côté enseignant
# - Se connecter en tant qu'enseignant
# - Vérifier que seuls les modules assignés s'affichent
```

---

## 🎯 Ordre d'Implémentation

### Priorité 1: Vérifier Étudiant (1-2h)
1. Vérifier API cours étudiant
2. Vérifier API devoirs étudiant
3. Corriger si nécessaire
4. Tester dans le navigateur

### Priorité 2: Affectation Modules (3-4h)
1. Modifier modèle Enseignement
2. Créer controller scolarité
3. Créer routes scolarité
4. Modifier controller enseignant
5. Tester avec script

### Priorité 3: Interface Affectation (2-3h)
1. Créer page affectation
2. Créer composants
3. Créer service API
4. Ajouter routes et menu
5. Tester interface complète

---

## ✅ Résultat Final Attendu

### Côté Étudiant
- ✅ Cours affichés par UE/ECUE
- ✅ Devoirs affichés avec statut
- ✅ Upload de devoirs fonctionnel
- ✅ Filtrage par statut
- ✅ Interface moderne et intuitive

### Côté Enseignant
- ✅ Voit uniquement ses modules assignés
- ✅ Peut déposer cours sur ses modules
- ✅ Peut créer devoirs sur ses modules
- ✅ Ne voit pas tous les modules

### Côté Agent/Scolarité
- ✅ Peut affecter modules aux enseignants
- ✅ Peut voir toutes les affectations
- ✅ Peut modifier/supprimer affectations
- ✅ Interface claire et efficace

---

## 📚 Documentation à Créer

1. `API_SCOLARITE.md` - Documentation API affectation
2. `GUIDE_AFFECTATION.md` - Guide utilisation interface
3. `TEST_AFFECTATION.md` - Guide de test complet

---

## 💡 Améliorations Futures (Optionnel)

1. **Notifications**
   - Notifier enseignant quand module assigné
   - Notifier étudiant quand cours/devoir ajouté

2. **Historique**
   - Garder historique des affectations
   - Voir qui a affecté quoi et quand

3. **Validation**
   - Empêcher conflits d'affectation
   - Vérifier disponibilité enseignant

4. **Statistiques**
   - Nombre de modules par enseignant
   - Charge de travail
   - Répartition par filière

---

## 🚀 Commencer Maintenant

**Prochaine étape:** Vérifier les APIs étudiant

```bash
# 1. Vérifier routes cours
grep -r "mes-cours" backend/src/routes/

# 2. Vérifier controller cours
cat backend/src/controllers/cours.controller.js

# 3. Vérifier routes assignments
grep -r "mes-devoirs" backend/src/routes/

# 4. Vérifier controller assignments
cat backend/src/controllers/assignment.controller.js
```
