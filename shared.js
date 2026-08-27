const TicketBook = {
  STORAGE_KEYS: {
    session: "tb_session",
    tickets: "tb_tickets",
  },

  PRIORITY_ORDER: { high: 0, medium: 1, low: 2 },

  SAMPLE_TICKETS: [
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
  ],

  validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  validateUser(email, password) {
    const errors = {};

    if (!email) {
      errors.email = "Email is required.";
    } else if (!this.validateEmail(email)) {
      errors.email = "Enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  getInitials(email) {
    const name = email.split("@")[0];
    const parts = name.split(/[._-]/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  },

  formatDate(timestamp) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(timestamp));
  },

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },

  getSession() {
    const raw =
      localStorage.getItem(this.STORAGE_KEYS.session) ||
      sessionStorage.getItem(this.STORAGE_KEYS.session);
    return raw ? JSON.parse(raw) : null;
  },

  setSession(email, remember) {
    const session = { email, loggedInAt: Date.now() };
    if (remember) {
      localStorage.setItem(this.STORAGE_KEYS.session, JSON.stringify(session));
      sessionStorage.removeItem(this.STORAGE_KEYS.session);
    } else {
      sessionStorage.setItem(this.STORAGE_KEYS.session, JSON.stringify(session));
      localStorage.removeItem(this.STORAGE_KEYS.session);
    }
  },

  clearSession() {
    localStorage.removeItem(this.STORAGE_KEYS.session);
    sessionStorage.removeItem(this.STORAGE_KEYS.session);
  },

  loadTickets() {
    const stored = localStorage.getItem(this.STORAGE_KEYS.tickets);
    if (stored) {
      return JSON.parse(stored);
    }
    localStorage.setItem(this.STORAGE_KEYS.tickets, JSON.stringify(this.SAMPLE_TICKETS));
    return [...this.SAMPLE_TICKETS];
  },

  saveTickets(tickets) {
    localStorage.setItem(this.STORAGE_KEYS.tickets, JSON.stringify(tickets));
  },

  statusLabel(status) {
    return { open: "Open", "in-progress": "In progress", resolved: "Resolved" }[status];
  },
};
