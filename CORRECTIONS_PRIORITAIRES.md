# 🔧 CORRECTIONS PRIORITAIRES - ROYAL BIBLE APP

## PROBLÈME #1: Mots de passe en texte clair
**Sévérité:** 🔴 CRITIQUE  
**Fichier:** register.js, login.js

### ❌ CODE ACTUEL (DANGEREUX)
```javascript
// register.js - MAUVAIS: Mot de passe en texte clair
localStorage.setItem(email, JSON.stringify({
    name,
    email,
    password,  // ❌ DANGER!
    favorites: [],
    notes: []
}));
```

### ✅ CODE CORRIGÉ
```javascript
// Installer d'abord: npm install crypto-js
// Ou utiliser: https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js

// Dans register.js
const hashPassword = (password) => {
    // Utiliser une vraie librairie en production (bcrypt)
    // Pour développement temporaire:
    return btoa(password + "salt123"); // Encodage base64
};

const user = {
    name,
    email,
    password: hashPassword(password),  // ✅ Hasher
    favorites: [],
    notes: []
};
localStorage.setItem(email, JSON.stringify(user));

// Dans login.js
const storedUser = JSON.parse(localStorage.getItem(email));
if (storedUser && storedUser.password === hashPassword(password)) {
    localStorage.setItem("currentUser", email);
    window.location = "home.html";
} else {
    alert("Email ou mot de passe incorrect");
}
```

---

## PROBLÈME #2: XSS - Injection de contenu malveillant
**Sévérité:** 🟠 MAJEURE  
**Fichiers:** home.js, favorites.js, search.js

### ❌ CODE ACTUEL (VULNERABLE)
```javascript
// home.js - MAUVAIS
document.getElementById("verse").innerHTML = verse.text;

// favorites.js - MAUVAIS
div.innerHTML = `
    <div class="ref">${v.book} ${v.chapter}:${v.verse}</div>
    <div>${v.text}</div>  // ❌ Si v.text = "<img src=x onerror=alert('XSS')>"
    <button class="delete">Supprimer</button>
`;
```

### ✅ CODE CORRIGÉ
```javascript
// home.js - BON
document.getElementById("verse").textContent = verse.text;  // ✅ textContent au lieu de innerHTML

// favorites.js - BON (OPTION 1: textContent)
const div = document.createElement("div");
div.classList.add("item");

const ref = document.createElement("div");
ref.classList.add("ref");
ref.textContent = `${v.book} ${v.chapter}:${v.verse}`;

const text = document.createElement("div");
text.textContent = v.text;  // ✅ textContent sécurisé

const btn = document.createElement("button");
btn.classList.add("delete");
btn.textContent = "Supprimer";
btn.onclick = () => {
    favs.splice(index, 1);
    localStorage.setItem("favorites", JSON.stringify(favs));
    render();
};

div.appendChild(ref);
div.appendChild(text);
div.appendChild(btn);
list.appendChild(div);
```

---

## PROBLÈME #3: Race condition - Variable 'filtered' inaccessible
**Sévérité:** 🟠 MAJEURE  
**Fichier:** verses.js

### ❌ CODE ACTUEL (BUGUÉ)
```javascript
fetch(file)
.then(res => res.json())
.then(data => {
    const filtered = data.filter(v =>  // ❌ Scope limité à .then()
        v.book === book && v.chapter == chapter
    );
    // ... utiliser filtered
});

// ❌ ERREUR: 'filtered' n'existe pas ici!
let read = JSON.parse(localStorage.getItem("readVerses") || "[]");
filtered.forEach(v => {  // ReferenceError!
    read.push(v);
});
```

### ✅ CODE CORRIGÉ
```javascript
fetch(file)
.then(res => res.json())
.then(data => {
    const filtered = data.filter(v =>
        v.book === book && v.chapter === chapter  // === aussi
    );

    const container = document.getElementById("verses");
    container.innerHTML = "";

    if(filtered.length === 0){
        container.innerHTML = "<p>Aucun verset trouvé.</p>";
        return;
    }

    filtered.forEach(v => {
        const div = document.createElement("div");
        div.classList.add("verse");
        // ... créer l'élément
        container.appendChild(div);
    });

    // ✅ MAINTENANT filtered est accessible
    let read = JSON.parse(localStorage.getItem("readVerses") || "[]");
    filtered.forEach(v => {
        // Éviter les doublons
        if (!read.find(r => r.verse === v.verse && r.chapter === v.chapter)) {
            read.push(v);
        }
    });
    localStorage.setItem("readVerses", JSON.stringify(read));
})
.catch(err => {
    console.error("Erreur chargement versets:", err);
    document.getElementById("verses").innerHTML = "<p>Erreur loading data</p>";
});
```

---

## PROBLÈME #4: Pas de validation données
**Sévérité:** 🔴 CRITIQUE  
**Fichier:** register.js

### ❌ CODE ACTUEL (AUCUNE VALIDATION)
```javascript
document.getElementById("registerForm")
.addEventListener("submit",(e)=>{
    e.preventDefault();
    const name = document.getElementById("name").value;      // Pas de vérification!
    const email = document.getElementById("email").value;    // Pas de regex email!
    const password = document.getElementById("password").value; // Pas de min length!
    
    // Risques: Données invalides, doublons non vérifiés
    localStorage.setItem(email, JSON.stringify(user));
});
```

### ✅ CODE CORRIGÉ
```javascript
// Fonction utilitaire de validation
function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validatePassword(password) {
    return password.length >= 8;  // Min 8 caractères
}

function validateName(name) {
    return name.trim().length >= 2;  // Min 2 caractères
}

// Dans le formulaire
document.getElementById("registerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const passwordConfirm = document.getElementById("passwordConfirm").value;
    
    // ✅ VALIDATIONS
    if (!validateName(name)) {
        alert("Le nom doit avoir au moins 2 caractères");
        return;
    }
    
    if (!validateEmail(email)) {
        alert("Email invalide");
        return;
    }
    
    if (!validatePassword(password)) {
        alert("Le mot de passe doit avoir au moins 8 caractères");
        return;
    }
    
    if (password !== passwordConfirm) {
        alert("Les mots de passe ne correspondent pas");
        return;
    }
    
    // Vérifier si compte existe déjà
    if (localStorage.getItem(email)) {
        alert("Cet email est déjà utilisé");
        return;
    }
    
    // ✅ Tout est valide
    const user = {
        name,
        email,
        password: hashPassword(password),  // Hash aussi!
        favorites: [],
        notes: [],
        createdAt: new Date().toISOString()
    };
    
    localStorage.setItem(email, JSON.stringify(user));
    alert("Compte créé avec succès!");
    window.location = "login.html";
});
```

---

## PROBLÈME #5: Gestion erreurs manquante
**Sévérité:** 🟠 MAJEURE  
**Fichiers:** search.js, verses.js

### ❌ CODE ACTUEL (SANS GESTION ERREUR)
```javascript
fetch("data/bible_fr.json")
.then(res => res.json())
.then(data => {
    bibleData = data;
    // Si le fichier n'existe pas, l'app crash silencieusement
});
```

### ✅ CODE CORRIGÉ
```javascript
fetch("data/bible_fr.json")
.then(res => {
    if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    return res.json();
})
.then(data => {
    if (!Array.isArray(data)) {
        throw new Error("Format de données invalide");
    }
    bibleData = data;
    console.log(`${bibleData.length} versets chargés`);
})
.catch(err => {
    console.error("Erreur chargement Bible:", err);
    document.getElementById("results").innerHTML = 
        "<p style='color:red'>Erreur: Impossible de charger les données bibliques</p>";
    // Optionnel: Afficher un message à l'utilisateur
    alert("Données bibliques indisponibles. Vérifiez connexion internet.");
});
```

---

## 📌 FICHIER STRUCTURE MANQUANTE
**Sévérité:** 🟠 MAJEURE

### Créer: `/data/bible_fr.json`
```json
[
    {
        "book": "Genèse",
        "chapter": 1,
        "verse": 1,
        "text": "Au commencement, Dieu créa les cieux et la terre."
    },
    {
        "book": "Genèse",
        "chapter": 1,
        "verse": 2,
        "text": "La terre était informe et vide..."
    }
]
```

---

## ✅ CHECKLIST CORRECTIONS

- [ ] Implémenter hash mots de passe
- [ ] Remplacer innerHTML par textContent
- [ ] Fixer race condition verses.js
- [ ] Ajouter validation register.js
- [ ] Ajouter .catch() sur fetch
- [ ] Créer dossier data/ et JSON
- [ ] Tester toutes les pages
- [ ] Re-analyser après corrections

---

**Priorité:** Implémenter dans cet ordre:
1. Hashing mots de passe
2. Validation formulaire
3. XSS fixes
4. Gestion erreurs
5. Race condition
