// ✅ CHAPTERS PAGE - VERSION CORRIGÉE (66 LIVRES)

const rawBook = localStorage.getItem("selectedBook");
const book = BOOK_NAMES_EN_TO_FR[rawBook] || rawBook;

// ✅ Utiliser le config BIBLE_CONFIG pour les 66 livres
const bookData = Object.values(BIBLE_CONFIG.books).find(b => b && b.name === book);

if (!bookData) {
  document.getElementById("bookTitle").innerText = "❌ Livre non trouvé";
  document.getElementById("chapters").innerHTML = "<p>Le livre n'existe pas dans la Bible</p>";
} else {
  document.getElementById("bookTitle").innerText = "📖 " + book;

  const total = bookData.chapters;

  const container = document.getElementById("chapters");
  container.innerHTML = ""; // ✅ Clear previous content

  for (let i = 1; i <= total; i++) {
    const div = document.createElement("div");
    div.classList.add("chapter", "btn", "btn-primary");
    div.innerText = i;

    div.onclick = () => {
      localStorage.setItem("selectedChapter", i);
      window.location = "verses.html";
    };

    container.appendChild(div);
  }
}

