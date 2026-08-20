// ✅ LOGIN PAGE - VERSION CORRIGÉE

const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

// ✅ Limiter les tentatives de connexion (PROBLÈME #7)
let loginAttempts = parseInt(localStorage.getItem("login_attempts") || "0");
let lastAttemptTime = parseInt(localStorage.getItem("last_attempt_time") || "0");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  // ✅ Vérifier limite tentatives
  const now = Date.now();
  const timeSinceLastAttempt = now - lastAttemptTime;
  
  if (loginAttempts >= 3 && timeSinceLastAttempt < 15 * 60 * 1000) { // 15 minutes
    const minutesLeft = Math.ceil((15 * 60 * 1000 - timeSinceLastAttempt) / 60000);
    Utils.showToast(
      `Trop de tentatives. Réessayez dans ${minutesLeft} minutes.`,
      'error'
    );
    return;
  }

  // Reset if 15 minutes passed
  if (timeSinceLastAttempt > 15 * 60 * 1000) {
    loginAttempts = 0;
  }

  // ✅ VALIDATION
  if (!Utils.validateEmail(email)) {
    Utils.showToast(Utils.getMessage('error.invalid_email'), 'error');
    return;
  }

  if (!password) {
    Utils.showToast('Le mot de passe est requis', 'error');
    return;
  }

  try {
    // ✅ Valider credentials avec HASH PASSWORD
    const user = dataManager.validateUser(email, password);
    
    // ✅ Réinitialiser les tentatives
    localStorage.removeItem("login_attempts");
    localStorage.removeItem("last_attempt_time");
    
    // ✅ Sauvegarder session
    localStorage.setItem("currentUser", email);
    localStorage.removeItem("guest");
    
    Utils.showToast(Utils.getMessage('success.logged_in'), 'success');
    
    // Redirection après 500ms
    setTimeout(() => {
      window.location = "home.html";
    }, 500);
    
  } catch (error) {
    console.error('Login error:', error);
    
    // ✅ Incrémenter tentatives
    loginAttempts++;
    localStorage.setItem("login_attempts", loginAttempts.toString());
    localStorage.setItem("last_attempt_time", now.toString());
    
    Utils.showToast(error.message, 'error');
  }
});

// ✅ Mode INVITÉ
document.getElementById("guest").onclick = () => {
  localStorage.setItem("guest", "true");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("login_attempts");
  window.location = "home.html";
};