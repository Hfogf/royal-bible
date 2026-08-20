// ✅ APP.JS - VERSION CORRIGÉE ET THÈME GLOBAL

const currentUser = localStorage.getItem("currentUser");
const isGuest = localStorage.getItem("guest") === "true";

if (!currentUser && !isGuest) {
  setTimeout(() => {
    window.location = "login.html";
  }, 3500);
} else {
  setTimeout(() => {
    window.location = "home.html";
  }, 2000);
}

const savedTheme = localStorage.getItem("theme") || "midnight";
if (window.themeManager) {
  window.themeManager.applyTheme(savedTheme);
} else {
  document.documentElement.style.setProperty('--bg-primary', '#070b17');
  document.documentElement.style.setProperty('--bg-secondary', '#101a2d');
  document.documentElement.style.setProperty('--text-primary', '#f3f7ff');
}

const lang = localStorage.getItem("lang") || "fr";
const fontSize = localStorage.getItem("fontSize") || 16;
document.body.style.fontSize = fontSize + "px";