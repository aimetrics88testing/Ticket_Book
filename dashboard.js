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

const session = TicketBook.getSession();
if (!session?.email) {
  window.location.href = "index.html";
} else {
  userEmail.textContent = session.email;
  userName.textContent = session.email.split("@")[0].replace(/[._-]/g, " ");
  userAvatar.textContent = TicketBook.getInitials(session.email);
  initWelcome(session.email);
  tickets = TicketBook.loadTickets();
  renderTickets();
}

function initWelcome(email) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const name = email.split("@")[0].replace(/[._-]/g, " ");
  const greetingEl = document.getElementById("welcomeGreeting");
  const dateEl = document.getElementById("welcomeDate");

  if (greetingEl) {
    greetingEl.textContent = `${greeting}, ${name}`;
  }
  if (dateEl) {
    dateEl.textContent = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(new Date());
  }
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
    if (sort === "priority") {
      return TicketBook.PRIORITY_ORDER[a.priority] - TicketBook.PRIORITY_ORDER[b.priority];
    }
    return b.createdAt - a.createdAt;
  });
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
    <article class="ticket-card ticket-card--${ticket.priority}" role="listitem" data-id="${ticket.id}">
      <div class="ticket-card__main">
        <div class="ticket-card__top">
          <span class="ticket-card__id">${ticket.id}</span>
          <span class="badge badge--${ticket.priority}">${ticket.priority}</span>
        </div>
        <h3 class="ticket-card__title">${TicketBook.escapeHtml(ticket.title)}</h3>
        <p class="ticket-card__desc">${TicketBook.escapeHtml(ticket.description)}</p>
      </div>
      <div class="ticket-card__meta">
        <span class="badge badge--status badge--${ticket.status.replace("-", "")}">${TicketBook.statusLabel(ticket.status)}</span>
        ${ticket.assignee ? `<span class="ticket-card__assignee">${TicketBook.escapeHtml(ticket.assignee)}</span>` : ""}
        <span class="ticket-card__date">${TicketBook.formatDate(ticket.createdAt)}</span>
      </div>
    </article>
  `
    )
    .join("");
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

signOutBtn.addEventListener("click", () => {
  TicketBook.clearSession();
  window.location.href = "index.html";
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

  TicketBook.saveTickets(tickets);
  renderTickets();
  closeModal();
});

deleteTicketBtn.addEventListener("click", () => {
  if (!editingTicketId) return;
  tickets = tickets.filter((t) => t.id !== editingTicketId);
  TicketBook.saveTickets(tickets);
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
