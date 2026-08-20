/**
 * ROYAL BIBLE - DATA MANAGER
 * Gestion des données utilisateur, favoris, notes, etc.
 */

class DataManager {
  constructor() {
    this.storagePrefix = 'bible_app_v2_';
    this.userDataPrefix = this.storagePrefix + 'user_';
    this.appDataPrefix = this.storagePrefix + 'app_';
  }

  /**
   * ========== AUTHENTIFICATION ==========
   */

  /**
   * Register un nouvel utilisateur
   */
  registerUser(email, name, password) {
    // Vérifier si déjà existe
    if (this.getUserData(email)) {
      throw new Error('Cet email est déjà utilisé');
    }

    const passwordHash = this.hashPassword(password);
    const user = {
      email,
      name,
      passwordHash,
      createdAt: new Date().toISOString(),
      favorites: [],
      notes: [],
      settings: {
        darkMode: false,
        lang: 'fr',
        fontSize: 16
      }
    };

    localStorage.setItem(
      this.userDataPrefix + email,
      JSON.stringify(user)
    );

    return user;
  }

  /**
   * Valide les credentials utilisateur
   */
  validateUser(email, password) {
    const user = this.getUserData(email);
    
    if (!user) {
      throw new Error('Utilisateur introuvable');
    }

    const passwordHash = this.hashPassword(password);
    if (user.passwordHash !== passwordHash) {
      throw new Error('Mot de passe incorrect');
    }

    return user;
  }

  /**
   * Récupère les données utilisateur
   */
  getUserData(email) {
    try {
      const data = localStorage.getItem(this.userDataPrefix + email);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Erreur lecture user:', e);
      return null;
    }
  }

  /**
   * Sauvegarde les données utilisateur
   */
  saveUserData(email, userData) {
    try {
      localStorage.setItem(
        this.userDataPrefix + email,
        JSON.stringify(userData)
      );
    } catch (e) {
      console.error('Erreur sauvegarde user:', e);
      throw new Error('Erreur sauvegarde');
    }
  }

  /**
   * ========== FAVORIS ==========
   */

  /**
   * Ajoute un verset aux favoris
   */
  addFavorite(favorite) {
    try {
      let favorites = this.getFavorites();
      
      // Éviter les doublons
      const exists = favorites.some(f => 
        f.id === favorite.id
      );

      if (!exists) {
        favorites.push({
          ...favorite,
          bookId: favorite.bookId,
          chapterId: favorite.chapterId,
          verseNumber: favorite.verseNumber,
          text: favorite.text,
          reference: favorite.reference,
          addedAt: new Date().toISOString()
        });
        
        this.saveFavorites(favorites);
        return true;
      }
      return false;

    } catch (e) {
      console.error('Erreur ajout favori:', e);
      return false;
    }
  }

  /**
   * Supprime un favori
   */
  removeFavorite(verseId) {
    try {
      let favorites = this.getFavorites();
      favorites = favorites.filter(f => f.id !== verseId);
      this.saveFavorites(favorites);
      return true;
    } catch (e) {
      console.error('Erreur suppression favori:', e);
      return false;
    }
  }

  /**
   * Récupère les favoris
   */
  getFavorites() {
    try {
      const data = localStorage.getItem(this.appDataPrefix + 'favorites');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Erreur lecture favoris:', e);
      return [];
    }
  }

  /**
   * Sauvegarde les favoris
   */
  saveFavorites(favorites) {
    try {
      localStorage.setItem(
        this.appDataPrefix + 'favorites',
        JSON.stringify(favorites)
      );
    } catch (e) {
      console.error('Erreur sauvegarde favoris:', e);
    }
  }

  /**
   * Vérifie si un verset est favori
   */
  isFavorite(verseId) {
    return this.getFavorites().some(f => f.id === verseId);
  }

  /**
   * ========== NOTES ==========
   */

  /**
   * Ajoute une note
   */
  addNote(note) {
    try {
      let notes = this.getNotes();
      const newNote = {
        id: Date.now().toString(),
        ...note,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      notes.push(newNote);
      this.saveNotes(notes);
      return newNote;
    } catch (e) {
      console.error('Erreur ajout note:', e);
      return null;
    }
  }

  /**
   * Met à jour une note
   */
  updateNote(noteId, updates) {
    try {
      let notes = this.getNotes();
      const index = notes.findIndex(n => n.id === noteId);
      
      if (index !== -1) {
        notes[index] = {
          ...notes[index],
          ...updates,
          updatedAt: new Date().toISOString()
        };
        this.saveNotes(notes);
        return notes[index];
      }
      return null;
    } catch (e) {
      console.error('Erreur update note:', e);
      return null;
    }
  }

  /**
   * Supprime une note
   */
  removeNote(noteId) {
    try {
      let notes = this.getNotes();
      notes = notes.filter(n => n.id !== noteId);
      this.saveNotes(notes);
      return true;
    } catch (e) {
      console.error('Erreur suppression note:', e);
      return false;
    }
  }

  /**
   * Récupère toutes les notes
   */
  getNotes() {
    try {
      const data = localStorage.getItem(this.appDataPrefix + 'notes');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Erreur lecture notes:', e);
      return [];
    }
  }

  /**
   * Sauvegarde les notes
   */
  saveNotes(notes) {
    try {
      localStorage.setItem(
        this.appDataPrefix + 'notes',
        JSON.stringify(notes)
      );
    } catch (e) {
      console.error('Erreur sauvegarde notes:', e);
    }
  }

  /**
   * Récupère les notes associées à un verset
   */
  getNotesByVerse(verseId) {
    return this.getNotes().filter(n => n.verseId === verseId);
  }

  /**
   * ========== PENSÉES / THOUGHTS ==========
   */

  addThought(thought) {
    try {
      let thoughts = this.getThoughts();
      const newThought = {
        id: Date.now().toString(),
        ...thought,
        createdAt: new Date().toISOString()
      };
      thoughts.push(newThought);
      this.saveThoughts(thoughts);
      return newThought;
    } catch (e) {
      console.error('Erreur ajout pensée:', e);
      return null;
    }
  }

  removeThought(thoughtId) {
    try {
      let thoughts = this.getThoughts();
      thoughts = thoughts.filter(t => t.id !== thoughtId);
      this.saveThoughts(thoughts);
      return true;
    } catch (e) {
      console.error('Erreur suppression pensée:', e);
      return false;
    }
  }

  getThoughts() {
    try {
      const data = localStorage.getItem(this.appDataPrefix + 'thoughts');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Erreur lecture pensées:', e);
      return [];
    }
  }

  saveThoughts(thoughts) {
    try {
      localStorage.setItem(
        this.appDataPrefix + 'thoughts',
        JSON.stringify(thoughts)
      );
    } catch (e) {
      console.error('Erreur sauvegarde pensées:', e);
    }
  }

  /**
   * ========== LECTURE HISTORY ==========
   */

  /**
   * Enregistre qu'un chapitre a été lu
   */
  recordChapterRead(bookId, chapterId, verseCount) {
    try {
      let readHistory = this.getReadHistory();
      
      const entry = {
        bookId,
        chapterId,
        verseCount,
        readAt: new Date().toISOString()
      };
      
      readHistory.push(entry);
      this.saveReadHistory(readHistory);
      
      return entry;
    } catch (e) {
      console.error('Erreur enregistrement lecture:', e);
      return null;
    }
  }

  /**
   * Récupère l'historique de lecture
   */
  getReadHistory() {
    try {
      const data = localStorage.getItem(this.appDataPrefix + 'readHistory');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Erreur lecture historique:', e);
      return [];
    }
  }

  /**
   * Sauvegarde l'historique
   */
  saveReadHistory(history) {
    try {
      localStorage.setItem(
        this.appDataPrefix + 'readHistory',
        JSON.stringify(history)
      );
    } catch (e) {
      console.error('Erreur sauvegarde historique:', e);
    }
  }

  /**
   * ========== SETTINGS ==========
   */

  /**
   * Récupère les paramètres utilisateur
   */
  getSettings(email) {
    try {
      const user = this.getUserData(email);
      return user ? user.settings : this.getDefaultSettings();
    } catch (e) {
      return this.getDefaultSettings();
    }
  }

  /**
   * Sauvegarde les paramètres
   */
  saveSettings(email, settings) {
    try {
      let user = this.getUserData(email);
      if (user) {
        user.settings = { ...user.settings, ...settings };
        this.saveUserData(email, user);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Erreur sauvegarde settings:', e);
      return false;
    }
  }

  /**
   * Paramètres par défaut
   */
  getDefaultSettings() {
    return {
      darkMode: false,
      lang: 'fr',
      fontSize: 16,
      notifications: true,
      autoScroll: false
    };
  }

  /**
   * ========== HELPERS ==========
   */

  /**
   * Hash simple du mot de passe (pour dev)
   * À remplacer par bcrypt en production
   */
  hashPassword(password) {
    // Simple hash base64 pour développement
    // NE PAS utiliser en production
    return btoa(password + '__bible_salt_2024__');
  }

  /**
   * Nettoie les anciennes données (30 jours+)
   */
  cleanOldData() {
    try {
      const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 jours
      const now = Date.now();

      // Nettoyer historique de lecture
      let readHistory = this.getReadHistory();
      readHistory = readHistory.filter(entry => {
        const entryTime = new Date(entry.readAt).getTime();
        return now - entryTime < maxAge;
      });
      this.saveReadHistory(readHistory);

      console.log('🧹 Anciennes données nettoyées');
    } catch (e) {
      console.error('Erreur nettoyage données:', e);
    }
  }

  /**
   * Exporte les données utilisateur (pour backup)
   */
  exportUserData(email) {
    try {
      const user = this.getUserData(email);
      if (!user) return null;

      return {
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        favorites: user.favorites || [],
        notes: user.notes || [],
        settings: user.settings
      };
    } catch (e) {
      console.error('Erreur export données:', e);
      return null;
    }
  }

  /**
   * Importe des données utilisateur
   */
  importUserData(email, exportedData) {
    try {
      let user = this.getUserData(email);
      if (!user) return false;

      user.favorites = exportedData.favorites || [];
      user.notes = exportedData.notes || [];
      user.settings = { ...user.settings, ...exportedData.settings };

      this.saveUserData(email, user);
      return true;
    } catch (e) {
      console.error('Erreur import données:', e);
      return false;
    }
  }

  /**
   * Réinitialise tout (DANGER!)
   */
  resetAll() {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.storagePrefix)) {
          localStorage.removeItem(key);
        }
      }
      console.log('🔄 Application réinitialisée');
      return true;
    } catch (e) {
      console.error('Erreur réinitialisation:', e);
      return false;
    }
  }

  /**
   * Récupère des stats sur l'utilisation
   */
  getStats(email) {
    try {
      const readHistory = this.getReadHistory();
      const favorites = this.getFavorites();
      const notes = this.getNotes();
      const thoughts = this.getThoughts();

      return {
        totalChaptersRead: readHistory.length,
        totalFavorites: favorites.length,
        totalNotes: notes.length,
        totalThoughts: thoughts.length,
        totalVersesRead: readHistory.reduce((sum, entry) => sum + (entry.verseCount || 0), 0),
        lastReadAt: readHistory.length > 0 ? new Date(readHistory[readHistory.length - 1].readAt) : null
      };
    } catch (e) {
      console.error('Erreur calcul stats:', e);
      return null;
    }
  }
}

// Instance globale
const dataManager = new DataManager();

// Nettoyer les anciennes données au démarrage
document.addEventListener('DOMContentLoaded', () => {
  dataManager.cleanOldData();
});

// Nettoyer toutes les 24h
setInterval(() => {
  dataManager.cleanOldData();
}, 24 * 60 * 60 * 1000);
