# 🚀 Guide de Démarrage du Projet

## 📊 État Actuel du Projet

### ✅ Toutes les modifications appliquées :
1. **🎨 Design des certificats modernisé** (7 types avec design professionnel)
2. **🎯 Interface admin simplifiée** (Power BI intégré au Dashboard)
3. **🎓 Interface étudiant simplifiée** (section "Mes demandes" supprimée)
4. **🔧 Corrections techniques** (CIN index, création utilisateur, cours étudiant)

### ✅ Projet démarré avec succès :
- **Backend** : Port 5001 (http://localhost:5001)
- **Frontend** : Port 3001 (http://localhost:3001)

## 🌐 Accès à l'Application

### 1. **Frontend (Interface utilisateur)**
```
URL : http://localhost:3001
Port : 3001
```

### 2. **Backend (API)**
```
URL : http://localhost:5001
Port : 5001
```

### 3. **API Endpoints principaux**
```
- Authentification : http://localhost:5001/api/auth
- Utilisateurs : http://localhost:5001/api/users
- Cours : http://localhost:5001/api/cours
- Certificats : http://localhost:5001/api/certificates
- Étudiant : http://localhost:5001/api/etudiant/cours
```

## 🔧 Processus en Cours d'Exécution

### Backend (Processus ID: 17)
```
Commande : npm run dev
Répertoire : backend
Port : 5001
Statut : ✅ En cours d'exécution
```

### Frontend (Processus ID: 19)
```
Commande : npm start
Répertoire : frontend
Port : 3001
Statut : ✅ En cours d'exécution
```

## 📱 Pages Principales

### Page d'accueil
```
http://localhost:3001/home
```

### Connexion
```
http://localhost:3001/login
```

### Tableau de bord Admin (avec Power BI)
```
http://localhost:3001/admin/dashboard
```

### Interface Étudiant (simplifiée)
```
http://localhost:3001/etudiant/dashboard
```

### Mes Certificats (étudiant)
```
http://localhost:3001/etudiant/certificats
```

### Debug API
```
http://localhost:3001/debug-api
```

## 🎨 Nouvelles Fonctionnalités

### 1. **Certificats Modernes**
- 7 types de certificats avec design professionnel
- Palette bleu moderne avec dégradés
- Watermark ISSATSO discret
- Prêt pour impression PDF

### 2. **Interface Admin Simplifiée**
- Dashboard = Power BI intégré
- Menu réduit (9 items au lieu de 12)
- Sections inutiles supprimées

### 3. **Interface Étudiant Simplifiée**
- Section "Mes demandes" supprimée
- 8 items dans le menu (au lieu de 9)
- Plus focalisé sur l'essentiel

## 🧪 Comptes de Test Recommandés

### Admin
```
Email : admin@issatso.rnu.tn
Mot de passe : admin123
```

### Étudiant
```
Email : etudiant@issatso.rnu.tn
Mot de passe : password
```

### Enseignant
```
Email : gharbi@issatso.rnu.tn
Mot de passe : password
```

## 🔄 Commandes de Gestion

### Arrêter les processus
```bash
# Arrêter le frontend
# Arrêter le backend
```

### Redémarrer les processus
```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm start
```

### Vérifier l'état
```bash
# Vérifier les ports utilisés
netstat -ano | findstr :5001
netstat -ano | findstr :3001
```

## ⚠️ Dépannage

### Problème : Port déjà utilisé
**Solution** : Modifier le port dans le fichier `.env`
- Backend : `backend/.env` → `PORT=5002`
- Frontend : `frontend/.env` → `PORT=3002`

### Problème : MongoDB non connecté
**Solution** : Vérifier que MongoDB est démarré
```bash
# Démarrer MongoDB
mongod
```

### Problème : Erreurs de compilation
**Solution** : Vérifier les logs et corriger les erreurs
```bash
# Vérifier les logs frontend
cd frontend
npm start

# Vérifier les logs backend
cd backend
npm run dev
```

## 📁 Documentation Disponible

### Fichiers de documentation
```
1. DESIGN_CERTIFICATS_MODERNE.md - Design des certificats
2. MODIFICATION_INTERFACE_ETUDIANT.md - Interface étudiant simplifiée
3. MODIFICATIONS_ADMIN_INTERFACE.md - Interface admin modifiée
4. SOLUTION_FINALE_COURS.md - Correction cours enseignant→étudiant
5. SOLUTION_CIN_FINALE.md - Correction index CIN
```

## 🎯 Tests Recommandés

### Test 1 : Connexion
1. Aller sur http://localhost:3001/login
2. Se connecter avec un compte de test
3. Vérifier la redirection vers le bon dashboard

### Test 2 : Certificats
1. Se connecter en tant qu'étudiant
2. Aller sur "Mes certificats"
3. Télécharger un certificat (design moderne)

### Test 3 : Interface Admin
1. Se connecter en tant qu'admin
2. Vérifier le Dashboard Power BI
3. Vérifier le menu simplifié (9 items)

### Test 4 : Interface Étudiant
1. Se connecter en tant qu'étudiant
2. Vérifier le menu (8 items, pas de "Mes demandes")
3. Vérifier que "Mes certificats" fonctionne

## 📞 Support

### Logs Backend
- Vérifier la sortie du processus ID: 17
- Messages de démarrage, connexion MongoDB, routes

### Logs Frontend
- Vérifier la sortie du processus ID: 19
- Messages de compilation, erreurs React

### Base de données
- MongoDB sur localhost:27017
- Base de données : `univ_app`

---

**✅ Le projet est maintenant démarré et prêt à être utilisé !** 🎉

**URLs principales :**
- Frontend : http://localhost:3001
- Backend API : http://localhost:5001
- HomePage : http://localhost:3001/home
- Login : http://localhost:3001/login