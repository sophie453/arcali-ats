# Arcali ATS — PWA GitHub Pages

Application standalone (localStorage + IndexedDB) — aucun serveur requis.

## Structure du dossier

```
arcali-ats-pwa/
├── index.html        ← ATS complet (v5_44 + en-têtes PWA)
├── manifest.json     ← Manifest PWA (nom, couleurs, icônes)
├── sw.js             ← Service Worker (cache-first, offline)
├── icons/
│   ├── icon.svg      ← Source vectorielle
│   ├── icon-192.png  ← Icône app (Android, Chrome)
│   └── icon-512.png  ← Icône splash screen
└── make-icons.ps1    ← Script regénération icônes (Inkscape/ImageMagick)
```

## Déployer sur GitHub Pages

### 1. Créer le dépôt GitHub

```bash
cd arcali-ats-pwa
git init
git add .
git commit -m "Initial PWA release"
git remote add origin https://github.com/VOTRE_COMPTE/arcali-ats.git
git push -u origin main
```

### 2. Activer GitHub Pages

Dans le dépôt GitHub → **Settings → Pages** :
- Source : `Deploy from a branch`
- Branch : `main` / `/ (root)`
- Cliquer **Save**

L'URL sera : `https://VOTRE_COMPTE.github.io/arcali-ats/`

### 3. Installer l'appli sur mobile

**iOS (Safari) :**  
1. Ouvrir l'URL dans Safari  
2. Bouton Partage → **« Sur l'écran d'accueil »**

**Android (Chrome) :**  
1. Ouvrir l'URL dans Chrome  
2. Bannière automatique ou Menu → **« Ajouter à l'écran d'accueil »**

**PC (Chrome/Edge) :**  
Icône d'installation dans la barre d'adresse → **Installer**

## Fonctionnement offline

Le service worker met en cache `index.html` et les librairies CDN (Leaflet)
dès la première visite. L'application est ensuite disponible **sans connexion**.

Les données (candidats, entreprises, contacts) sont stockées dans :
- **localStorage** — données textuelles
- **IndexedDB** — CVs (PDF/images)

> ⚠️ Les données sont propres à chaque navigateur/appareil.  
> Utilisez **Paramètres → Exporter (JSON)** pour sauvegarder et transférer.

## Mettre à jour l'application

Modifier `index.html`, puis incrémenter la version dans `sw.js` :

```js
const VERSION = 'arcali-v2';  // ← changer le numéro
```

Puis :
```bash
git add index.html sw.js
git commit -m "Update v2"
git push
```

Les navigateurs détecteront le nouveau service worker et se mettront à jour
automatiquement à la prochaine ouverture.
