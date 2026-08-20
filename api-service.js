/**
 * ROYAL BIBLE - API SERVICE
 * Gestion des appels API Bible avec cache intelligent et fallback
 */

class BibleAPIService {
  constructor() {
    this.baseUrl = 'https://api.scripture.api.bible/v1';
    this.cache = new Map();
    this.localData = {};
    this.cacheExpiry = 7 * 24 * 60 * 60 * 1000; // 7 jours
    this.isOnline = navigator.onLine;
    this.apiAvailable = true;
    this.lastSearchWasOffline = false;
    
    // Écouter les changements de connectivité
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('✅ Connexion Internet rétablie');
    });
    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('⚠️ Mode hors ligne activé');
    });
  }

  /**
   * Mapping des Bible IDs - À mettre à jour avec les vrais IDs
   * Récupérer de https://api.scripture.api.bible/v1/bibles
   */
  static BIBLES = {
    'fr': 'de4e12af7f28f599-02', // Bible Française (à vérifier)
    'ht': 'f72217b9203bb6bf-06'  // Bible Haïtienne (à vérifier)
  };

  /**
   * Récupère tous les livres de la Bible
   */
  async getBooks(lang = 'fr') {
    try {
      const cacheKey = `books_${lang}`;
      const cached = this.getFromCache(cacheKey);
      
      if (cached) {
        console.log(`📚 Livres chargés du cache (${lang})`);
        return cached;
      }

      if (!this.isOnline || !await this.hasLocalBible(lang)) {
        return this.getFallbackBooks(lang);
      }

      const bibleId = BibleAPIService.BIBLES[lang];
      const data = await this.fetchJson(
        `${this.baseUrl}/bibles/${bibleId}/books`,
        { signal: AbortSignal.timeout(5000) }
      );

      if (!data || !Array.isArray(data.data) || data.data.length === 0) {
        return this.getFallbackBooks(lang);
      }

      const books = data.data.map(book => ({
        id: book.id,
        name: book.name,
        abbreviation: book.abbreviation,
        testament: this.getTestament(book.name),
        chaptersCount: book.numberOfChapters
      }));

      this.setCache(cacheKey, books);
      console.log(`✅ ${books.length} livres chargés depuis l'API (${lang})`);
      return books;

    } catch (error) {
      console.error('❌ Erreur chargement livres:', error);
      return this.getFallbackBooks(lang);
    }
  }

  /**
   * Récupère les chapitres d'un livre
   */
  async getChapters(bookId, lang = 'fr') {
    try {
      const cacheKey = `chapters_${bookId}_${lang}`;
      const cached = this.getFromCache(cacheKey);
      
      if (cached) {
        return cached;
      }

      if (!this.isOnline || !await this.hasLocalBible(lang)) {
        return this.generateChapterList(bookId);
      }

      const bibleId = BibleAPIService.BIBLES[lang];
      const data = await this.fetchJson(
        `${this.baseUrl}/bibles/${bibleId}/books/${bookId}/chapters`,
        { signal: AbortSignal.timeout(5000) }
      );

      if (!data || !Array.isArray(data.data) || data.data.length === 0) {
        return this.generateChapterList(bookId);
      }
      const chapters = data.data.map(ch => ({
        id: ch.id,
        number: parseInt(ch.number),
        reference: ch.reference
      }));

      this.setCache(cacheKey, chapters);
      return chapters;

    } catch (error) {
      console.error('❌ Erreur chargement chapitres:', error);
      return this.generateChapterList(bookId);
    }
  }

  /**
   * Récupère les versets d'un chapitre
   */
  async getVerses(chapterId, lang = 'fr') {
    try {
      const cacheKey = `verses_${chapterId}_${lang}`;
      const cached = this.getFromCache(cacheKey);
      
      if (cached) {
        return cached;
      }

      if (!this.isOnline || !await this.hasLocalBible(lang)) {
        return await this.getVersesFromLocal(chapterId, lang);
      }

      const bibleId = BibleAPIService.BIBLES[lang];
      const data = await this.fetchJson(
        `${this.baseUrl}/bibles/${bibleId}/chapters/${chapterId}/verses`,
        { signal: AbortSignal.timeout(5000) }
      );

      if (!data || !Array.isArray(data.data) || data.data.length === 0) {
        return await this.getVersesFromLocal(chapterId, lang);
      }
      const verses = data.data.map(v => {
        const parsed = this.parseReference(v.reference);
        const displayBook = lang === 'fr' ? (BOOK_NAMES_EN_TO_FR[parsed.book] || parsed.book) : parsed.book;
        return {
          id: v.id,
          bookId: v.bookId,
          chapterId: v.chapterId,
          verseNumber: parseInt(v.verseRange),
          text: v.content,
          reference: v.reference,
          book: displayBook,
          chapter: parsed.chapter,
          verse: parsed.verse
        };
      });

      this.setCache(cacheKey, verses);
      return verses;

    } catch (error) {
      console.error('❌ Erreur chargement versets:', error);
      return [];
    }
  }

  /**
   * Recherche des versets
   */
  async searchVerses(query, lang = 'fr') {
    if (!query || query.length < 2) {
      return [];
    }

    try {
      if (!this.isOnline || !this.apiAvailable) {
        this.lastSearchWasOffline = true;
        return this.searchFallback(query, lang);
      }

      const bibleId = BibleAPIService.BIBLES[lang];
      const data = await this.fetchJson(
        `${this.baseUrl}/bibles/${bibleId}/search?query=${encodeURIComponent(query)}`,
        { signal: AbortSignal.timeout(5000) }
      );

      if (!data || !Array.isArray(data.verses) || data.verses.length === 0) {
        this.lastSearchWasOffline = true;
        return this.searchFallback(query, lang);
      }

      // Limiter à 50 résultats
      const results = data.verses.slice(0, 50).map(v => {
        const parsed = this.parseReference(v.reference);
        const displayBook = lang === 'fr' ? (BOOK_NAMES_EN_TO_FR[parsed.book] || parsed.book) : parsed.book;
        return {
          id: v.id,
          bookId: v.bookId,
          chapterId: v.chapterId,
          verseNumber: v.verseRange,
          text: v.content,
          reference: v.reference,
          book: displayBook,
          chapter: parsed.chapter,
          verse: parsed.verse
        };
      });

      this.lastSearchWasOffline = false;
      return results;

    } catch (error) {
      console.error('❌ Erreur recherche:', error);
      this.lastSearchWasOffline = true;
      return await this.searchFallback(query, lang);
    }
  }

  /**
   * Récupère verset aléatoire du jour
   */
  async getVerseOfDay(lang = 'fr') {
    try {
      const books = await this.getBooks(lang);
      if (books.length === 0) return null;

      // Sélectionner un livre aléatoire
      const randomBook = books[Math.floor(Math.random() * books.length)];
      
      if (!this.isOnline || !this.apiAvailable) {
        return await this.getRandomVerseFromLocal(lang);
      }

      // Sélectionner un chapitre aléatoire
      const chapters = await this.getChapters(randomBook.id, lang);
      if (chapters.length === 0) {
        return await this.getRandomVerseFromLocal(lang);
      }

      const randomChapter = chapters[Math.floor(Math.random() * chapters.length)];
      
      // Récupérer les versets
      const verses = await this.getVerses(randomChapter.id, lang);
      if (verses.length === 0) return null;

      // Sélectionner un verset aléatoire
      const randomVerse = verses[Math.floor(Math.random() * verses.length)];
      
      return randomVerse;

    } catch (error) {
      console.error('❌ Erreur verset du jour:', error);
      return null;
    }
  }

  /**
   * ========== CACHE MANAGEMENT ==========
   */

  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
    // Persister dans localStorage aussi
    try {
      localStorage.setItem('bible_cache_' + key, JSON.stringify({
        data,
        timestamp: Date.now()
      }));
    } catch (e) {
      console.warn('localStorage plein, cache en mémoire seulement');
    }
  }

  getFromCache(key) {
    // Vérifier cache mémoire
    const cached = this.cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }

    // Vérifier localStorage
    try {
      const stored = localStorage.getItem('bible_cache_' + key);
      if (stored) {
        const { data, timestamp } = JSON.parse(stored);
        if (Date.now() - timestamp < this.cacheExpiry) {
          this.cache.set(key, { data, timestamp });
          return data;
        } else {
          localStorage.removeItem('bible_cache_' + key);
        }
      }
    } catch (e) {}

    return null;
  }

  clearCache() {
    this.cache.clear();
    // Nettoyer localStorage aussi
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('bible_cache_')) {
        localStorage.removeItem(key);
      }
    }
    console.log('🗑️ Cache nettoyé');
  }

  clearOldCache() {
    const now = Date.now();
    const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 jours

    // Mémoire
    for (let [key, value] of this.cache.entries()) {
      if (now - value.timestamp > maxAge) {
        this.cache.delete(key);
      }
    }

    // localStorage
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key.startsWith('bible_cache_')) {
          const item = JSON.parse(localStorage.getItem(key));
          if (now - item.timestamp > maxAge) {
            localStorage.removeItem(key);
          }
        }
      }
    } catch (e) {}

    console.log('🧹 Ancien cache nettoyé');
  }

  async loadLocalBibleData(lang = 'fr') {
    if (this.localData[lang]) {
      return this.localData[lang];
    }

    const file = lang === 'ht' ? 'data/bible_ht.json' : 'data/bible_fr.json';

    try {
      const response = await fetch(file);
      if (!response.ok) {
        throw new Error(`Impossible de charger le fichier local: ${file}`);
      }

      const data = await response.json();
      this.localData[lang] = data;
      return data;
    } catch (error) {
      console.error('❌ Erreur chargement local Bible:', error);
      return null;
    }
  }

  async hasLocalBible(lang = 'fr') {
    const data = await this.loadLocalBibleData(lang);
    return Boolean(data && Array.isArray(data.books));
  }

  async fetchJson(url, options = {}) {
    if (!this.isOnline) {
      return null;
    }

    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        console.warn(`API inaccessible (${response.status}). Fallback local activé.`);
        this.apiAvailable = false;
        return null;
      }
      return await response.json();
    } catch (error) {
      console.warn('API fetch error, fallback local activé:', error);
      this.apiAvailable = false;
      return null;
    }
  }

  flattenBibleData(data) {
    if (!data || !Array.isArray(data.books)) {
      return [];
    }

    const verses = [];
    for (const book of data.books) {
      if (!Array.isArray(book.chapters)) continue;

        const bookNameFr = BOOK_NAMES_EN_TO_FR[book.name] || book.name;
      const bookConfig = Object.values(BIBLE_CONFIG.books).find(
        b => b && b.name && b.name.toLowerCase() === bookNameFr.toLowerCase()
      );
      const abbreviation = bookConfig?.abbr || bookConfig?.abbreviation || '';

      for (const chapter of book.chapters) {
        if (!Array.isArray(chapter.verses)) continue;
        for (const verse of chapter.verses) {
          verses.push({
            book: book.name,
            bookNameFr,
            abbreviation,
            chapter: chapter.chapter,
            verse: verse.verse,
            text: verse.text || '',
            reference: `${book.name} ${chapter.chapter}:${verse.verse}`
          });
        }
      }
    }
    return verses;
  }

  async getRandomVerseFromLocal(lang = 'fr') {
    try {
      const data = await this.loadLocalBibleData(lang);
      if (!data) return null;

      const allVerses = this.flattenBibleData(data);
      if (allVerses.length === 0) return null;

      return allVerses[Math.floor(Math.random() * allVerses.length)];
    } catch (error) {
      console.error('❌ Erreur verset aléatoire local:', error);
      return null;
    }
  }

  async getVersesFromLocal(chapterId, lang = 'fr') {
    try {
      const data = await this.loadLocalBibleData(lang);
      if (!data) return [];

      const chapterParts = chapterId.split('_');
      const chapterNumber = chapterParts[chapterParts.length - 1];
      const bookCode = chapterParts.slice(0, -1).join('_');
      let targetBookName = BOOK_NAMES_FR_TO_EN[bookCode] || bookCode;

      if (!targetBookName) {
        const bookEntry = BIBLE_CONFIG.books[bookCode];
        if (bookEntry) {
          targetBookName = BOOK_NAMES_FR_TO_EN[bookEntry.name] || bookEntry.name;
        }
      }
      if (!targetBookName) return [];

      const bookData = data.books.find(b => b.name.toLowerCase() === targetBookName.toLowerCase());
      if (!bookData) return [];

      const chapterData = bookData.chapters.find(ch => ch.chapter == chapterNumber);
      if (!chapterData || !Array.isArray(chapterData.verses)) return [];

      return chapterData.verses.map(v => ({
        id: `${targetBookName}_${chapterNumber}_${v.verse}`,
        book: targetBookName,
        chapter: chapterNumber,
        verse: v.verse,
        text: v.text || '',
        reference: `${targetBookName} ${chapterNumber}:${v.verse}`
      }));
    } catch (error) {
      console.error('❌ Erreur lecture chapitre local:', error);
      return [];
    }
  }

  parseReference(reference) {
    const result = { book: '', chapter: null, verse: null };
    if (!reference || typeof reference !== 'string') {
      return result;
    }

    const lastSpaceIndex = reference.lastIndexOf(' ');
    if (lastSpaceIndex < 0) {
      return result;
    }

    result.book = reference.slice(0, lastSpaceIndex).trim();
    const location = reference.slice(lastSpaceIndex + 1).trim();
    const [chapterStr, verseStr] = location.split(':');
    result.chapter = parseInt(chapterStr, 10) || null;
    result.verse = verseStr ? parseInt(verseStr.split('-')[0], 10) : null;
    return result;
  }

  async searchFallback(query, lang = 'fr') {
    console.log('📖 Recherche en mode offline');
    const data = await this.loadLocalBibleData(lang);
    if (!data) return [];

    const normalizedQuery = query.trim().toLowerCase();
    const tokens = normalizedQuery
      .split(/[^a-z0-9éèêëàâîïôùûçœæ]+/i)
      .filter(Boolean);

    const allVerses = this.flattenBibleData(data);

    const findBookMatch = (text) => {
      const trimmed = text.trim().toLowerCase();
      const books = Object.entries(BIBLE_CONFIG.books)
        .filter(([code, book]) => book && typeof book.name === 'string')
        .map(([code, book]) => ({
          code,
          nameFr: book.name.toLowerCase(),
          nameEn: (BOOK_NAMES_FR_TO_EN[book.name] || book.name).toLowerCase(),
          abbreviation: (book.abbr || book.abbreviation || '').toLowerCase()
        }));

      return books.find(book =>
        book.nameFr === trimmed ||
        book.nameEn === trimmed ||
        book.abbreviation === trimmed ||
        book.code.toLowerCase() === trimmed
      );
    };

    const exactBookMatch = findBookMatch(normalizedQuery);

    const bookChapterRegex = /^(.*?)(?:\s+chapitre|\s+chapter)?\s+(\d+)(?::(\d+))?$/i;
    const bookChapterMatch = normalizedQuery.match(bookChapterRegex);
    let bookSearch = null;
    let chapterNumber = null;
    let verseNumber = null;

    if (bookChapterMatch) {
      const rawBookQuery = bookChapterMatch[1].trim();
      chapterNumber = bookChapterMatch[2];
      verseNumber = bookChapterMatch[3];
      bookSearch = findBookMatch(rawBookQuery);
    }

    if (!bookSearch && exactBookMatch) {
      bookSearch = exactBookMatch;
    }

    if (bookSearch) {
      const bookName = bookSearch.nameEn;
      const bookVerses = allVerses.filter(v => v.book.toLowerCase() === bookName.toLowerCase());

      if (chapterNumber && verseNumber) {
        return bookVerses.filter(v =>
          String(v.chapter) === chapterNumber && String(v.verse) === verseNumber
        ).map(v => ({
          id: `${v.book}_${v.chapter}_${v.verse}`,
          book: BOOK_NAMES_EN_TO_FR[v.book] || v.book,
          chapter: v.chapter,
          verse: v.verse,
          text: v.text,
          reference: `${BOOK_NAMES_EN_TO_FR[v.book] || v.book} ${v.chapter}:${v.verse}`
        }));
      }

      if (chapterNumber) {
        return bookVerses.filter(v => String(v.chapter) === chapterNumber).map(v => ({
          id: `${v.book}_${v.chapter}_${v.verse}`,
          book: BOOK_NAMES_EN_TO_FR[v.book] || v.book,
          chapter: v.chapter,
          verse: v.verse,
          text: v.text,
          reference: `${BOOK_NAMES_EN_TO_FR[v.book] || v.book} ${v.chapter}:${v.verse}`
        }));
      }

      return bookVerses.map(v => ({
        id: `${v.book}_${v.chapter}_${v.verse}`,
        book: BOOK_NAMES_EN_TO_FR[v.book] || v.book,
        chapter: v.chapter,
        verse: v.verse,
        text: v.text,
        reference: `${BOOK_NAMES_EN_TO_FR[v.book] || v.book} ${v.chapter}:${v.verse}`
      }));
    }

    const results = allVerses.filter(v => {
      const bookNameFr = BOOK_NAMES_EN_TO_FR[v.book] || v.book;
      const abbreviation = v.abbreviation || '';
      const searchable = [
        v.text,
        v.book,
        bookNameFr,
        abbreviation,
        `${v.chapter}:${v.verse}`,
        `chapitre ${v.chapter}`,
        v.reference || ''
      ].join(' ').toLowerCase();

      if (searchable.includes(normalizedQuery)) {
        return true;
      }

      return tokens.every(token => searchable.includes(token));
    }).slice(0, 200);

    return results.map(v => {
      const bookNameFr = BOOK_NAMES_EN_TO_FR[v.book] || v.book;
      return {
        id: `${v.book}_${v.chapter}_${v.verse}`,
        book: bookNameFr,
        chapter: v.chapter,
        verse: v.verse,
        text: v.text,
        reference: `${bookNameFr} ${v.chapter}:${v.verse}`
      };
    });
  }

  /**
   * ========== FALLBACK & HELPERS ==========
   */

  getTestament(bookName) {
    const oldTestament = ['Genèse', 'Exode', 'Lévitique', 'Nombres', 'Deutéronome', 
      'Josué', 'Juges', 'Ruth', 'Samuel', 'Rois', 'Chroniques', 'Esdras', 'Néhémie',
      'Esther', 'Job', 'Psaumes', 'Proverbes', 'Ecclésiaste', 'Ésaïe', 'Jérémie',
      'Lamentations', 'Ézéchiel', 'Daniel', 'Osée', 'Joël', 'Amos', 'Abdias', 'Jonas',
      'Michée', 'Nahum', 'Habakuk', 'Sophonie', 'Aggée', 'Zacharie', 'Malachie'];
    
    return oldTestament.some(b => bookName.includes(b)) ? 'old' : 'new';
  }

  getFallbackBooks(lang = 'fr') {
    const books = {
      'fr': [
        { id: 'GEN', name: 'Genèse', abbreviation: 'Gn', testament: 'old', chaptersCount: 50 },
        { id: 'EXO', name: 'Exode', abbreviation: 'Ex', testament: 'old', chaptersCount: 40 },
        { id: 'LEV', name: 'Lévitique', abbreviation: 'Lv', testament: 'old', chaptersCount: 27 },
        { id: 'NUM', name: 'Nombres', abbreviation: 'Nb', testament: 'old', chaptersCount: 36 },
        { id: 'DEU', name: 'Deutéronome', abbreviation: 'Dt', testament: 'old', chaptersCount: 34 },
        { id: 'JOS', name: 'Josué', abbreviation: 'Jos', testament: 'old', chaptersCount: 24 },
        { id: 'JUG', name: 'Juges', abbreviation: 'Jg', testament: 'old', chaptersCount: 21 },
        { id: 'RUT', name: 'Ruth', abbreviation: 'Rt', testament: 'old', chaptersCount: 4 },
        { id: '1SA', name: '1 Samuel', abbreviation: '1 S', testament: 'old', chaptersCount: 31 },
        { id: '2SA', name: '2 Samuel', abbreviation: '2 S', testament: 'old', chaptersCount: 24 },
        { id: '1KI', name: '1 Rois', abbreviation: '1 R', testament: 'old', chaptersCount: 22 },
        { id: '2KI', name: '2 Rois', abbreviation: '2 R', testament: 'old', chaptersCount: 25 },
        { id: '1CH', name: '1 Chroniques', abbreviation: '1 Ch', testament: 'old', chaptersCount: 29 },
        { id: '2CH', name: '2 Chroniques', abbreviation: '2 Ch', testament: 'old', chaptersCount: 36 },
        { id: 'EZR', name: 'Esdras', abbreviation: 'Esd', testament: 'old', chaptersCount: 10 },
        { id: 'NEH', name: 'Néhémie', abbreviation: 'Né', testament: 'old', chaptersCount: 13 },
        { id: 'EST', name: 'Esther', abbreviation: 'Est', testament: 'old', chaptersCount: 10 },
        { id: 'JOB', name: 'Job', abbreviation: 'Jb', testament: 'old', chaptersCount: 42 },
        { id: 'PSA', name: 'Psaumes', abbreviation: 'Ps', testament: 'old', chaptersCount: 150 },
        { id: 'PRO', name: 'Proverbes', abbreviation: 'Pr', testament: 'old', chaptersCount: 31 },
        { id: 'ECC', name: 'Ecclésiaste', abbreviation: 'Ec', testament: 'old', chaptersCount: 12 },
        { id: 'SNG', name: 'Cantique des cantiques', abbreviation: 'Ct', testament: 'old', chaptersCount: 8 },
        { id: 'ISA', name: 'Ésaïe', abbreviation: 'Es', testament: 'old', chaptersCount: 66 },
        { id: 'JER', name: 'Jérémie', abbreviation: 'Jr', testament: 'old', chaptersCount: 52 },
        { id: 'LAM', name: 'Lamentations', abbreviation: 'Lm', testament: 'old', chaptersCount: 5 },
        { id: 'EZK', name: 'Ézéchiel', abbreviation: 'Ez', testament: 'old', chaptersCount: 48 },
        { id: 'DAN', name: 'Daniel', abbreviation: 'Dn', testament: 'old', chaptersCount: 12 },
        { id: 'HOS', name: 'Osée', abbreviation: 'Os', testament: 'old', chaptersCount: 14 },
        { id: 'JOL', name: 'Joël', abbreviation: 'Jl', testament: 'old', chaptersCount: 3 },
        { id: 'AMO', name: 'Amos', abbreviation: 'Am', testament: 'old', chaptersCount: 9 },
        { id: 'OBA', name: 'Abdias', abbreviation: 'Abd', testament: 'old', chaptersCount: 1 },
        { id: 'JON', name: 'Jonas', abbreviation: 'Jon', testament: 'old', chaptersCount: 4 },
        { id: 'MIC', name: 'Michée', abbreviation: 'Mi', testament: 'old', chaptersCount: 7 },
        { id: 'NAH', name: 'Nahum', abbreviation: 'Na', testament: 'old', chaptersCount: 3 },
        { id: 'HAB', name: 'Habakuk', abbreviation: 'Hab', testament: 'old', chaptersCount: 3 },
        { id: 'ZEP', name: 'Sophonie', abbreviation: 'Sop', testament: 'old', chaptersCount: 3 },
        { id: 'HAG', name: 'Aggée', abbreviation: 'Ag', testament: 'old', chaptersCount: 2 },
        { id: 'ZEC', name: 'Zacharie', abbreviation: 'Za', testament: 'old', chaptersCount: 14 },
        { id: 'MAL', name: 'Malachie', abbreviation: 'Ml', testament: 'old', chaptersCount: 4 },
        
        // Nouveau Testament
        { id: 'MAT', name: 'Matthieu', abbreviation: 'Mt', testament: 'new', chaptersCount: 28 },
        { id: 'MRK', name: 'Marc', abbreviation: 'Mc', testament: 'new', chaptersCount: 16 },
        { id: 'LUK', name: 'Luc', abbreviation: 'Lc', testament: 'new', chaptersCount: 24 },
        { id: 'JHN', name: 'Jean', abbreviation: 'Jn', testament: 'new', chaptersCount: 21 },
        { id: 'ACT', name: 'Actes', abbreviation: 'Ac', testament: 'new', chaptersCount: 28 },
        { id: 'ROM', name: 'Romains', abbreviation: 'Rm', testament: 'new', chaptersCount: 16 },
        { id: '1CO', name: '1 Corinthiens', abbreviation: '1 Co', testament: 'new', chaptersCount: 16 },
        { id: '2CO', name: '2 Corinthiens', abbreviation: '2 Co', testament: 'new', chaptersCount: 13 },
        { id: 'GAL', name: 'Galates', abbreviation: 'Ga', testament: 'new', chaptersCount: 6 },
        { id: 'EPH', name: 'Éphésiens', abbreviation: 'Ep', testament: 'new', chaptersCount: 6 },
        { id: 'PHP', name: 'Philippiens', abbreviation: 'Ph', testament: 'new', chaptersCount: 4 },
        { id: 'COL', name: 'Colossiens', abbreviation: 'Col', testament: 'new', chaptersCount: 4 },
        { id: '1TH', name: '1 Thessaloniciens', abbreviation: '1 Th', testament: 'new', chaptersCount: 5 },
        { id: '2TH', name: '2 Thessaloniciens', abbreviation: '2 Th', testament: 'new', chaptersCount: 3 },
        { id: '1TI', name: '1 Timothée', abbreviation: '1 Tm', testament: 'new', chaptersCount: 6 },
        { id: '2TI', name: '2 Timothée', abbreviation: '2 Tm', testament: 'new', chaptersCount: 4 },
        { id: 'TIT', name: 'Tite', abbreviation: 'Tt', testament: 'new', chaptersCount: 3 },
        { id: 'PHM', name: 'Philémon', abbreviation: 'Phm', testament: 'new', chaptersCount: 1 },
        { id: 'HEB', name: 'Hébreux', abbreviation: 'He', testament: 'new', chaptersCount: 13 },
        { id: 'JAS', name: 'Jacques', abbreviation: 'Jc', testament: 'new', chaptersCount: 5 },
        { id: '1PE', name: '1 Pierre', abbreviation: '1 P', testament: 'new', chaptersCount: 5 },
        { id: '2PE', name: '2 Pierre', abbreviation: '2 P', testament: 'new', chaptersCount: 3 },
        { id: '1JN', name: '1 Jean', abbreviation: '1 Jn', testament: 'new', chaptersCount: 5 },
        { id: '2JN', name: '2 Jean', abbreviation: '2 Jn', testament: 'new', chaptersCount: 1 },
        { id: '3JN', name: '3 Jean', abbreviation: '3 Jn', testament: 'new', chaptersCount: 1 },
        { id: 'JUD', name: 'Jude', abbreviation: 'Jd', testament: 'new', chaptersCount: 1 },
        { id: 'REV', name: 'Apocalypse', abbreviation: 'Ap', testament: 'new', chaptersCount: 22 }
      ]
    };
    
    return books[lang] || books['fr'];
  }

  generateChapterList(bookId) {
    const bookChapters = {
      'GEN': 50, 'EXO': 40, 'LEV': 27, 'NUM': 36, 'DEU': 34,
      'JOS': 24, 'JUG': 21, 'RUT': 4, '1SA': 31, '2SA': 24,
      '1KI': 22, '2KI': 25, '1CH': 29, '2CH': 36, 'EZR': 10,
      'NEH': 13, 'EST': 10, 'JOB': 42, 'PSA': 150, 'PRO': 31,
      'ECC': 12, 'SNG': 8, 'ISA': 66, 'JER': 52, 'LAM': 5,
      'EZK': 48, 'DAN': 12, 'HOS': 14, 'JOL': 3, 'AMO': 9,
      'OBA': 1, 'JON': 4, 'MIC': 7, 'NAH': 3, 'HAB': 3,
      'ZEP': 3, 'HAG': 2, 'ZEC': 14, 'MAL': 4, 'MAT': 28,
      'MRK': 16, 'LUK': 24, 'JHN': 21, 'ACT': 28, 'ROM': 16,
      '1CO': 16, '2CO': 13, 'GAL': 6, 'EPH': 6, 'PHP': 4,
      'COL': 4, '1TH': 5, '2TH': 3, '1TI': 6, '2TI': 4,
      'TIT': 3, 'PHM': 1, 'HEB': 13, 'JAS': 5, '1PE': 5,
      '2PE': 3, '1JN': 5, '2JN': 1, '3JN': 1, 'JUD': 1, 'REV': 22
    };

    const count = bookChapters[bookId] || 1;
    const chapters = [];
    for (let i = 1; i <= count; i++) {
      chapters.push({
        id: `${bookId}_${i}`,
        number: i,
        reference: `Chapitre ${i}`
      });
    }
    return chapters;
  }
}

// Instance globale
const bibleAPI = new BibleAPIService();

// Nettoyer le cache au démarrage de l'app
document.addEventListener('DOMContentLoaded', () => {
  bibleAPI.clearOldCache();
});

// Nettoyer les anciens caches toutes les heures
setInterval(() => {
  bibleAPI.clearOldCache();
}, 60 * 60 * 1000);
