# ⚡ Commandes Essentielles

## 🚀 Démarrage Rapide

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

## 🧪 Tests

### Tester l'API Backend
```bash
cd backend
node test-api-modules.js
```

### Tester avec Seed
```bash
cd backend
node seed.js
```

## 🔍 Debug

### Vérifier Token (Console Navigateur)
```javascript
localStorage.getItem('token')
localStorage.getItem('user')
```

### Vider Cache Navigateur
```
F12 → Application → Clear storage → Clear site data
```

### Hard Refresh
```
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (Mac)
```

### Désactiver Cache
```
F12 → Network → ☑ Disable cache
```

## 📊 Logs

### Voir Logs Frontend
```
F12 → Console
```

### Voir Logs Backend
```
Terminal où npm run dev est lancé
```

## 🛠️ Résolution Problèmes

### Problème: Token Manquant
```bash
# Se reconnecter dans l'application
```

### Problème: Données Vides
```bash
cd backend
node seed.js
```

### Problème: Erreur 401
```bash
# Se déconnecter et reconnecter
```

### Problème: Backend Crash
```bash
# Vérifier les logs terminal
# Vérifier MongoDB est lancé
# Redémarrer: Ctrl+C puis npm run dev
```

### Problème: Frontend Erreur
```bash
# Vérifier console (F12)
# Vider cache
# Redémarrer: Ctrl+C puis npm start
```

## 🔄 Réinitialisation Complète

```bash
# 1. Arrêter tous les serveurs (Ctrl+C)

# 2. Vider cache navigateur
# F12 → Application → Clear storage

# 3. Reseed base de données
cd backend
node seed.js

# 4. Redémarrer backend
npm run dev

# 5. Redémarrer frontend (nouveau terminal)
cd frontend
npm start

# 6. Se reconnecter dans l'application
```

## 📦 Installation Dépendances

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

### Socket.IO (si manquant)
```bash
# Backend
cd backend
npm install socket.io

# Frontend
cd frontend
npm install socket.io-client
```

## 🗄️ MongoDB

### Vérifier Connexion
```bash
# Dans le terminal backend, chercher:
✅ MongoDB connecté
```

### Si Erreur MongoDB
```bash
# Vérifier que MongoDB est lancé
# Vérifier MONGO_URI dans backend/.env
```

## 📝 Variables d'Environnement

### Backend (.env)
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/votre-db
JWT_SECRET=votre-secret
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 🎯 Vérifications Rapides

### Backend OK?
```bash
# Terminal backend doit afficher:
🚀 Serveur démarré sur http://localhost:5000
✅ MongoDB connecté
🔌 Socket.IO activé
```

### Frontend OK?
```bash
# Terminal frontend doit afficher:
Compiled successfully!
```

### API OK?
```bash
# Tester:
curl http://localhost:5000/
# Doit retourner: {"success":true,"message":"API ISSAT SO est opérationnelle !"}
```

## 🔑 Credentials de Test

### Enseignant
```
Email: mohamed.gharbi@issatso.rnu.tn
Password: (voir dans la base après seed)
```

### Admin
```
Email: admin@issatso.rnu.tn
Password: (voir dans la base après seed)
```

### Étudiant
```
Email: (voir dans la base après seed)
Password: (voir dans la base après seed)
```

## 📚 Documentation

### Diagnostic Rapide
```bash
cat GUIDE_DEBUG_RAPIDE.md
```

### Diagnostic Complet
```bash
cat DEBUG_DATA_DISPLAY.md
```

### Corrections Appliquées
```bash
cat CORRECTIONS_APPLIQUEES.md
```

### Récapitulatif Session
```bash
cat RECAP_SESSION_COMPLETE.md
```

## 💡 Raccourcis Utiles

### DevTools
```
F12 - Ouvrir DevTools
Ctrl+Shift+C - Inspecteur
Ctrl+Shift+I - DevTools
Ctrl+Shift+J - Console
```

### Navigation
```
Ctrl+R - Refresh
Ctrl+Shift+R - Hard Refresh
Ctrl+Shift+Delete - Clear browsing data
```

### Terminal
```
Ctrl+C - Arrêter processus
Ctrl+L - Clear terminal
↑ ↓ - Historique commandes
```

## 🎨 Composant Debug (Optionnel)

### Ajouter au Dashboard
```jsx
// frontend/src/pages/enseignant/EnseignantDashboard.jsx
import ApiDebugger from '../../components/debug/ApiDebugger';

// Avant le </div> final:
<ApiDebugger />
```

### Utiliser
```
1. Bouton violet en bas à droite
2. Cliquer pour lancer tests
3. Voir résultats en temps réel
```

## ✅ Checklist Démarrage

- [ ] MongoDB lancé
- [ ] Backend démarré (npm run dev)
- [ ] Frontend démarré (npm start)
- [ ] Base de données seedée (node seed.js)
- [ ] Cache navigateur désactivé (F12 → Network)
- [ ] Console ouverte (F12)
- [ ] Connecté en tant qu'enseignant
- [ ] Dashboard affiché
- [ ] Logs visibles (console + terminal)

## 🆘 Aide Rapide

### Logs ne s'affichent pas?
```
Vérifier que les fichiers modifiés sont bien sauvegardés
Redémarrer backend et frontend
```

### Données ne s'affichent pas?
```
1. Vérifier token: localStorage.getItem('token')
2. Vérifier logs console
3. Vérifier logs backend
4. Reseed: node backend/seed.js
```

### Erreur 401?
```
Se déconnecter et reconnecter
```

### Erreur 500?
```
Vérifier logs backend
Vérifier MongoDB connecté
```

## 📞 Support

Si problème persiste:
1. Copier logs console (F12)
2. Copier logs terminal backend
3. Faire capture Network tab (F12 → Network)
4. Consulter `DEBUG_DATA_DISPLAY.md`
