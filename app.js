const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const formMessage = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  togglePassword.querySelector(".icon-eye").classList.toggle("hidden", !isPassword);
  togglePassword.querySelector(".icon-eye-off").classList.toggle("hidden", isPassword);
  togglePassword.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
});

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = `form-message ${type}`;
}

function clearErrors() {
  emailError.textContent = "";
  passwordError.textContent = "";
  emailInput.classList.remove("invalid");
  passwordInput.classList.remove("invalid");
  formMessage.className = "form-message hidden";
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearErrors();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  let isValid = true;

  if (!email) {
    emailError.textContent = "Email is required.";
    emailInput.classList.add("invalid");
    isValid = false;
  } else if (!validateEmail(email)) {
    emailError.textContent = "Please enter a valid email address.";
    emailInput.classList.add("invalid");
    isValid = false;
  }

  if (!password) {
    passwordError.textContent = "Password is required.";
    passwordInput.classList.add("invalid");
    isValid = false;
  } else if (password.length < 6) {
    passwordError.textContent = "Password must be at least 6 characters.";
    passwordInput.classList.add("invalid");
    isValid = false;
  }

  if (!isValid) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Signing in…";

  await new Promise((resolve) => setTimeout(resolve, 800));

  showMessage("Sign-in successful. Dashboard coming soon.", "success");
  submitBtn.disabled = false;
  submitBtn.textContent = "Sign in";
});
