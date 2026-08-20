// ✅ REGISTER PAGE - VERSION CORRIGÉE

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const passwordConfirm = document.getElementById("passwordConfirm")?.value;

  // ✅ VALIDATION COMPLÈTE
  if (name.length < 2) {
    Utils.showToast('Le nom doit avoir au moins 2 caractères', 'error');
    return;
  }

  if (!Utils.validateEmail(email)) {
    Utils.showToast(Utils.getMessage('error.invalid_email'), 'error');
    return;
  }

  if (!Utils.validatePassword(password)) {
    Utils.showToast(
      `Mot de passe faible (min ${BIBLE_CONFIG.validation.passwordMin} caractères)`,
      'error'
    );
    return;
  }

  if (password !== passwordConfirm) {
    Utils.showToast(Utils.getMessage('error.password_mismatch'), 'error');
    return;
  }

  try {
    // ✅ Vérifier si email existe déjà
    if (dataManager.getUserData(email)) {
      Utils.showToast(Utils.getMessage('error.email_exists'), 'error');
      return;
    }

    // ✅ Créer l'utilisateur avec HASH PASSWORD
    const user = dataManager.registerUser(email, name, password);
    
    Utils.showToast(Utils.getMessage('success.account_created'), 'success');
    
    // Redirection après 1 seconde
    setTimeout(() => {
      window.location = "login.html";
    }, 1000);
    
  } catch (error) {
    console.error('Registration error:', error);
    Utils.showToast(error.message, 'error');
  }
});