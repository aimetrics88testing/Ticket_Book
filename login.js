const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const formMessage = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");
const togglePassword = document.getElementById("togglePassword");

function clearLoginErrors() {
  emailError.textContent = "";
  passwordError.textContent = "";
  emailInput.classList.remove("invalid");
  passwordInput.classList.remove("invalid");
  formMessage.className = "form-message hidden";
}

if (TicketBook.getSession()?.email) {
  window.location.href = "dashboard.html";
}

togglePassword.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  togglePassword.querySelector(".icon-eye").classList.toggle("hidden", !isPassword);
  togglePassword.querySelector(".icon-eye-off").classList.toggle("hidden", isPassword);
  togglePassword.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearLoginErrors();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const remember = document.getElementById("remember").checked;
  let isValid = true;

  if (!email) {
    emailError.textContent = "Email is required.";
    emailInput.classList.add("invalid");
    isValid = false;
  } else if (!TicketBook.validateEmail(email)) {
    emailError.textContent = "Enter a valid email address.";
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

  await new Promise((resolve) => setTimeout(resolve, 600));

  TicketBook.setSession(email, remember);
  window.location.href = "dashboard.html";
});
