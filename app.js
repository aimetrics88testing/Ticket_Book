const STORAGE_KEYS = {
  session: "tb_session",
  tickets: "tb_tickets",
};

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

const SAMPLE_TICKETS = [
  {
    id: "TK-1042",
    title: "Login page slow on mobile Safari",
    description: "Users report 3+ second load times on iOS 17. Needs profiling.",
    status: "open",
    priority: "high",
    assignee: "Alex Chen",
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: "TK-1038",
    title: "Update password reset email template",
    description: "Align branding with new design system. Include support link.",
    status: "in-progress",
    priority: "medium",
    assignee: "Jordan Lee",
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: "TK-1031",
    title: "Export tickets to CSV",
    description: "Allow admins to export filtered ticket lists for reporting.",
    status: "open",
    priority: "low",
    assignee: "Sam Rivera",
    createdAt: Date.now() - 86400000 * 6,
  },
  {
    id: "TK-1025",
    title: "Fix duplicate notification emails",
    description: "Webhook firing twice on status change. Root cause identified.",
    status: "resolved",
    priority: "high",
    assignee: "Alex Chen",
    createdAt: Date.now() - 86400000 * 10,
  },
];

const loginView = document.getElementById("loginView");
const dashboardView = document.getElementById("dashboardView");
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const formMessage = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");
const togglePassword = document.getElementById("togglePassword");
const signOutBtn = document.getElementById("signOutBtn");
const userAvatar = document.getElementById("userAvatar");
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const ticketList = document.getElementById("ticketList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const ticketModal = document.getElementById("ticketModal");
const ticketForm = document.getElementById("ticketForm");
const modalTitle = document.getElementById("modalTitle");
const deleteTicketBtn = document.getElementById("deleteTicketBtn");
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");

let tickets = [];
let activeFilter = "all";
let editingTicketId = null;

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getInitials(email) {
  const name = email.split("@")[0];
  const parts = name.split(/[._-]/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(timestamp));
}

function loadTickets() {
  const stored = localStorage.getItem(STORAGE_KEYS.tickets);
  if (stored) {
    tickets = JSON.parse(stored);
    return;
  }
  tickets = [...SAMPLE_TICKETS];
  saveTickets();
}

function saveTickets() {
  localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(tickets));
}

function getSession() {
  const raw =
    localStorage.getItem(STORAGE_KEYS.session) ||
    sessionStorage.getItem(STORAGE_KEYS.session);
  return raw ? JSON.parse(raw) : null;
}

function setSession(email, remember) {
  const session = { email, loggedInAt: Date.now() };
  if (remember) {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    sessionStorage.removeItem(STORAGE_KEYS.session);
  } else {
    sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    localStorage.removeItem(STORAGE_KEYS.session);
  }
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session);
  sessionStorage.removeItem(STORAGE_KEYS.session);
}

function showView(view) {
  const isDashboard = view === "dashboard";
  loginView.classList.toggle("view--active", !isDashboard);
  loginView.hidden = isDashboard;
  dashboardView.classList.toggle("view--active", isDashboard);
  dashboardView.hidden = !isDashboard;
  document.title = isDashboard ? "Dashboard — Ticket Book" : "Sign in — Ticket Book";
}

function showLoginMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = `form-message ${type}`;
}

function clearLoginErrors() {
  emailError.textContent = "";
  passwordError.textContent = "";
  emailInput.classList.remove("invalid");
  passwordInput.classList.remove("invalid");
  formMessage.className = "form-message hidden";
}

function updateStats() {
  const counts = { all: tickets.length, open: 0, "in-progress": 0, resolved: 0 };
  tickets.forEach((t) => {
    counts[t.status]++;
  });

  document.getElementById("statTotal").textContent = counts.all;
  document.getElementById("statOpen").textContent = counts.open;
  document.getElementById("statProgress").textContent = counts["in-progress"];
  document.getElementById("statResolved").textContent = counts.resolved;

  document.getElementById("navCountAll").textContent = counts.all;
  document.getElementById("navCountOpen").textContent = counts.open;
  document.getElementById("navCountProgress").textContent = counts["in-progress"];
  document.getElementById("navCountResolved").textContent = counts.resolved;
}

function getFilteredTickets() {
  const query = searchInput.value.trim().toLowerCase();
  let filtered = tickets;

  if (activeFilter !== "all") {
    filtered = filtered.filter((t) => t.status === activeFilter);
  }

  if (query) {
    filtered = filtered.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.id.toLowerCase().includes(query) ||
        (t.assignee && t.assignee.toLowerCase().includes(query))
    );
  }

  const sort = sortSelect.value;
  return [...filtered].sort((a, b) => {
    if (sort === "oldest") return a.createdAt - b.createdAt;
    if (sort === "priority") return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    return b.createdAt - a.createdAt;
  });
}

function statusLabel(status) {
  return { open: "Open", "in-progress": "In progress", resolved: "Resolved" }[status];
}

function renderTickets() {
  const filtered = getFilteredTickets();
  updateStats();

  if (filtered.length === 0) {
    ticketList.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  ticketList.innerHTML = filtered
    .map(
      (ticket) => `
    <article class="ticket-card" role="listitem" data-id="${ticket.id}">
      <div class="ticket-card__top">
        <span class="ticket-card__id">${ticket.id}</span>
        <span class="badge badge--${ticket.priority}">${ticket.priority}</span>
      </div>
      <h3 class="ticket-card__title">${escapeHtml(ticket.title)}</h3>
      <p class="ticket-card__desc">${escapeHtml(ticket.description)}</p>
      <div class="ticket-card__meta">
        <span class="badge badge--status badge--${ticket.status.replace("-", "")}">${statusLabel(ticket.status)}</span>
        ${ticket.assignee ? `<span class="ticket-card__assignee">${escapeHtml(ticket.assignee)}</span>` : ""}
        <span class="ticket-card__date">${formatDate(ticket.createdAt)}</span>
      </div>
    </article>
  `
    )
    .join("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function updatePageTitle() {
  const titles = {
    all: ["All tickets", "Overview of your workspace"],
    open: ["Open tickets", "Issues waiting to be picked up"],
    "in-progress": ["In progress", "Tickets currently being worked on"],
    resolved: ["Resolved", "Completed tickets"],
  };
  const [title, subtitle] = titles[activeFilter];
  document.getElementById("pageTitle").textContent = title;
  document.getElementById("pageSubtitle").textContent = subtitle;
}

function openModal(ticket = null) {
  editingTicketId = ticket ? ticket.id : null;
  modalTitle.textContent = ticket ? "Edit ticket" : "New ticket";
  deleteTicketBtn.classList.toggle("hidden", !ticket);

  document.getElementById("ticketId").value = ticket?.id || "";
  document.getElementById("ticketTitle").value = ticket?.title || "";
  document.getElementById("ticketDescription").value = ticket?.description || "";
  document.getElementById("ticketStatus").value = ticket?.status || "open";
  document.getElementById("ticketPriority").value = ticket?.priority || "medium";
  document.getElementById("ticketAssignee").value = ticket?.assignee || "";

  ticketModal.showModal();
}

function closeModal() {
  ticketModal.close();
  editingTicketId = null;
}

function generateId() {
  const num = 1000 + tickets.length + Math.floor(Math.random() * 100);
  return `TK-${num}`;
}

function initDashboard(email) {
  userEmail.textContent = email;
  userName.textContent = email.split("@")[0].replace(/[._-]/g, " ");
  userAvatar.textContent = getInitials(email);
  loadTickets();
  renderTickets();
  showView("dashboard");
}

function restoreSession() {
  const session = getSession();
  if (session?.email) {
    initDashboard(session.email);
  }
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
  } else if (!validateEmail(email)) {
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

  setSession(email, remember);
  initDashboard(email);

  submitBtn.disabled = false;
  submitBtn.textContent = "Sign in";
});

signOutBtn.addEventListener("click", () => {
  clearSession();
  showView("login");
  loginForm.reset();
  clearLoginErrors();
});

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("nav-item--active"));
    btn.classList.add("nav-item--active");
    activeFilter = btn.dataset.filter;
    updatePageTitle();
    renderTickets();
    sidebar.classList.remove("sidebar--open");
    sidebarBackdrop.hidden = true;
  });
});

searchInput.addEventListener("input", renderTickets);
sortSelect.addEventListener("change", renderTickets);

document.getElementById("newTicketBtn").addEventListener("click", () => openModal());
document.getElementById("emptyNewTicketBtn").addEventListener("click", () => openModal());

ticketList.addEventListener("click", (event) => {
  const card = event.target.closest(".ticket-card");
  if (!card) return;
  const ticket = tickets.find((t) => t.id === card.dataset.id);
  if (ticket) openModal(ticket);
});

document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
document.getElementById("cancelTicketBtn").addEventListener("click", closeModal);

ticketForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = {
    title: document.getElementById("ticketTitle").value.trim(),
    description: document.getElementById("ticketDescription").value.trim(),
    status: document.getElementById("ticketStatus").value,
    priority: document.getElementById("ticketPriority").value,
    assignee: document.getElementById("ticketAssignee").value.trim(),
  };

  if (!data.title) return;

  if (editingTicketId) {
    const index = tickets.findIndex((t) => t.id === editingTicketId);
    if (index !== -1) {
      tickets[index] = { ...tickets[index], ...data };
    }
  } else {
    tickets.unshift({
      id: generateId(),
      ...data,
      createdAt: Date.now(),
    });
  }

  saveTickets();
  renderTickets();
  closeModal();
});

deleteTicketBtn.addEventListener("click", () => {
  if (!editingTicketId) return;
  tickets = tickets.filter((t) => t.id !== editingTicketId);
  saveTickets();
  renderTickets();
  closeModal();
});

ticketModal.addEventListener("click", (event) => {
  if (event.target === ticketModal) closeModal();
});

menuToggle.addEventListener("click", () => {
  sidebar.classList.toggle("sidebar--open");
  sidebarBackdrop.hidden = !sidebar.classList.contains("sidebar--open");
});

sidebarBackdrop.addEventListener("click", () => {
  sidebar.classList.remove("sidebar--open");
  sidebarBackdrop.hidden = true;
});

restoreSession();
