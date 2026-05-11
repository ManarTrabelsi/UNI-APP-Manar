# 🚀 Guide d'Intégration - Système de Notifications

## ✅ Système Testé et Fonctionnel

Le test a confirmé que:
- ✅ 3 étudiants ont reçu les notifications
- ✅ 6 notifications créées (3 cours + 3 devoirs)
- ✅ Toutes les notifications sont non lues
- ✅ Le système fonctionne correctement

## 📋 Étapes d'Intégration Frontend

### 1. Ajouter la Cloche de Notification dans la Navbar

Trouvez votre composant de navigation (probablement dans `frontend/src/components/layout/Navbar.jsx` ou similaire) et ajoutez:

```jsx
import NotificationBell from '../notifications/NotificationBell';
import { useAuth } from '../../context/AuthContext'; // Ajustez le chemin

function Navbar() {
  const { user } = useAuth(); // Ou votre méthode pour récupérer l'utilisateur

  return (
    <nav className="...">
      {/* ... autres éléments de navigation ... */}
      
      {/* Ajouter la cloche de notification */}
      {user && <NotificationBell userId={user._id} />}
      
      {/* ... autres éléments ... */}
    </nav>
  );
}
```

### 2. Ajouter la Route de la Page Notifications

Dans `frontend/src/App.js`:

```jsx
import NotificationsPage from './pages/NotificationsPage';

// Dans vos routes
<Route path="/notifications" element={<NotificationsPage />} />

// Ou si vous utilisez des routes protégées
<Route 
  path="/notifications" 
  element={
    <ProtectedRoute>
      <NotificationsPage />
    </ProtectedRoute>
  } 
/>
```

### 3. Installer socket.io-client (si pas déjà fait)

```bash
cd frontend
npm install socket.io-client
```

## 🧪 Test Complet

### 1. Démarrer le Backend
```bash
cd backend
npm run dev
```

### 2. Démarrer le Frontend
```bash
cd frontend
npm run dev
```

### 3. Test Enseignant

1. **Se connecter en tant qu'enseignant**
   - Email: `mohamed.gharbi@issatso.rnu.tn`
   - Mot de passe: (votre mot de passe)

2. **Créer un cours**
   - Aller dans la section "Mes Cours"
   - Cliquer sur "Ajouter un cours"
   - Remplir le formulaire
   - Soumettre

3. **Créer un devoir**
   - Aller dans la section "Mes Devoirs"
   - Cliquer sur "Créer un devoir"
   - Remplir le formulaire
   - Soumettre

### 4. Test Étudiant

1. **Se connecter en tant qu'étudiant**
   - Email: `manel.zoghlami@issatso.rnu.tn`
   - Mot de passe: (votre mot de passe)

2. **Vérifier les notifications**
   - ✅ La cloche doit afficher un badge rouge avec le nombre
   - ✅ Un toast doit apparaître en haut à droite
   - ✅ Cliquer sur la cloche pour voir la liste
   - ✅ Cliquer sur une notification pour naviguer

3. **Vérifier la page complète**
   - Aller sur `/notifications`
   - Voir toutes les notifications
   - Filtrer par "Non lues"
   - Marquer comme lue
   - Marquer toutes comme lues

## 🎨 Personnalisation

### Modifier les Couleurs

Dans `NotificationBell.jsx`:
```jsx
// Badge rouge
className="bg-red-500" // Changer en bg-blue-500, bg-green-500, etc.

// Bouton cloche
className="text-slate-600 hover:text-blue-600" // Personnaliser
```

### Modifier le Nombre de Notifications Affichées

Dans `NotificationBell.jsx`:
```jsx
const data = await getNotifications({ limit: 10 }); // Changer 10 en 20, 30, etc.
```

### Modifier la Position du Toast

Dans `NotificationBell.jsx`:
```jsx
toast.info(notification.titre, {
  position: 'top-right', // Changer en 'top-left', 'bottom-right', etc.
  autoClose: 5000, // Durée en ms
});
```

## 🔧 Dépannage

### La cloche ne s'affiche pas
- Vérifier que `userId` est bien passé au composant
- Vérifier que l'utilisateur est connecté
- Vérifier la console pour les erreurs

### Les notifications ne s'affichent pas
- Vérifier que le backend est démarré
- Vérifier que Socket.IO est connecté (console: "✅ Socket.IO connecté")
- Vérifier les logs backend pour les erreurs

### Socket.IO ne se connecte pas
- Vérifier l'URL dans `NotificationBell.jsx`:
  ```jsx
  const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  ```
- Vérifier que le backend utilise bien `http.createServer()` et non `app.listen()`

### Les notifications ne sont pas envoyées
- Vérifier que `io` est bien passé dans les contrôleurs:
  ```javascript
  const io = req.app.get("io");
  ```
- Vérifier les logs backend: "✅ Notification envoyée à X étudiant(s)"

## 📊 Monitoring

### Vérifier les Notifications en Base

```bash
cd backend
node -e "
require('dotenv').config();
const mongoose = require('mongoose');
const Notification = require('./src/models/Notification');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const count = await Notification.countDocuments();
  const nonLues = await Notification.countDocuments({ lu: false });
  console.log('Total:', count);
  console.log('Non lues:', nonLues);
  await mongoose.disconnect();
});
"
```

### Vérifier les Connexions Socket.IO

Dans les logs du backend, vous devriez voir:
```
✅ Client connecté: [socket-id]
👤 Utilisateur [user-id] a rejoint sa room
```

## 🎯 Résultat Final

Après l'intégration, vous aurez:

1. **Cloche de notification** dans la navbar
   - Badge avec compteur
   - Dropdown avec liste
   - Navigation vers les ressources

2. **Notifications en temps réel**
   - Toast qui apparaît
   - Mise à jour automatique du compteur
   - Pas besoin de rafraîchir la page

3. **Page complète des notifications**
   - Liste de toutes les notifications
   - Filtres et actions
   - Interface claire et intuitive

## ✅ Checklist d'Intégration

- [ ] Backend démarré avec Socket.IO
- [ ] Frontend démarré
- [ ] `NotificationBell` ajouté dans la Navbar
- [ ] Route `/notifications` ajoutée
- [ ] `socket.io-client` installé
- [ ] Test enseignant: créer un cours
- [ ] Test enseignant: créer un devoir
- [ ] Test étudiant: voir les notifications
- [ ] Test étudiant: cliquer sur une notification
- [ ] Test étudiant: marquer comme lue

## 🎉 Félicitations!

Votre système de notifications est maintenant **complètement opérationnel** et **automatisé**!

Les étudiants recevront automatiquement des notifications en temps réel chaque fois qu'un enseignant ajoute un cours ou un devoir.
