# 🔧 Correction Index CIN

## 🐛 Problème
```
E11000 duplicate key error collection: univ_app.users index: cin_1 dup key: { cin: null }
```

MongoDB refuse de créer plusieurs utilisateurs sans CIN car l'index unique n'accepte qu'une seule valeur `null`.

## ✅ Solution Appliquée

### 1. Modification du code (déjà fait)

**Fichiers modifiés:**
- `backend/src/routes/auth.routes.js`
- `backend/src/routes/users.routes.js`

**Changement:**
```javascript
// ❌ AVANT: Envoie explicitement null
const user = await User.create({
  cin: cin || null  // Problème!
});

// ✅ APRÈS: N'envoie pas le champ si vide
const userData = { nom, prenom, email, ... };
if (cin) userData.cin = cin;  // Seulement si fourni
const user = await User.create(userData);
```

### 2. Correction de l'index MongoDB

**Exécuter le script:**
```bash
cd backend
node fix-cin-index.js
```

Ce script va:
1. ✅ Supprimer l'ancien index `cin_1`
2. ✅ Créer un nouvel index `sparse` qui permet plusieurs valeurs `null`
3. ✅ Vérifier que l'index est correctement configuré

## 🧪 Test

Après avoir exécuté le script, testez la création d'utilisateur:

1. Redémarrer le backend
2. Créer un utilisateur sans CIN
3. Créer un autre utilisateur sans CIN
4. ✅ Les deux devraient être créés sans erreur

## 📝 Explication Technique

**Index sparse:**
- Permet plusieurs documents avec valeur `null` ou champ absent
- Maintient l'unicité pour les valeurs non-null
- Parfait pour les champs optionnels comme CIN

**Modèle User:**
```javascript
cin: {
  type: String,
  unique: true,
  sparse: true,  // ✅ Déjà configuré dans le modèle
  default: null,
}
```

Le modèle était déjà correct, mais l'index MongoDB devait être recréé.
