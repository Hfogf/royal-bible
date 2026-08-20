// ✅ NOTES PAGE - VERSION CORRIGÉE

const title = document.getElementById("title");
const content = document.getElementById("content");
const addBtn = document.getElementById("add");
const list = document.getElementById("list");

const user = localStorage.getItem("currentUser");

function render() {
  list.innerHTML = "";

  try {
    if (!user) {
      list.innerHTML = "<p style='padding:20px; color: var(--warning);'>Connectez-vous pour ajouter des notes</p>";
      return;
    }

    // ✅ Charger depuis dataManager
    const notes = dataManager.getNotes(user) || [];

    if (notes.length === 0) {
      list.innerHTML = "<p style='padding:20px'>Aucune note 📝</p>";
      return;
    }

    // ✅ Afficher les notes triées par date (plus récent d'abord)
    notes.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach((n) => {
      const div = document.createElement("div");
      div.classList.add("note", "card");

      const date = new Date(n.date).toLocaleDateString(
        localStorage.getItem("lang") === "ht" ? "ht-HT" : "fr-FR"
      );

      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: start;">
          <div>
            <h3>${Utils.escapeHtml(n.verse || 'Note générale')}</h3>
            <small style="color: var(--text-secondary);">📅 ${date}</small>
          </div>
          <button class="delete btn btn-small">❌</button>
        </div>
        <p style="margin-top: 10px;">${Utils.escapeHtml(n.content)}</p>
      `;

      div.querySelector(".delete").onclick = () => {
        dataManager.removeNote(user, n.id);
        render();
        Utils.showToast("Note supprimée", "info");
      };

      list.appendChild(div);
    });

  } catch (error) {
    console.error("Error loading notes:", error);
    list.innerHTML = `<p style="color: var(--error);">Erreur: ${error.message}</p>`;
  }
}

render();

// ✅ Ajouter une nouvelle note
addBtn.onclick = () => {
  if (!user) {
    Utils.showToast("Connectez-vous pour ajouter une note", "info");
    return;
  }

  const noteTitle = title.value.trim() || "Note sans titre";
  const noteContent = content.value.trim();

  if (!noteContent) {
    Utils.showToast("La note ne peut pas être vide", "warning");
    return;
  }

  try {
    dataManager.addNote(user, noteTitle, noteContent);
    
    // ✅ Réinitialiser le formulaire
    title.value = "";
    content.value = "";
    
    Utils.showToast("Note ajoutée ✅", "success");
    render();

  } catch (error) {
    console.error("Error adding note:", error);
    Utils.showToast("Erreur: " + error.message, "error");
  }
};