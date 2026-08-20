const fs = require('fs');
const path = require('path');
const root = process.cwd();
const file = path.join(root, 'data', 'bible_fr.json');
const bible = JSON.parse(fs.readFileSync(file, 'utf8'));
const errors = [];
for (const book of bible.books || []) {
  const name = book.name || '<sans nom>';
  if (!Array.isArray(book.chapters)) {
    errors.push(`${name}: chapitres manquants ou invalides`);
    continue;
  }
  for (const chapter of book.chapters) {
    const chap = chapter.chapter;
    if (typeof chap === 'undefined') {
      errors.push(`${name}: chapitre sans numéro`);
      continue;
    }
    if (!Array.isArray(chapter.verses)) {
      errors.push(`${name} ${chap}: versets manquants ou invalides`);
      continue;
    }
    let expected = 1;
    for (const verse of chapter.verses) {
      const n = Number(verse.verse);
      if (Number.isNaN(n)) {
        errors.push(`${name} ${chap}: numéro de verset invalide ${verse.verse}`);
        break;
      }
      if (n !== expected) {
        errors.push(`${name} ${chap}: attendu ${expected}, trouvé ${n}`);
        expected = n + 1;
      } else {
        expected++;
      }
      if (typeof verse.text !== 'string' || !verse.text.trim()) {
        errors.push(`${name} ${chap}:${n} texte vide`);
      }
    }
  }
}
if (errors.length === 0) {
  console.log('✅ JSON intact: tous les chapitres et versets sont présents et ordonnés.');
} else {
  console.log(`⚠️ ${errors.length} problème(s) détecté(s)`);
  console.log(errors.slice(0, 200).join('\n'));
}
