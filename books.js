
const lang = localStorage.getItem("lang") || "fr";

// ✅ Séparation OT et NT
const bibleBooks = Object.entries(BIBLE_CONFIG.books).map(([id, book]) => ({
  id,
  name: book.name,
  abbr: book.abbr || book.abbreviation || '',
  chapters: book.chapters,
  testament: book.testament
}));

const oldTestament = bibleBooks.filter((_, i) => i < 39);
const newTestament = bibleBooks.filter((_, i) => i >= 39);

function displayBooks(books, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  books.forEach((book) => {
    const div = document.createElement("div");
    div.classList.add("book");

    // ✅ Emoji biblique basé sur le livre
    let emoji = "📖";
    if (book.id === 'GEN' || book.id === 'EXO' || book.id === 'LEV' || book.id === 'NUM' || book.id === 'DEU') emoji = "✝️";
    if (['JOS','JUG','RUT','1SA','2SA','1KI','2KI','1CH','2CH','EZR','NEH','EST'].includes(book.id)) emoji = "📜";
    if (['JOB','PSA','PRO','ECC','SNG'].includes(book.id)) emoji = "🕯️";
    if (['ISA','JER','LAM','EZK','DAN','HOS','JOL','AMO','OBA','JON','MIC','NAH','HAB','ZEP','HAG','ZEC','MAL'].includes(book.id)) emoji = "⚠️";
    if (['MAT','MRK','LUK','JHN','ACT','ROM','1CO','2CO','GAL','EPH','PHP','COL','1TH','2TH','1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD','REV'].includes(book.id)) emoji = "✨";

    div.innerHTML = `
      <div class="icon">${emoji}</div>
      <h3>${book.name}</h3>
      <p>${book.chapters} chapitre${book.chapters > 1 ? "s" : ""}</p>
    `;

    div.onclick = () => {
      localStorage.setItem("selectedBook", book.name);
      window.location = "chapters.html";
    };

    container.appendChild(div);
  });
}

// ✅ Afficher les 2 testaments
try {
  displayBooks(oldTestament, "oldTestament");
  displayBooks(newTestament, "newTestament");
} catch (error) {
  console.error("Error displaying books:", error);
  document.getElementById("oldTestament").innerHTML = 
    `<p style="color: var(--error);">Erreur: ${error.message}</p>`;
}
