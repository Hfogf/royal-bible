// ✅ FAVORITES PAGE - VERSION CORRIGÉE (SANS DOUBLONS)

const list = document.getElementById("list");
const user = localStorage.getItem("currentUser");

function render() {
  list.innerHTML = "";

  try {
    // ✅ Charger depuis dataManager pour éviter doublons
    let favs = [];
    if (user) {
      favs = dataManager.getFavorites(user) || [];
    } else {
      favs = JSON.parse(localStorage.getItem("favorites") || "[]");
    }

    if (favs.length === 0) {
      list.innerHTML = "<p style='padding:20px'>Aucun favori ❤️</p>";
      return;
    }

    // ✅ Déduplication au cas où
    const uniqueFavs = [];
    const seen = new Set();

    favs.forEach(v => {
      const key = `${v.book}_${v.chapter}_${v.verse}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueFavs.push(v);
      }
    });

    // ✅ Afficher les favoris dédupliqués
    uniqueFavs.forEach((v, index) => {
      const div = document.createElement("div");
      div.classList.add("item", "card");

      div.innerHTML = `
        <div class="ref" style="font-weight: bold; color: var(--primary);">
          ${Utils.escapeHtml(v.book)} ${v.chapter}:${v.verse}
        </div>
        <div style="margin: 10px 0;">
          ${Utils.escapeHtml(v.text)}
        </div>
        <button class="delete btn btn-danger">❌ Supprimer</button>
      `;

      div.querySelector(".delete").onclick = () => {
        if (user) {
          dataManager.removeFavorite(user, v);
        } else {
          favs.splice(index, 1);
          localStorage.setItem("favorites", JSON.stringify(favs));
        }
        render();
        Utils.showToast("Supprimé des favoris", "info");
      };

      list.appendChild(div);
    });

  } catch (error) {
    console.error("Error loading favorites:", error);
    list.innerHTML = `<p style="color: var(--error);">Erreur: ${error.message}</p>`;
  }
}

render();