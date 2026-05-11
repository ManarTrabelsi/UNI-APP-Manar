# 🚀 Guide - Génération de Données Massives

## ✅ Script Créé

Le script `seedMassiveData.js` génère des données massives réalistes pour votre application.

## 📊 Données Générées

### Quantités
- **5,000** étudiants
- **200** enseignants
- **5** filières
- **25** niveaux (5 par filière)
- **75** groupes (3 par niveau)
- **200** UE
- **400** ECUE
- **1,200** cours
- **800** devoirs
- **50,000** notes
- **8,000** certificats

### Relations
- ✅ Étudiant ↔ Groupe ↔ Niveau ↔ Filière
- ✅ Enseignant ↔ ECUE (affectations)
- ✅ ECUE ↔ UE ↔ Niveau
- ✅ Cours ↔ ECUE ↔ Enseignant
- ✅ Devoir ↔ ECUE ↔ Enseignant
- ✅ Note ↔ Étudiant ↔ ECUE
- ✅ Certificat ↔ Étudiant

## 🚀 Utilisation

### Étape 1: Vérifier la Configuration

Ouvrir `backend/.env` et vérifier:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database
```

### Étape 2: Exécuter le Script

```bash
cd backend
node seedMassiveData.js
```

### Étape 3: Attendre la Génération

Le script va:
1. Se connecter à MongoDB Atlas
2. Supprimer les données existantes
3. Générer les nouvelles données
4. Afficher la progression

**Durée estimée:** 5-10 minutes

## 📋 Progression Affichée

```
🔌 Connexion à MongoDB Atlas...
✅ Connecté à MongoDB Atlas

═══════════════════════════════════════════════════════
🚀 GÉNÉRATION DE DONNÉES MASSIVES
═══════════════════════════════════════════════════════

📅 1. Création de l'année universitaire...
✅ Année universitaire créée: 2024-2025

🎓 2. Création des filières...
✅ 5 filières créées

📚 3. Création des niveaux...
✅ 25 niveaux créés

👥 4. Création des groupes...
✅ 75 groupes créés

👨‍🏫 5. Création des enseignants...
   50/200 enseignants créés...
   100/200 enseignants créés...
   150/200 enseignants créés...
   200/200 enseignants créés...
✅ 200 enseignants créés

📖 6. Création des UE...
✅ 200 UE créées

📝 7. Création des ECUE...
✅ 400 ECUE créés

🔗 8. Affectation des enseignants aux ECUE...
✅ 400 affectations créées

👨‍🎓 9. Création des étudiants...
   500/5000 étudiants créés...
   1000/5000 étudiants créés...
   ...
   5000/5000 étudiants créés...
✅ 5000 étudiants créés

📋 10. Création des inscriptions...
   500/5000 inscriptions créées...
   ...
✅ 5000 inscriptions créées

📚 11. Création des cours...
✅ 1200 cours créés

📝 12. Création des devoirs...
✅ 800 devoirs créés

📊 13. Création des notes...
   5000/50000 notes créées...
   10000/50000 notes créées...
   ...
✅ 50000 notes créées

🎓 14. Création des certificats...
   1000/8000 certificats créés...
   ...
✅ 8000 certificats créés

═══════════════════════════════════════════════════════
✅ GÉNÉRATION TERMINÉE
═══════════════════════════════════════════════════════

📊 STATISTIQUES:
   - Filières: 5
   - Niveaux: 25
   - Groupes: 75
   - Enseignants: 200
   - Étudiants: 5000
   - UE: 200
   - ECUE: 400
   - Affectations: 400
   - Inscriptions: 5000
   - Cours: 1200
   - Devoirs: 800
   - Notes: 50000
   - Certificats: 8000

💡 Informations de connexion:
   - Enseignants: email généré / password: password123
   - Étudiants: email généré / password: password123

🔌 Déconnecté de MongoDB Atlas
```

## 🔧 Configuration Personnalisée

Pour modifier les quantités, éditer `seedMassiveData.js`:

```javascript
const CONFIG = {
  NB_ETUDIANTS: 5000,        // Modifier ici
  NB_ENSEIGNANTS: 200,       // Modifier ici
  NB_FILIERES: 5,
  NB_NIVEAUX_PAR_FILIERE: 5,
  NB_GROUPES_PAR_NIVEAU: 3,
  NB_UE_PAR_NIVEAU: 8,
  NB_ECUE_PAR_UE: 2,
  NB_COURS_PAR_ECUE: 3,
  NB_DEVOIRS_PAR_ECUE: 2,
  NB_CERTIFICATS: 8000,      // Modifier ici
  ANNEE_UNIVERSITAIRE: '2024-2025'
};
```

## 📊 Données Générées

### Filières
- Informatique (INFO)
- Gestion (GEST)
- Mathématiques (MATH)
- Physique (PHYS)
- Électronique (ELEC)

### Niveaux par Filière
- L1, L2, L3, M1, M2

### Groupes par Niveau
- Groupe 1, Groupe 2, Groupe 3

### Enseignants
- Nom: Généré avec Faker
- Email: prenom.nom@example.com
- Mot de passe: `password123`
- Téléphone: Généré
- Actif: true

### Étudiants
- Nom: Généré avec Faker
- Email: prenom.nom@example.com
- Mot de passe: `password123`
- Téléphone: Généré
- Actif: true
- Inscrit dans un groupe

### ECUE
- Code: Généré (ex: UEL1-1-E1)
- Nom: Généré
- Régime: RM, CC, ou SOUT
- Coefficient: 1-3
- Heures CM/TD/TP: Générées
- Affecté à un enseignant

### Cours
- Titre: Généré
- Description: Générée
- Type: pdf, video, ou presentation
- Visible: true
- Nombre de vues: 0-100

### Devoirs
- Titre: Généré
- Description: Générée
- Type: devoir, tp, ou projet
- Date limite: Future
- Coefficient: 1-3

### Notes
- Note: 0-20 (avec décimales)
- Type: CC, Examen, TP, ou Projet
- Coefficient: 1-3
- Date: Passée

### Certificats
- Type: 6 types différents
- Statut: 6 statuts différents
- Métadonnées complètes
- Historique

## ⚠️ Avertissements

### Avant d'Exécuter

1. **Sauvegarde:** Le script supprime les données existantes
2. **Connexion:** Vérifier que MongoDB Atlas est accessible
3. **Espace:** Vérifier l'espace disponible sur MongoDB Atlas
4. **Temps:** La génération prend 5-10 minutes

### Pendant l'Exécution

- Ne pas interrompre le script
- Ne pas fermer le terminal
- Surveiller la progression

### Après l'Exécution

- Vérifier les statistiques affichées
- Tester la connexion avec un compte généré
- Vérifier les données dans MongoDB Atlas

## 🧪 Test des Données

### Se Connecter

**Enseignant:**
- Chercher un email dans MongoDB Atlas (collection `users`, role: `enseignant`)
- Mot de passe: `password123`

**Étudiant:**
- Chercher un email dans MongoDB Atlas (collection `users`, role: `etudiant`)
- Mot de passe: `password123`

### Vérifier les Données

```bash
# Dans MongoDB Atlas ou Compass
# Collection users: 5200 documents (5000 étudiants + 200 enseignants)
# Collection inscriptions: 5000 documents
# Collection enseignements: 400 documents
# Collection notes: 50000 documents
# Collection certificates: 8000 documents
```

## 🎯 Utilisation des Données

Ces données peuvent être utilisées pour:
- ✅ Tests de performance
- ✅ Dashboards Power BI
- ✅ Analyses statistiques
- ✅ Démonstrations
- ✅ Tests de charge

## 🔄 Régénération

Pour régénérer les données:
```bash
cd backend
node seedMassiveData.js
```

Le script supprimera automatiquement les anciennes données.

## 📝 Notes

- Les emails sont générés automatiquement
- Les mots de passe sont hashés avec bcrypt
- Les relations sont créées automatiquement
- Les dates sont réalistes (passées/futures selon le contexte)

---

**Le script est prêt à l'emploi. Exécutez-le avec `node seedMassiveData.js`**
