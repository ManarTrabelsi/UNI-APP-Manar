# 🧪 Guide de Test - Système de Certificats

## 🚀 Accès Rapide

### Frontend
**URL**: http://localhost:3000

### Backend API
**URL**: http://localhost:5000/api

## 👥 Comptes de Test

### Étudiant
- **Email**: `manel.zoghlami@issatso.rnu.tn`
- **Mot de passe**: `etudiant123`
- **Accès**: Menu "Mes certificats"

### Admin
- **Email**: `admin@issatso.rnu.tn`
- **Mot de passe**: `admin123`
- **Accès**: Menu "Certificats"

### Scolarité
- **Email**: `scolarite@issatso.rnu.tn`
- **Mot de passe**: `scolarite123`
- **Accès**: Menu "Certificats"

## 📋 Scénarios de Test

### 1️⃣ Test Étudiant - Créer une Demande

1. **Connexion**
   - Allez sur http://localhost:3000
   - Connectez-vous avec `manel.zoghlami@issatso.rnu.tn` / `etudiant123`

2. **Accéder aux certificats**
   - Cliquez sur "Mes certificats" dans le menu latéral
   - Vous devriez voir 2 certificats existants

3. **Créer une nouvelle demande**
   - Cliquez sur le bouton "Nouvelle demande"
   - Remplissez le formulaire :
     * Type: Attestation d'inscription
     * Filière: Informatique
     * Niveau: ING1
     * Raison: "Demande de stage en entreprise pour l'été 2025"
   - Cliquez sur "Soumettre la demande"
   - ✅ Vous devriez voir un message de succès
   - ✅ La nouvelle demande apparaît avec le statut "En attente"

4. **Filtrer les certificats**
   - Utilisez les filtres pour voir uniquement les certificats "En attente"
   - Testez le filtre par type

5. **Voir les détails**
   - Cliquez sur "Détails" d'un certificat
   - Vérifiez que toutes les informations sont affichées

### 2️⃣ Test Admin - Générer un Certificat

1. **Déconnexion et reconnexion**
   - Déconnectez-vous (bouton en bas du menu)
   - Connectez-vous avec `admin@issatso.rnu.tn` / `admin123`

2. **Accéder à la gestion**
   - Cliquez sur "Certificats" dans le menu
   - Vous devriez voir les statistiques en haut :
     * Total des certificats
     * En attente
     * Générés
     * Refusés

3. **Rechercher un étudiant**
   - Dans la barre de recherche, tapez "Manel"
   - Cliquez sur "Rechercher"
   - ✅ Les certificats de Manel s'affichent

4. **Générer un certificat**
   - Trouvez un certificat avec statut "En attente"
   - Cliquez sur le bouton "Générer PDF"
   - Confirmez la génération
   - ✅ Message de succès
   - ✅ Le statut passe à "Généré"
   - ✅ Le bouton "Télécharger" apparaît

5. **Télécharger le PDF**
   - Cliquez sur "Télécharger"
   - ✅ Le fichier PDF se télécharge
   - Ouvrez le PDF et vérifiez :
     * En-tête officiel
     * Numéro de série (CERT-2024-12-XXXX)
     * Informations de l'étudiant
     * QR code en bas à droite
     * Date de génération

6. **Changer le statut**
   - Cliquez sur "Détails" d'un certificat
   - Cliquez sur "Changer le statut"
   - Sélectionnez "Archivé"
   - Ajoutez un commentaire: "Certificat archivé après traitement"
   - Cliquez sur "Enregistrer"
   - ✅ Le statut est mis à jour

### 3️⃣ Test Étudiant - Télécharger son Certificat

1. **Retour au compte étudiant**
   - Déconnectez-vous
   - Reconnectez-vous avec `manel.zoghlami@issatso.rnu.tn` / `etudiant123`

2. **Voir le certificat généré**
   - Allez dans "Mes certificats"
   - Le certificat précédemment "En attente" est maintenant "Généré"
   - Le bouton "Télécharger" est disponible

3. **Télécharger**
   - Cliquez sur "Télécharger"
   - ✅ Le PDF se télécharge
   - ✅ Le compteur de téléchargements s'incrémente
   - ✅ Le statut passe à "Téléchargé"

### 4️⃣ Test des Filtres et Statistiques

1. **Connexion Admin**
   - Connectez-vous en tant qu'admin

2. **Tester les filtres**
   - Filtrer par type: "Attestation d'inscription"
   - Filtrer par statut: "Généré"
   - Combiner les filtres
   - Cliquer sur "Réinitialiser"

3. **Vérifier les statistiques**
   - Les KPIs en haut doivent refléter les bons chiffres
   - Créez une nouvelle demande et vérifiez que "En attente" augmente
   - Générez un certificat et vérifiez que "Générés" augmente

## 🧪 Tests API (Optionnel)

### Test avec PowerShell

```powershell
# 1. Connexion
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/connexion" -Method POST -ContentType "application/json" -Body '{"email":"manel.zoghlami@issatso.rnu.tn","motDePasse":"etudiant123"}'
$token = $response.token

# 2. Récupérer mes certificats
$headers = @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:5000/api/certificates/mes-certificats" -Headers $headers

# 3. Créer une demande
$body = @{
    type = "attestation_scolarite"
    filiere = "Informatique"
    niveau = "ING1"
    raison = "Test API - Demande de certificat"
    anneeUniversitaire = "2024-2025"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/certificates" -Method POST -Headers $headers -ContentType "application/json" -Body $body
```

## ✅ Checklist de Validation

### Fonctionnalités Étudiant
- [ ] Voir la liste de mes certificats
- [ ] Créer une nouvelle demande
- [ ] Filtrer par type et statut
- [ ] Voir les détails d'un certificat
- [ ] Télécharger un certificat généré
- [ ] Voir le QR code
- [ ] Pagination fonctionne (si plus de 9 certificats)

### Fonctionnalités Admin/Scolarité
- [ ] Voir tous les certificats
- [ ] Voir les statistiques (KPIs)
- [ ] Rechercher par nom d'étudiant
- [ ] Filtrer par type et statut
- [ ] Générer un certificat PDF
- [ ] Télécharger un certificat
- [ ] Changer le statut d'un certificat
- [ ] Ajouter un commentaire
- [ ] Voir l'historique des actions

### Génération de PDF
- [ ] PDF se génère correctement
- [ ] En-tête officiel présent
- [ ] Numéro de série unique
- [ ] Informations étudiant correctes
- [ ] Texte adapté au type de certificat
- [ ] QR code visible
- [ ] Date de génération affichée
- [ ] PDF téléchargeable

### Sécurité
- [ ] Étudiant ne voit que ses certificats
- [ ] Admin voit tous les certificats
- [ ] Impossible de créer 2 demandes identiques en cours
- [ ] Token JWT requis pour toutes les routes
- [ ] Validation des données côté backend

### Interface
- [ ] Design responsive (mobile, tablet, desktop)
- [ ] Messages de succès/erreur clairs
- [ ] Chargement avec spinner
- [ ] Filtres fonctionnels
- [ ] Pagination visible si nécessaire
- [ ] Badges de statut colorés
- [ ] Navigation fluide

## 🐛 Problèmes Courants

### Le menu "Certificats" n'apparaît pas
- Vérifiez que vous êtes connecté
- Actualisez la page (F5)
- Vérifiez la console du navigateur (F12)

### Erreur 401 lors de la création
- Reconnectez-vous (token expiré)
- Vérifiez que le backend est démarré

### Le PDF ne se génère pas
- Vérifiez les logs du backend
- Vérifiez que le dossier `backend/uploads/certificates` existe
- Vérifiez les permissions d'écriture

### Les certificats ne s'affichent pas
- Vérifiez que le seed a été exécuté : `node backend/seed-certificates.js`
- Vérifiez la connexion MongoDB
- Consultez les logs du backend

## 📊 Données de Test Disponibles

Après l'exécution de `seed-certificates.js`, vous avez :

1. **Manel Zoghlami** (2 certificats)
   - Attestation d'inscription (En attente)
   - Attestation de scolarité (Généré)

2. **Ahmed Bouzid** (2 certificats)
   - Relevé de notes (En cours)
   - Attestation de présence (En attente)

3. **Hela Ben Salem** (1 certificat)
   - Attestation de réussite (Généré)

## 🎯 Objectifs de Test Atteints

- ✅ Création de demandes
- ✅ Génération automatique de PDF
- ✅ QR codes de vérification
- ✅ Gestion des statuts
- ✅ Filtres et recherche
- ✅ Statistiques
- ✅ Téléchargement sécurisé
- ✅ Historique des actions
- ✅ Interface responsive
- ✅ Sécurité par rôle

## 📞 Support

Si vous rencontrez des problèmes :
1. Vérifiez que MongoDB est démarré
2. Vérifiez que le backend est démarré (port 5000)
3. Vérifiez que le frontend est démarré (port 3000)
4. Consultez les logs dans les terminaux
5. Vérifiez la console du navigateur (F12)

Bon test ! 🚀
