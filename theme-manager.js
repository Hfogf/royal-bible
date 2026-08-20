(function () {
  const themePresets = {
    light: {
      label: 'Clair',
      icon: '☀️',
      vars: {
        '--bg-primary': '#f5f7fb',
        '--bg-secondary': '#ffffff',
        '--bg-tertiary': '#edf3ff',
        '--text-primary': '#111827',
        '--text-secondary': '#5f6c7b',
        '--text-tertiary': '#8b93a7',
        '--border': '#dfe7f1',
        '--primary': '#5b7cff',
        '--primary-light': '#7ea0ff',
        '--primary-dark': '#3d5fe6',
        '--accent': '#ff8a65',
        '--danger': '#ef5350',
        '--success': '#22a06b',
        '--warning': '#f7b955'
      }
    },
    dark: {
      label: 'Sombre',
      icon: '🌙',
      vars: {
        '--bg-primary': '#111827',
        '--bg-secondary': '#1b2434',
        '--bg-tertiary': '#2c3a4d',
        '--text-primary': '#edf2ff',
        '--text-secondary': '#a8b3c7',
        '--text-tertiary': '#7f8aa2',
        '--border': '#2e3b4e',
        '--primary': '#6d8cff',
        '--primary-light': '#8ba6ff',
        '--primary-dark': '#4f6ef5',
        '--accent': '#ff9e69',
        '--danger': '#ff6b6b',
        '--success': '#35d399',
        '--warning': '#fbbf24'
      }
    },
    midnight: {
      label: 'Midnight',
      icon: '🌌',
      vars: {
        '--bg-primary': '#070b17',
        '--bg-secondary': '#101a2d',
        '--bg-tertiary': '#16253f',
        '--text-primary': '#f3f7ff',
        '--text-secondary': '#b5c1d8',
        '--text-tertiary': '#7d8aa3',
        '--border': '#1c2d4a',
        '--primary': '#8b5cf6',
        '--primary-light': '#a78bfa',
        '--primary-dark': '#6d42da',
        '--accent': '#fbbf24',
        '--danger': '#f87171',
        '--success': '#34d399',
        '--warning': '#f8d86b'
      }
    },
    aurora: {
      label: 'Aurora',
      icon: '✨',
      vars: {
        '--bg-primary': '#09131f',
        '--bg-secondary': '#0f1d2c',
        '--bg-tertiary': '#122b3a',
        '--text-primary': '#eafaff',
        '--text-secondary': '#b9d9e8',
        '--text-tertiary': '#7ac7d7',
        '--border': '#1a3c4d',
        '--primary': '#2dd4bf',
        '--primary-light': '#5eead4',
        '--primary-dark': '#14b8a6',
        '--accent': '#f59e0b',
        '--danger': '#fb7185',
        '--success': '#34d399',
        '--warning': '#fbbf24'
      }
    }
  };

  const root = document.documentElement;

  function normalizeThemeName(themeName) {
    return themePresets[themeName] ? themeName : 'midnight';
  }

  function applySurfaceStyles() {
    const commonSelectors = [
      'body',
      'header',
      'nav',
      'nav div',
      '.box',
      '.card',
      '.verseDay',
      '.search',
      '.profile',
      '.menu .card',
      '.panel',
      '.item',
      '.book-item',
      '.chapter-item',
      '.favorite-item',
      '.note-item',
      '.result-item'
    ];

    commonSelectors.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      elements.forEach((element) => {
        element.style.backgroundColor = 'var(--bg-secondary)';
        element.style.color = 'var(--text-primary)';
        element.style.border = '1px solid var(--border)';
        element.style.boxShadow = 'var(--shadow-sm)';
      });
    });

    Array.from(document.querySelectorAll('input, textarea, select')).forEach((element) => {
      element.style.backgroundColor = 'var(--bg-primary)';
      element.style.color = 'var(--text-primary)';
      element.style.borderColor = 'var(--border)';
    });

    Array.from(document.querySelectorAll('button')).forEach((button) => {
      if (!button.classList.contains('theme-option')) {
        button.style.background = 'var(--primary)';
        button.style.color = '#ffffff';
      }
    });
  }

  function safeSetTheme(themeName) {
    const presetName = normalizeThemeName(themeName);
    const preset = themePresets[presetName];

    Object.entries(preset.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    if (document.body) {
      document.body.dataset.theme = presetName;
      document.body.style.backgroundColor = 'var(--bg-primary)';
      document.body.style.color = 'var(--text-primary)';
    }

    root.dataset.theme = presetName;
    localStorage.setItem('theme', presetName);
    applySurfaceStyles();

    document.querySelectorAll('[data-theme-option]').forEach((button) => {
      const active = button.dataset.themeOption === presetName;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function getSystemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'midnight' : 'light';
  }

  function applyTheme(themeName) {
    const chosen = themeName === 'auto' ? getSystemTheme() : normalizeThemeName(themeName);
    safeSetTheme(chosen);
    return chosen;
  }

  function initTheme() {
    const stored = localStorage.getItem('theme') || 'midnight';
    const currentTheme = normalizeThemeName(stored);
    applyTheme(currentTheme);
  }

  window.themeManager = {
    getPresets: () => themePresets,
    applyTheme,
    initTheme,
    setTheme: (themeName) => {
      if (themePresets[themeName]) {
        applyTheme(themeName);
        return true;
      }
      return false;
    },
    getCurrentTheme: () => document.body?.dataset.theme || localStorage.getItem('theme') || 'midnight'
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTheme, { once: true });
  } else {
    initTheme();
  }
})();
