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

function applyLoginErrors(errors) {
  if (errors.email) {
    emailError.textContent = errors.email;
    emailInput.classList.add("invalid");
  }
  if (errors.password) {
    passwordError.textContent = errors.password;
    passwordInput.classList.add("invalid");
  }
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

  const { isValid, errors } = TicketBook.validateUser(email, password);
  if (!isValid) {
    applyLoginErrors(errors);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Signing in…";

  await new Promise((resolve) => setTimeout(resolve, 600));

  TicketBook.setSession(email, remember);
  window.location.href = "dashboard.html";
});

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePassword(password) { 
  return password.length >= 6;
}

function validateUser(email, password) {
  const errors = {};
  if (!email) {
    errors.email = "Email is required.";
  } else if (!validateEmail(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!password) {
    errors.password = "Password is required.";
  } else if (!validatePassword(password)) {
    errors.password = "Password must be at least 6 characters.";
  }
}

# Ask the user for their name
name = input("What is your name? ")

# Print a friendly greeting
print(f"Hello, {name}! Welcome to coding.")
