const themeButtons = document.querySelectorAll('[data-theme-option]');
const fontSize = document.getElementById('fontSize');

function setLang(lang) {
  localStorage.setItem('lang', lang);
  alert('Langue changée : ' + lang);
}

function syncThemeButtons(activeTheme) {
  themeButtons.forEach((button) => {
    const isActive = button.dataset.themeOption === activeTheme;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

if (themeButtons.length) {
  themeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedTheme = button.dataset.themeOption;
      localStorage.setItem('theme', selectedTheme);
      if (window.themeManager) {
        window.themeManager.applyTheme(selectedTheme);
      }
      syncThemeButtons(selectedTheme);
    });
  });
}

if (fontSize) {
  const savedFontSize = localStorage.getItem('fontSize') || 16;
  fontSize.value = savedFontSize;
  document.body.style.fontSize = savedFontSize + 'px';

  fontSize.addEventListener('input', () => {
    const nextSize = fontSize.value;
    document.body.style.fontSize = nextSize + 'px';
    localStorage.setItem('fontSize', nextSize);
  });
}

const preferredTheme = localStorage.getItem('theme') || 'midnight';
syncThemeButtons(preferredTheme);

if (window.themeManager) {
  window.themeManager.applyTheme(preferredTheme);
}

document.getElementById('reset').addEventListener('click', () => {
  if (confirm('Réinitialiser toute l\'application ?')) {
    localStorage.clear();
    location.reload();
  }
});