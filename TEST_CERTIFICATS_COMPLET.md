# 🧪 Guide de Test Complet - Système de Certificats

## ✅ État du Système

### Backend
- ✅ Template service créé et fonctionnel (9925 bytes)
- ✅ 7 types de certificats supportés
- ✅ Génération PDF testée avec succès
- ✅ QR Code intégré
- ✅ API endpoints opérationnels
- ✅ Serveur en cours d'exécution sur http://localhost:5000

### Frontend
- ✅ Composants créés (DemandeForm, CertificateCard)
- ✅ Pages créées (MesCertificats, GestionCertificats)
- ✅ Design moderne avec Tailwind CSS
- ✅ Icônes react-icons/fi intégrées
- ✅ Aucune erreur de compilation

### Base de Données
- ✅ 12 demandes de certificats créées
- ✅ Différents types et statuts
- ✅ 3 étudiants de test

---

## 🎯 Scénarios de Test

### 1️⃣ Test Étudiant - Créer une Demande

**Connexion:**
- Email: `manel.zoghlami@issatso.rnu.tn`
- Mot de passe: `etudiant123`

**Actions:**
1. Aller sur "Mes Certificats"
2. Cliquer sur "Nouvelle demande"
3. Choisir un type de certificat (ex: Attestation de scolarité)
4. Remplir le formulaire:
   - Filière: Informatique
   - Niveau: ING1
   - Raison: Pour stage en entreprise
5. Soumettre la demande
6. Vérifier que la demande apparaît avec statut "En attente"

**Résultat attendu:**
- ✅ Demande créée avec succès
- ✅ Toast de confirmation
- ✅ Carte de demande visible avec badge "En attente"

---

### 2️⃣ Test Agent - Générer un Certificat

**Connexion:**
- Email: `scolarite@issatso.rnu.tn`
- Mot de passe: `scolarite123`

**Actions:**
1. Aller sur "Gestion Certificats"
2. Voir la liste des demandes en attente
3. Cliquer sur une demande
4. Cliquer sur "Générer certificat"
5. Attendre la génération
6. Vérifier que le statut passe à "Généré"

**Résultat attendu:**
- ✅ PDF généré dans `backend/uploads/certificates/`
- ✅ Statut changé à "Généré"
- ✅ Date de génération enregistrée
- ✅ QR Code inclus dans le PDF
- ✅ Toast de succès

---

### 3️⃣ Test Étudiant - Télécharger le Certificat

**Connexion:**
- Email: `manel.zoghlami@issatso.rnu.tn`
- Mot de passe: `etudiant123`

**Actions:**
1. Aller sur "Mes Certificats"
2. Trouver le certificat généré
3. Cliquer sur "Télécharger"
4. Ouvrir le PDF

**Résultat attendu:**
- ✅ PDF téléchargé
- ✅ Design professionnel
- ✅ Informations correctes
- ✅ QR Code visible
- ✅ Signature et cachet présents

---

### 4️⃣ Test des Différents Types de Certificats

**Types à tester:**

#### A. Attestation d'Inscription
- Contenu: "est régulièrement inscrit(e) pour l'année universitaire 2024-2025"
- Vérifier: année universitaire affichée

#### B. Attestation de Scolarité
- Contenu: "suit actuellement ses études en [Filière]"
- Vérifier: nom de la filière

#### C. Attestation de Présence
- Contenu: "a été présent(e) pour les activités académiques"
- Vérifier: année universitaire

#### D. Relevé de Notes
- Contenu: Tableau avec matières, coefficients, notes
- Vérifier: tableau bien formaté avec 5 matières

#### E. Attestation de Réussite
- Contenu: "a réussi avec succès" + "FÉLICITATIONS !"
- Vérifier: message de félicitations en vert

#### F. Certificat de Diplôme
- Contenu: "a obtenu le diplôme" + cadre "DIPLÔME DÉLIVRÉ"
- Vérifier: cadre vert avec badge

#### G. Autre
- Contenu: raison personnalisée
- Vérifier: raison affichée

---

## 🔧 Tests Techniques

### Test 1: Vérifier le Template Service

```bash
cd backend
node -e "const t = require('./src/services/certificateTemplates.service.js'); console.log('Templates:', Object.keys(t.TEMPLATES).join(', ')); console.log('Function:', typeof t.genererPDFParType);"
```

**Résultat attendu:**
```
Templates: attestation_inscription, attestation_scolarite, attestation_presence, releve_notes, attestation_reussite, certificat_diplome, autre
Function: function
```

### Test 2: Générer un Certificat via Script

```bash
cd backend
node test-generate-certificate.js
```

**Résultat attendu:**
```
✅ Connecté à MongoDB
📄 Demande trouvée: CERT-2026-05-XXXX
✅ QR Code généré
✅ PDF généré avec succès
✅ Certificat mis à jour
🎉 Test réussi!
```

### Test 3: Vérifier les PDFs Générés

```bash
cd backend
ls -la uploads/certificates/
```

**Résultat attendu:**
- Fichiers PDF avec taille > 6000 bytes
- Noms de fichiers: `certificate_CERT-2026-05-XXXX_timestamp.pdf`

---

## 🎨 Tests UI/UX

### Page "Mes Certificats" (Étudiant)

**Éléments à vérifier:**
- ✅ Statistiques en haut (Total, En attente, Générés)
- ✅ Bouton "Nouvelle demande" visible
- ✅ Filtres par statut et type
- ✅ Cartes de certificats avec:
  - Badge de statut coloré
  - Icône selon le type
  - Informations (filière, niveau, date)
  - Boutons d'action (Télécharger si généré)
- ✅ Pagination si > 9 certificats
- ✅ État vide si aucun certificat

### Page "Gestion Certificats" (Agent)

**Éléments à vérifier:**
- ✅ KPIs en haut (Total, En attente, Générés, Taux)
- ✅ Barre de recherche
- ✅ Filtres par statut et type
- ✅ Cartes de demandes avec:
  - Informations étudiant
  - Badge de statut
  - Bouton "Générer certificat" si en attente
  - Bouton "Télécharger" si généré
- ✅ Pagination
- ✅ Bouton refresh

### Formulaire de Demande

**Éléments à vérifier:**
- ✅ Stepper (2 étapes)
- ✅ Étape 1: Sélection du type avec cartes colorées
- ✅ Étape 2: Formulaire avec champs:
  - Filière (select)
  - Niveau (select)
  - Raison (textarea)
- ✅ Boutons "Précédent" et "Suivant"
- ✅ Validation des champs
- ✅ Toast de confirmation

---

## 📊 Tests API

### 1. Créer une Demande

```bash
curl -X POST http://localhost:5000/api/certificates/demande \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ETUDIANT>" \
  -d '{
    "type": "attestation_scolarite",
    "filiere": "Informatique",
    "niveau": "ING1",
    "raison": "Pour stage"
  }'
```

### 2. Lister Mes Certificats

```bash
curl http://localhost:5000/api/certificates/mes-certificats \
  -H "Authorization: Bearer <TOKEN_ETUDIANT>"
```

### 3. Générer un Certificat

```bash
curl -X POST http://localhost:5000/api/certificates/<ID>/generer \
  -H "Authorization: Bearer <TOKEN_AGENT>"
```

### 4. Télécharger un Certificat

```bash
curl http://localhost:5000/api/certificates/<ID>/telecharger \
  -H "Authorization: Bearer <TOKEN_ETUDIANT>" \
  --output certificat.pdf
```

### 5. Statistiques

```bash
curl http://localhost:5000/api/certificates/statistiques \
  -H "Authorization: Bearer <TOKEN_AGENT>"
```

---

## 🐛 Tests de Cas Limites

### 1. Demande Dupliquée
- Créer 2 demandes du même type
- **Attendu:** Erreur "Vous avez déjà une demande en cours"

### 2. Génération Multiple
- Générer 2 fois le même certificat
- **Attendu:** Erreur "Ce certificat a déjà été généré"

### 3. Accès Non Autorisé
- Étudiant A essaie de télécharger le certificat de l'étudiant B
- **Attendu:** Erreur 403 "Accès refusé"

### 4. Certificat Non Généré
- Télécharger un certificat en attente
- **Attendu:** Erreur "Certificat non encore généré"

### 5. Champs Manquants
- Soumettre une demande sans filière
- **Attendu:** Erreur de validation

---

## 📈 Métriques de Performance

### Temps de Génération PDF
- **Cible:** < 2 secondes
- **Test:** Mesurer le temps entre le clic et la confirmation

### Taille des PDFs
- **Cible:** 6-10 KB par certificat
- **Test:** Vérifier la taille des fichiers générés

### Temps de Chargement
- **Page Mes Certificats:** < 1 seconde
- **Page Gestion:** < 2 secondes
- **Test:** Utiliser les DevTools Network

---

## ✅ Checklist Finale

### Backend
- [x] Template service fonctionnel
- [x] 7 types de certificats
- [x] Génération PDF testée
- [x] QR Code intégré
- [x] API endpoints testés
- [x] Validation des données
- [x] Gestion des erreurs

### Frontend
- [x] Composants créés
- [x] Pages créées
- [x] Design moderne
- [x] Responsive
- [x] Icônes intégrées
- [x] Toast notifications
- [x] Gestion des états

### Fonctionnalités
- [x] Créer une demande
- [x] Lister les demandes
- [x] Générer un certificat
- [x] Télécharger un certificat
- [x] Filtrer les demandes
- [x] Rechercher (admin)
- [x] Statistiques
- [x] Historique

### Sécurité
- [x] Authentification JWT
- [x] Autorisation par rôle
- [x] Validation des entrées
- [x] Protection des routes
- [x] Vérification des droits d'accès

---

## 🚀 Prochaines Étapes

1. **Tests Utilisateurs**
   - Faire tester par de vrais étudiants
   - Recueillir les retours
   - Ajuster l'UX si nécessaire

2. **Optimisations**
   - Ajouter un cache pour les statistiques
   - Optimiser les requêtes MongoDB
   - Compresser les PDFs si nécessaire

3. **Fonctionnalités Supplémentaires**
   - Envoi par email automatique
   - Notifications push
   - Export Excel des statistiques
   - Historique détaillé
   - Commentaires agent

4. **Documentation**
   - Guide utilisateur étudiant
   - Guide utilisateur agent
   - Documentation technique
   - Vidéos de démonstration

---

## 📞 Support

En cas de problème:
1. Vérifier les logs backend: `backend/src/server.js`
2. Vérifier la console frontend: DevTools
3. Vérifier la base de données: MongoDB Compass
4. Consulter les fichiers de documentation

---

**Date de création:** 4 mai 2026
**Version:** 1.0.0
**Statut:** ✅ Système opérationnel
