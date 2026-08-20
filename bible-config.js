/**
 * ROYAL BIBLE - CONFIGURATION CENTRALISÉE
 * Constantes, config, et utilitaires globaux
 */

const BIBLE_CONFIG = {
  // ========== VERSION & INFO ==========
  version: '2.0.0',
  appName: 'ROYAL BIBLE',
  tagline: 'La Parole de Dieu partout avec vous',
  
  // ========== API SETTINGS ==========
  api: {
    baseUrl: 'https://api.scripture.api.bible/v1',
    timeout: 5000,
    cacheExpiry: 7 * 24 * 60 * 60 * 1000, // 7 jours
    retryAttempts: 3,
    retryDelay: 1000
  },

  // ========== LANGUES SUPPORTÉES ==========
  languages: {
    'fr': {
      name: 'Français',
      flag: '🇫🇷',
      bibleId: 'de4e12af7f28f599-02',
      direction: 'ltr'
    },
    'ht': {
      name: 'Kreyòl Ayisyen',
      flag: '🇭🇹',
      bibleId: 'f72217b9203bb6bf-06',
      direction: 'ltr'
    }
    // À ajouter: en, es, pt, etc.
  },

  // ========== LIVRES DE LA BIBLE ==========
  books: {
    testament: {
      old: '📜 Ancien Testament',
      new: '✨ Nouveau Testament'
    },
    
    // Ancien Testament
    'GEN': { name: 'Genèse', abbr: 'Gn', chapters: 50, testament: 'old' },
    'EXO': { name: 'Exode', abbr: 'Ex', chapters: 40, testament: 'old' },
    'LEV': { name: 'Lévitique', abbr: 'Lv', chapters: 27, testament: 'old' },
    'NUM': { name: 'Nombres', abbr: 'Nb', chapters: 36, testament: 'old' },
    'DEU': { name: 'Deutéronome', abbr: 'Dt', chapters: 34, testament: 'old' },
    'JOS': { name: 'Josué', abbr: 'Jos', chapters: 24, testament: 'old' },
    'JUG': { name: 'Juges', abbr: 'Jg', chapters: 21, testament: 'old' },
    'RUT': { name: 'Ruth', abbr: 'Rt', chapters: 4, testament: 'old' },
    '1SA': { name: '1 Samuel', abbr: '1 S', chapters: 31, testament: 'old' },
    '2SA': { name: '2 Samuel', abbr: '2 S', chapters: 24, testament: 'old' },
    '1KI': { name: '1 Rois', abbr: '1 R', chapters: 22, testament: 'old' },
    '2KI': { name: '2 Rois', abbr: '2 R', chapters: 25, testament: 'old' },
    '1CH': { name: '1 Chroniques', abbr: '1 Ch', chapters: 29, testament: 'old' },
    '2CH': { name: '2 Chroniques', abbr: '2 Ch', chapters: 36, testament: 'old' },
    'EZR': { name: 'Esdras', abbr: 'Esd', chapters: 10, testament: 'old' },
    'NEH': { name: 'Néhémie', abbr: 'Né', chapters: 13, testament: 'old' },
    'EST': { name: 'Esther', abbr: 'Est', chapters: 10, testament: 'old' },
    'JOB': { name: 'Job', abbr: 'Jb', chapters: 42, testament: 'old' },
    'PSA': { name: 'Psaumes', abbr: 'Ps', chapters: 150, testament: 'old' },
    'PRO': { name: 'Proverbes', abbr: 'Pr', chapters: 31, testament: 'old' },
    'ECC': { name: 'Ecclésiaste', abbr: 'Ec', chapters: 12, testament: 'old' },
    'SNG': { name: 'Cantique des cantiques', abbr: 'Ct', chapters: 8, testament: 'old' },
    'ISA': { name: 'Ésaïe', abbr: 'Es', chapters: 66, testament: 'old' },
    'JER': { name: 'Jérémie', abbr: 'Jr', chapters: 52, testament: 'old' },
    'LAM': { name: 'Lamentations', abbr: 'Lm', chapters: 5, testament: 'old' },
    'EZK': { name: 'Ézéchiel', abbr: 'Ez', chapters: 48, testament: 'old' },
    'DAN': { name: 'Daniel', abbr: 'Dn', chapters: 12, testament: 'old' },
    'HOS': { name: 'Osée', abbr: 'Os', chapters: 14, testament: 'old' },
    'JOL': { name: 'Joël', abbr: 'Jl', chapters: 3, testament: 'old' },
    'AMO': { name: 'Amos', abbr: 'Am', chapters: 9, testament: 'old' },
    'OBA': { name: 'Abdias', abbr: 'Abd', chapters: 1, testament: 'old' },
    'JON': { name: 'Jonas', abbr: 'Jon', chapters: 4, testament: 'old' },
    'MIC': { name: 'Michée', abbr: 'Mi', chapters: 7, testament: 'old' },
    'NAH': { name: 'Nahum', abbr: 'Na', chapters: 3, testament: 'old' },
    'HAB': { name: 'Habakuk', abbr: 'Hab', chapters: 3, testament: 'old' },
    'ZEP': { name: 'Sophonie', abbr: 'Sop', chapters: 3, testament: 'old' },
    'HAG': { name: 'Aggée', abbr: 'Ag', chapters: 2, testament: 'old' },
    'ZEC': { name: 'Zacharie', abbr: 'Za', chapters: 14, testament: 'old' },
    'MAL': { name: 'Malachie', abbr: 'Ml', chapters: 4, testament: 'old' },

    // Nouveau Testament
    'MAT': { name: 'Matthieu', abbr: 'Mt', chapters: 28, testament: 'new' },
    'MRK': { name: 'Marc', abbr: 'Mc', chapters: 16, testament: 'new' },
    'LUK': { name: 'Luc', abbr: 'Lc', chapters: 24, testament: 'new' },
    'JHN': { name: 'Jean', abbr: 'Jn', chapters: 21, testament: 'new' },
    'ACT': { name: 'Actes', abbr: 'Ac', chapters: 28, testament: 'new' },
    'ROM': { name: 'Romains', abbr: 'Rm', chapters: 16, testament: 'new' },
    '1CO': { name: '1 Corinthiens', abbr: '1 Co', chapters: 16, testament: 'new' },
    '2CO': { name: '2 Corinthiens', abbr: '2 Co', chapters: 13, testament: 'new' },
    'GAL': { name: 'Galates', abbr: 'Ga', chapters: 6, testament: 'new' },
    'EPH': { name: 'Éphésiens', abbr: 'Ep', chapters: 6, testament: 'new' },
    'PHP': { name: 'Philippiens', abbr: 'Ph', chapters: 4, testament: 'new' },
    'COL': { name: 'Colossiens', abbr: 'Col', chapters: 4, testament: 'new' },
    '1TH': { name: '1 Thessaloniciens', abbr: '1 Th', chapters: 5, testament: 'new' },
    '2TH': { name: '2 Thessaloniciens', abbr: '2 Th', chapters: 3, testament: 'new' },
    '1TI': { name: '1 Timothée', abbr: '1 Tm', chapters: 6, testament: 'new' },
    '2TI': { name: '2 Timothée', abbr: '2 Tm', chapters: 4, testament: 'new' },
    'TIT': { name: 'Tite', abbr: 'Tt', chapters: 3, testament: 'new' },
    'PHM': { name: 'Philémon', abbr: 'Phm', chapters: 1, testament: 'new' },
    'HEB': { name: 'Hébreux', abbr: 'He', chapters: 13, testament: 'new' },
    'JAS': { name: 'Jacques', abbr: 'Jc', chapters: 5, testament: 'new' },
    '1PE': { name: '1 Pierre', abbr: '1 P', chapters: 5, testament: 'new' },
    '2PE': { name: '2 Pierre', abbr: '2 P', chapters: 3, testament: 'new' },
    '1JN': { name: '1 Jean', abbr: '1 Jn', chapters: 5, testament: 'new' },
    '2JN': { name: '2 Jean', abbr: '2 Jn', chapters: 1, testament: 'new' },
    '3JN': { name: '3 Jean', abbr: '3 Jn', chapters: 1, testament: 'new' },
    'JUD': { name: 'Jude', abbr: 'Jd', chapters: 1, testament: 'new' },
    'REV': { name: 'Apocalypse', abbr: 'Ap', chapters: 22, testament: 'new' }
  },

  // ========== VALIDATIONS ==========
  validation: {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    passwordMin: 8,
    nameMin: 2
  },

  // ========== UI SETTINGS ==========
  ui: {
    animationDuration: 200,
    toastDuration: 3000,
    debounceDelay: 300,
    loadingTimeout: 10000
  },

  // ========== MESSAGES ==========
  messages: {
    fr: {
      // Erreurs
      'error.email_exists': 'Cet email est déjà utilisé',
      'error.invalid_email': 'Email invalide',
      'error.weak_password': 'Le mot de passe doit avoir au moins 8 caractères',
      'error.password_mismatch': 'Les mots de passe ne correspondent pas',
      'error.user_not_found': 'Utilisateur introuvable',
      'error.wrong_password': 'Mot de passe incorrect',
      'error.network': 'Erreur réseau. Vérifiez votre connexion.',
      'error.api': 'Erreur API. Veuillez réessayer.',
      'error.offline': 'Mode hors ligne. Les données sont limitées.',
      
      // Succès
      'success.account_created': 'Compte créé avec succès',
      'success.logged_in': 'Connexion réussie',
      'success.saved': 'Enregistré',
      'success.deleted': 'Supprimé',
      'success.added_favorite': 'Ajouté aux favoris ❤️',
      'success.removed_favorite': 'Retiré des favoris',
      'success.note_added': 'Note ajoutée',
      'success.copied': 'Copié au presse-papiers',
      
      // UI
      'ui.loading': 'Chargement...',
      'ui.error': 'Une erreur s\'est produite',
      'ui.confirm_delete': 'Êtes-vous sûr de vouloir supprimer ?',
      'ui.no_results': 'Aucun résultat trouvé',
      'ui.retry': 'Réessayer',
      'ui.cancel': 'Annuler',
      'ui.delete': 'Supprimer',
      'ui.save': 'Enregistrer',
      'ui.logout': 'Déconnexion'
    },
    ht: {
      // Errors (Haitian Creole)
      'error.email_exists': 'Imel sa a deja itilize',
      'error.invalid_email': 'Imel invalide',
      'error.weak_password': 'Modpas la dwe gen omwen 8 karaktè',
      'error.password_mismatch': 'Modpas yo pa konkodan',
      'error.user_not_found': 'Itilizatè introuvable',
      'error.wrong_password': 'Modpas ki pa kòrèk',
      'error.network': 'Erè rezo. Verifye koneksyon ou a.',
      'error.api': 'Erè API. Tanpri eseye ankò.',
      'error.offline': 'Mòd dekonekte. Done limite.',
      
      // Success
      'success.account_created': 'Kont kreyé avèk siksè',
      'success.logged_in': 'Koneksyon reyisi',
      'success.saved': 'Sove',
      'success.deleted': 'Efase',
      'success.added_favorite': 'Ajoute nan favorit ❤️',
      'success.removed_favorite': 'Retire nan favorit',
      'success.note_added': 'Nòt ajoute',
      'success.copied': 'Kopye',
      
      // UI
      'ui.loading': 'Chajman...',
      'ui.error': 'Yon erè te rive',
      'ui.confirm_delete': 'Èske ou sije vle efase sa a?',
      'ui.no_results': 'Okenn rezilta jwenn',
      'ui.retry': 'Eseye ankò',
      'ui.cancel': 'Anile',
      'ui.delete': 'Efase',
      'ui.save': 'Sove',
      'ui.logout': 'Dekoneksyon'
    }
  },

  // ========== COULEURS ==========
  colors: {
    primary: '#1565c0',
    primaryLight: '#42a5f5',
    primaryDark: '#0d47a1',
    accent: '#ff6f00',
    danger: '#d32f2f',
    success: '#388e3c',
    warning: '#f57c00',
    info: '#1976d2'
  }
};

const BOOK_NAMES_EN_TO_FR = {
  'Genesis': 'Genèse',
  'Exodus': 'Exode',
  'Leviticus': 'Lévitique',
  'Numbers': 'Nombres',
  'Deuteronomy': 'Deutéronome',
  'Joshua': 'Josué',
  'Judges': 'Juges',
  'Ruth': 'Ruth',
  'I Samuel': '1 Samuel',
  'II Samuel': '2 Samuel',
  'I Kings': '1 Rois',
  'II Kings': '2 Rois',
  'I Chronicles': '1 Chroniques',
  'II Chronicles': '2 Chroniques',
  'Ezra': 'Esdras',
  'Nehemiah': 'Néhémie',
  'Esther': 'Esther',
  'Job': 'Job',
  'Psalms': 'Psaumes',
  'Proverbs': 'Proverbes',
  'Ecclesiastes': 'Ecclésiaste',
  'Song of Solomon': 'Cantique des cantiques',
  'Isaiah': 'Ésaïe',
  'Jeremiah': 'Jérémie',
  'Lamentations': 'Lamentations',
  'Ezekiel': 'Ézéchiel',
  'Daniel': 'Daniel',
  'Hosea': 'Osée',
  'Joel': 'Joël',
  'Amos': 'Amos',
  'Obadiah': 'Abdias',
  'Jonah': 'Jonas',
  'Micah': 'Michée',
  'Nahum': 'Nahum',
  'Habakkuk': 'Habakuk',
  'Zephaniah': 'Sophonie',
  'Haggai': 'Aggée',
  'Zechariah': 'Zacharie',
  'Malachi': 'Malachie',
  'Matthew': 'Matthieu',
  'Mark': 'Marc',
  'Luke': 'Luc',
  'John': 'Jean',
  'Acts': 'Actes',
  'Romans': 'Romains',
  'I Corinthians': '1 Corinthiens',
  'II Corinthians': '2 Corinthiens',
  'Galatians': 'Galates',
  'Ephesians': 'Éphésiens',
  'Philippians': 'Philippiens',
  'Colossians': 'Colossiens',
  'I Thessalonians': '1 Thessaloniciens',
  'II Thessalonians': '2 Thessaloniciens',
  'I Timothy': '1 Timothée',
  'II Timothy': '2 Timothée',
  'Titus': 'Tite',
  'Philemon': 'Philémon',
  'Hebrews': 'Hébreux',
  'James': 'Jacques',
  'I Peter': '1 Pierre',
  'II Peter': '2 Pierre',
  'I John': '1 Jean',
  'II John': '2 Jean',
  'III John': '3 Jean',
  'Jude': 'Jude',
  'Revelation of John': 'Apocalypse'
};

const BOOK_NAMES_FR_TO_EN = Object.fromEntries(
  Object.entries(BOOK_NAMES_EN_TO_FR).map(([en, fr]) => [fr, en])
);

/**
 * Utilitaires globaux
 */
const Utils = {
  /**
   * Récupère un message traduit
   */
  getMessage(key, lang = 'fr') {
    const langs = BIBLE_CONFIG.messages;
    return langs[lang]?.[key] || langs['fr'][key] || key;
  },

  /**
   * Valide un email
   */
  validateEmail(email) {
    return BIBLE_CONFIG.validation.email.test(email);
  },

  /**
   * Valide un mot de passe
   */
  validatePassword(password) {
    return password.length >= BIBLE_CONFIG.validation.passwordMin;
  },

  /**
   * Formate une date
   */
  formatDate(date, format = 'DD/MM/YYYY') {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    
    return format
      .replace('DD', day)
      .replace('MM', month)
      .replace('YYYY', year);
  },

  /**
   * Formate un temps
   */
  formatTime(date) {
    const d = new Date(date);
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  },

  /**
   * Affiche un toast notification
   */
  showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--${type === 'error' ? 'danger' : type === 'success' ? 'success' : 'primary'});
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 1000;
      animation: slideIn 200ms ease-in-out;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'fadeOut 200ms ease-in-out';
      setTimeout(() => toast.remove(), 200);
    }, duration);
  },

  /**
   * Échappe le HTML pour afficher du texte utilisateur en sécurité
   */
  escapeHtml(value) {
    if (value == null) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /**
   * Copie du texte au presse-papiers
   */
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      this.showToast(Utils.getMessage('success.copied'), 'success');
      return true;
    } catch (e) {
      console.error('Erreur copie:', e);
      return false;
    }
  },

  /**
   * Débounce une fonction
   */
  debounce(func, delay = BIBLE_CONFIG.ui.debounceDelay) {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  },

  /**
   * Throttle une fonction
   */
  throttle(func, limit = 300) {
    let inThrottle;
    return function (...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },

  /**
   * Vérifie si online
   */
  isOnline() {
    return navigator.onLine;
  }
};

// Rendre globalement disponible
window.BIBLE_CONFIG = BIBLE_CONFIG;
window.Utils = Utils;

console.log('✅ Bible Config chargée v' + BIBLE_CONFIG.version);
