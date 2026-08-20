const params = new URLSearchParams(window.location.search);
const rawBook = localStorage.getItem("selectedBook") || params.get("book") || "";
const chapter = localStorage.getItem("selectedChapter") || params.get("chapter");
const lang = localStorage.getItem("lang") || "fr";

const lookupBook = BOOK_NAMES_FR_TO_EN[rawBook] || rawBook;
const displayBook = lang === 'fr' ? (BOOK_NAMES_EN_TO_FR[lookupBook] || lookupBook) : lookupBook;

const titleElement = document.getElementById("title");
const subtitleElement = document.getElementById("subtitle");

titleElement.innerText = rawBook ? "📖 " + displayBook : "📖 Lecture";
subtitleElement.innerText = chapter ? "Chapitre " + chapter : "Sélectionnez un chapitre";

if (!rawBook || !chapter) {
  const container = document.getElementById("verses");
  container.innerHTML = "<p style='padding:20px'>Sélectionnez un livre et un chapitre depuis la page Bible ou la Recherche.</p>";
  return;
}

const file = lang === "ht" ? "data/bible_ht.json" : "data/bible_fr.json";

fetch(file)
.then(res => res.json())
.then(data => {
  let bookData = Array.isArray(data.books)
    ? data.books.find(b => b.name.toLowerCase() === lookupBook.toLowerCase())
    : null;

  if (!bookData && Array.isArray(data.books)) {
    bookData = data.books.find(b => {
      const bookNameFr = BOOK_NAMES_EN_TO_FR[b.name] || b.name;
      return b.name.toLowerCase() === rawBook.toLowerCase() ||
             bookNameFr.toLowerCase() === rawBook.toLowerCase() ||
             b.name.toLowerCase() === lookupBook.toLowerCase();
    });
  }

  const chapterData = bookData && Array.isArray(bookData.chapters)
    ? bookData.chapters.find(ch => ch.chapter == chapter)
    : null;

  const filtered = chapterData && Array.isArray(chapterData.verses)
    ? chapterData.verses.map(v => ({
        book: displayBook,
        chapter,
        verse: v.verse,
        text: v.text || ''
      }))
    : [];

const container = document.getElementById("verses");

container.innerHTML = "";

if(filtered.length === 0){
container.innerHTML = "<p style='padding:20px'>Aucun verset trouvé.</p>";
return;
}

filtered.forEach(v => {

const div = document.createElement("div");
div.classList.add("verse");

div.innerHTML = `
<div class="verse-text">
<b>${v.verse}</b>. ${v.text}
</div>

<div class="actions">
<button class="btn fav">❤️</button>
<button class="btn copy">📋</button>
</div>
`;

div.querySelector(".fav").onclick = () => {

let favs = JSON.parse(localStorage.getItem("favorites") || "[]");

// ✅ CORRECTION: Éviter doublons (même verset ajouté plusieurs fois)
const exists = favs.some(f => f.verse === v.verse && f.chapter === v.chapter && f.book === v.book);
if (exists) {
  alert("Déjà dans les favoris ❤️");
  return;
}

favs.push(v);

localStorage.setItem("favorites", JSON.stringify(favs));

alert("Ajouté aux favoris ❤️");

};

div.querySelector(".copy").onclick = () => {

navigator.clipboard.writeText(v.text);

alert("Verset copié 📋");

};

container.appendChild(div);

});

// ✅ FIX RACE CONDITION: Enregistrer DANS le .then() (pas en dehors)
let read = JSON.parse(localStorage.getItem("readVerses") || "[]");

filtered.forEach(v => {

read.push(v);

localStorage.setItem("readVerses", JSON.stringify(read));

});

});