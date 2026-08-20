// ✅ SEARCH PAGE - VERSION CORRIGÉE

const input = document.getElementById("input");
const results = document.getElementById("results");
const statusLabel = document.getElementById("searchStatus");

const lang = localStorage.getItem("lang") || "fr";

let searchTimeout;

// ✅ DEBOUNCE pour éviter trop d'appels API
function debounceSearch(callback, delay = 300) {
  return function (...args) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => callback.apply(this, args), delay);
  };
}

// ✅ Met à jour l'indicateur de mode de recherche
function updateSearchStatus() {
  if (!navigator.onLine) {
    statusLabel.textContent = 'Mode hors ligne : recherche locale activée';
    statusLabel.style.background = '#fff0d6';
    statusLabel.style.color = '#7a4f00';
  } else if (bibleAPI.lastSearchWasOffline) {
    statusLabel.textContent = 'Recherche locale activée (fallback API)';
    statusLabel.style.background = '#fff4e5';
    statusLabel.style.color = '#8a4b00';
  } else {
    statusLabel.textContent = 'Recherche en ligne activée';
    statusLabel.style.background = '#e8f0ff';
    statusLabel.style.color = '#0b3d91';
  }
}

// ✅ Fonction de recherche avec gestion erreurs
const performSearch = async (query) => {
  try {
    updateSearchStatus();
    results.innerHTML = '<div class="loading">🔍 Recherche...</div>';

    if (!query || query.length < 2) {
      results.innerHTML = "";
      return;
    }

    // ✅ Utiliser l'API ou fallback offline
    const filtered = await bibleAPI.searchVerses(query, lang);
    updateSearchStatus();

    if (!filtered || filtered.length === 0) {
      results.innerHTML = "<p style='padding:10px'>Aucun résultat trouvé pour: " + 
                          Utils.escapeHtml(query) + "</p>";
      return;
    }

    results.innerHTML = ""; // Clear loading

    // ✅ Afficher max 50 résultats
    filtered.slice(0, 50).forEach(v => {
      const div = document.createElement("div");
      div.classList.add("result");

      div.innerHTML = `
        <div class="ref">${Utils.escapeHtml(v.book || '')} ${v.chapter || ''}:${v.verse || ''}</div>
        <div>${Utils.escapeHtml(v.text || '')}</div>
      `;

      div.onclick = () => {
        localStorage.setItem("selectedBook", v.book);
        localStorage.setItem("selectedChapter", v.chapter);
        window.location = "verses.html";
      };

      results.appendChild(div);
    });

    // ✅ Afficher le nombre de résultats
    const count = Math.min(filtered.length, 50);
    results.insertAdjacentHTML('beforeend', 
      `<p style="text-align: center; margin-top: 10px; color: var(--text-secondary);">
        ${count} résultat${count > 1 ? 's' : ''} (sur ${filtered.length} total)
       </p>`);

  } catch (error) {
    console.error("Search error:", error);
    results.innerHTML = `<p style="padding:10px; color: var(--error);">
      ❌ Erreur: ${error.message}
    </p>`;
  }
};

// ✅ Cherche si l'URL contient un paramètre q
const urlParams = new URLSearchParams(window.location.search);
const initialQuery = urlParams.get('q') || '';
if (initialQuery) {
  input.value = initialQuery;
  performSearch(initialQuery);
}

// ✅ Ajouter event listener avec debounce
input.addEventListener("input", debounceSearch(function () {
  performSearch(this.value.trim());
}, 300));

// ✅ Montrer le statut de recherche dès le chargement
updateSearchStatus();
