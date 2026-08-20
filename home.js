// ✅ HOME PAGE - VERSION CORRIGÉE

const user = localStorage.getItem("currentUser");
const isGuest = localStorage.getItem("guest") === "true";

// ✅ Afficher l'utilisateur
if (user && !isGuest) {
  const userData = dataManager.getUserData(user);
  if (userData) {
    document.getElementById("username").textContent = userData.name; // ✅ textContent au lieu de innerHTML
  }
} else {
  document.getElementById("username").textContent = "Invité"; // ✅ textContent
}

// ✅ Charger verset du jour
async function loadVerseOfDay() {
  try {
    const lang = localStorage.getItem("lang") || "fr";
    const verse = await bibleAPI.getVerseOfDay(lang);
    
    if (verse) {
      // ✅ Utiliser textContent pour éviter XSS
      document.getElementById("verse").textContent = verse.text;
      document.getElementById("reference").textContent = verse.reference;
    } else {
      throw new Error("Aucun verset trouvé");
    }
  } catch (error) {
    console.error('Error loading verse:', error);
    // ✅ Verset par défaut
    document.getElementById("verse").textContent = "Dieu est notre refuge et notre force.";
    document.getElementById("reference").textContent = "Psaume 46:1";
  }
}

// ✅ Charger le verset du jour au démarrage
loadVerseOfDay();

// ✅ Recherche avec gestion erreurs
document.getElementById("searchBox").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const query = e.target.value.trim();
    if (query) {
      window.location = "search.html?q=" + encodeURIComponent(query);
    }
  }
});