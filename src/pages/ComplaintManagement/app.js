/* =========================================================================
   CodeSpark – Complaint Management Module (Frontend Only, Vanilla JS)
   Scope: ONLY the Complaint Module (no main Dashboard or other modules)
   ========================================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "codespark_complaints_module_v3";
  const NOTIF_KEY = "codespark_complaints_notifs_v3";
  const ROLE_KEY = "codespark_complaints_role_v3";

  const USERS = {
    admin: {
      role: "admin",
      roleLabel: "Admin",
      fullRole: "Administrator",
      displayName: "Dr. Ramesh Nair",
      initial: "A",
      email: "admin@codespark.edu",
    },
    warden: {
      role: "warden",
      roleLabel: "Warden",
      fullRole: "Hostel Warden",
      displayName: "Ms. Kavitha Menon",
      initial: "W",
      email: "warden@codespark.edu",
    },
    student: {
      role: "student",
      roleLabel: "Student",
      fullRole: "Hostel Resident",
      studentId: "STU-101",
      displayName: "Karthik R",
      room: "B-101",
      initial: "S",
      email: "karthik.b101@codespark.edu",
    },
  };

  const CATEGORIES = ["Food", "Room", "Electricity", "Water", "Wi-Fi", "Others"];
  const STATUSES = ["Pending", "In Progress", "Resolved"];
  const STAFF_LIST = [
    "Unassigned",
    "Hostel Warden",
    "Mess Supervisor",
    "Electrician Team",
    "Plumbing Team",
    "Wi-Fi / IT Support",
    "Housekeeping Staff",
  ];

  const ICONS = {
    complaints: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="15" x2="12.01" y2="15"></line></svg>`,
    plusSquare: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>`,
    list: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>`,
    inbox: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>`,
    clock: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    progress: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path></svg>`,
    checkCircle: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    clockSm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    checkSm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    eye: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
    reply: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"></polyline><path d="M20 18v-2a4 4 0 0 0-4-4H4"></path></svg>`,
    clip: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>`,
    upload: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>`,
    send: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`,
  };

  /* -----------------------------------------------------------------------
     SAMPLE COMPLAINT RECORDS
     ----------------------------------------------------------------------- */
  const INITIAL_COMPLAINTS = [
    {
      id: "CMP-1005",
      studentId: "STU-101",
      studentName: "Karthik R",
      roomNumber: "B-101",
      category: "Food",
      subject: "Poor lunch quality in mess",
      description: "Food quality is not good again today. Rice was undercooked and sambar was too watery during afternoon lunch.",
      date: "2026-12-29",
      time: "01:15 PM",
      status: "Pending",
      assignedTo: "Mess Supervisor",
      attachmentName: "",
      attachmentData: null,
      response: "",
      respondedBy: "",
      respondedAt: "",
    },
    {
      id: "CMP-1004",
      studentId: "STU-101",
      studentName: "Karthik R",
      roomNumber: "B-101",
      category: "Wi-Fi",
      subject: "Frequent Wi-Fi disconnection",
      description: "Wi-Fi signal drops every 10 minutes near Room B-101 study desk during evening hours.",
      date: "2026-12-27",
      time: "07:45 PM",
      status: "In Progress",
      assignedTo: "Wi-Fi / IT Support",
      attachmentName: "speedtest.png",
      attachmentData: null,
      response: "IT team checked the Block B access point and scheduled a firmware upgrade for tomorrow morning.",
      respondedBy: "Ms. Kavitha Menon (Warden)",
      respondedAt: "28 Dec 2026 · 10:15 AM",
    },
    {
      id: "CMP-1003",
      studentId: "STU-102",
      studentName: "Vignesh S",
      roomNumber: "A-203",
      category: "Electricity",
      subject: "Ceiling fan not working",
      description: "The ceiling fan in Room A-203 stopped rotating last night. Please send an electrician to repair it.",
      date: "2026-12-27",
      time: "03:20 PM",
      status: "Resolved",
      assignedTo: "Electrician Team",
      attachmentName: "",
      attachmentData: null,
      response: "Electrician replaced the faulty capacitor and tested the fan. Working normally now.",
      respondedBy: "Ms. Kavitha Menon (Warden)",
      respondedAt: "27 Dec 2026 · 05:10 PM",
    },
    {
      id: "CMP-1002",
      studentId: "STU-103",
      studentName: "Deepak M",
      roomNumber: "C-105",
      category: "Room",
      subject: "Request for extra blanket",
      description: "Nights are getting cold in Block C. Requesting one extra blanket for Room C-105.",
      date: "2026-12-26",
      time: "09:12 PM",
      status: "Resolved",
      assignedTo: "Housekeeping Staff",
      attachmentName: "",
      attachmentData: null,
      response: "One extra blanket has been issued from the hostel store to Room C-105.",
      respondedBy: "Dr. Ramesh Nair (Admin)",
      respondedAt: "27 Dec 2026 · 09:30 AM",
    },
    {
      id: "CMP-1001",
      studentId: "STU-101",
      studentName: "Karthik R",
      roomNumber: "B-101",
      category: "Water",
      subject: "Low washroom water pressure",
      description: "Water pressure in the washroom tap is very low during morning peak hours.",
      date: "2026-12-20",
      time: "08:10 AM",
      status: "Resolved",
      assignedTo: "Plumbing Team",
      attachmentName: "",
      attachmentData: null,
      response: "Plumber cleared the blocked valve on the 1st-floor pipeline. Pressure is restored.",
      respondedBy: "Dr. Ramesh Nair (Admin)",
      respondedAt: "20 Dec 2026 · 02:40 PM",
    },
  ];

  const INITIAL_NOTIFICATIONS = [
    {
      id: "NTF-1",
      audience: "staff",
      complaintId: "CMP-1005",
      message: "New Food complaint submitted by Karthik R (Room B-101).",
      time: "29 Dec 2026 · 01:15 PM",
      read: false,
    },
    {
      id: "NTF-2",
      audience: "staff",
      complaintId: "CMP-1004",
      message: "CMP-1004 is In Progress (assigned to Wi-Fi / IT Support).",
      time: "28 Dec 2026 · 10:15 AM",
      read: false,
    },
    {
      id: "NTF-3",
      audience: "student",
      studentId: "STU-101",
      complaintId: "CMP-1004",
      message: "Warden updated your Wi-Fi complaint (CMP-1004) to In Progress.",
      time: "28 Dec 2026 · 10:15 AM",
      read: false,
    },
  ];

  /* -----------------------------------------------------------------------
     STATE
     ----------------------------------------------------------------------- */
  let state = {
    currentUser: USERS.admin,
    studentTab: "all", // "all" (Submit + My Complaints) | "submit" | "list"
    complaints: loadJSON(STORAGE_KEY, INITIAL_COMPLAINTS),
    notifications: loadJSON(NOTIF_KEY, INITIAL_NOTIFICATIONS),
    filters: { search: "", category: "All", status: "All" },
    pendingAttachment: null,
  };

  /* -----------------------------------------------------------------------
     DOM ELEMENTS
     ----------------------------------------------------------------------- */
  const el = {
    loginView: document.getElementById("loginView"),
    loginForm: document.getElementById("loginForm"),
    loginEmail: document.getElementById("loginEmail"),
    loginPassword: document.getElementById("loginPassword"),
    loginError: document.getElementById("loginError"),
    appShell: document.getElementById("appShell"),

    sidebar: document.getElementById("sidebar"),
    sidebarOverlay: document.getElementById("sidebarOverlay"),
    sidebarCloseBtn: document.getElementById("sidebarCloseBtn"),
    sidebarNav: document.getElementById("sidebarNav"),
    sidebarAvatar: document.getElementById("sidebarAvatar"),
    sidebarUserName: document.getElementById("sidebarUserName"),
    sidebarUserRole: document.getElementById("sidebarUserRole"),

    menuToggleBtn: document.getElementById("menuToggleBtn"),
    notifToggleBtn: document.getElementById("notifToggleBtn"),
    notifBadge: document.getElementById("notifBadge"),
    notifPanel: document.getElementById("notifPanel"),
    notifList: document.getElementById("notifList"),
    markAllReadBtn: document.getElementById("markAllReadBtn"),

    profileMenuBtn: document.getElementById("profileMenuBtn"),
    profileDropdown: document.getElementById("profileDropdown"),
    topbarAvatar: document.getElementById("topbarAvatar"),
    topbarRoleName: document.getElementById("topbarRoleName"),
    dropdownUserName: document.getElementById("dropdownUserName"),
    dropdownUserEmail: document.getElementById("dropdownUserEmail"),
    profileMetaList: document.getElementById("profileMetaList"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),
    sidebarLogoutBtn: document.getElementById("sidebarLogoutBtn"),
    topbarLogoutBtn: document.getElementById("topbarLogoutBtn"),

    contentArea: document.getElementById("contentArea"),

    modalBackdrop: document.getElementById("modalBackdrop"),
    modalEyebrow: document.getElementById("modalEyebrow"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    modalFooter: document.getElementById("modalFooter"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),

    toastContainer: document.getElementById("toastContainer"),
  };

  /* -----------------------------------------------------------------------
     STORAGE & HELPERS
     ----------------------------------------------------------------------- */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) { /* ignore */ }
    return fallback.map((item) => ({ ...item }));
  }

  function saveComplaints() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.complaints));
    } catch (_) {
      try {
        const slim = state.complaints.map((c) => ({ ...c, attachmentData: null }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch (__) { /* ignore */ }
    }
  }

  function saveNotifications() {
    try {
      localStorage.setItem(NOTIF_KEY, JSON.stringify(state.notifications));
    } catch (_) { /* ignore */ }
  }

  function saveRole(role) {
    try {
      if (role) localStorage.setItem(ROLE_KEY, role);
      else localStorage.removeItem(ROLE_KEY);
    } catch (_) { /* ignore */ }
  }

  function loadRole() {
    try {
      const r = localStorage.getItem(ROLE_KEY);
      if (r && USERS[r]) return r;
    } catch (_) { /* ignore */ }
    return null;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isStaff(user) {
    return user && (user.role === "admin" || user.role === "warden");
  }

  function statusClass(status) {
    if (status === "Resolved") return "status-resolved";
    if (status === "In Progress") return "status-progress";
    return "status-pending";
  }

  function statusIcon(status) {
    return status === "Resolved" ? ICONS.checkSm : ICONS.clockSm;
  }

  function formatDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${parts[2]} ${months[parseInt(parts[1], 10) - 1] || parts[1]} ${parts[0]}`;
  }

  function getNow() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    const date = `${yyyy}-${mm}-${dd}`;
    const time = `${String(h).padStart(2, "0")}:${m} ${ampm}`;
    return { date, time, label: `${formatDate(date)} · ${time}` };
  }

  function nextId(list, prefix) {
    const max = list.reduce((acc, item) => {
      const m = String(item.id).match(/(\d+)$/);
      const n = m ? parseInt(m[1], 10) : 1000;
      return n > acc ? n : acc;
    }, prefix === "CMP" ? 1000 : 0);
    return `${prefix}-${max + 1}`;
  }

  function getMyComplaints() {
    return state.complaints.filter((c) => c.studentId === state.currentUser.studentId);
  }

  function getVisibleNotifications() {
    if (isStaff(state.currentUser)) {
      return state.notifications.filter((n) => n.audience === "staff");
    }
    return state.notifications.filter(
      (n) => n.audience === "student" && n.studentId === state.currentUser.studentId
    );
  }

  function addNotification(entry) {
    const now = getNow();
    state.notifications.unshift({
      id: nextId(state.notifications, "NTF"),
      audience: entry.audience,
      studentId: entry.studentId || "",
      complaintId: entry.complaintId || "",
      message: entry.message,
      time: now.label,
      read: false,
    });
    saveNotifications();
    renderNotifications();
  }

  function getFilteredStaffComplaints() {
    const q = state.filters.search.trim().toLowerCase();
    return state.complaints.filter((c) => {
      const okCat = state.filters.category === "All" || c.category === state.filters.category;
      const okStatus = state.filters.status === "All" || c.status === state.filters.status;
      const okQuery =
        !q ||
        c.studentName.toLowerCase().includes(q) ||
        c.roomNumber.toLowerCase().includes(q) ||
        (c.subject || "").toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q);
      return okCat && okStatus && okQuery;
    });
  }

  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(16px)";
      toast.style.transition = "all 0.22s ease";
      setTimeout(() => toast.remove(), 240);
    }, 3000);
  }

  /* -----------------------------------------------------------------------
     LOGIN, LOGOUT & ROLE SWITCHING (Admin / Warden / Student)
     ----------------------------------------------------------------------- */
  function setupLoginEvents() {
    const cards = document.querySelectorAll("[data-role-card]");
    cards.forEach((card) => {
      card.addEventListener("click", () => {
        const selected = card.getAttribute("data-role-card");
        cards.forEach((c) => c.classList.toggle("active", c === card));
        const radio = card.querySelector("input[type='radio']");
        if (radio) radio.checked = true;
        if (USERS[selected]) el.loginEmail.value = USERS[selected].email;
        el.loginError.hidden = true;
      });
    });

    el.loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const checked = el.loginForm.querySelector("input[name='role']:checked");
      const role = checked ? checked.value : "admin";
      if (!el.loginEmail.value.trim() || !el.loginPassword.value.trim()) {
        el.loginError.textContent = "Please enter both email/user ID and password.";
        el.loginError.hidden = false;
        return;
      }
      el.loginError.hidden = true;
      applySessionRole(role, true);
    });
  }

  function logout() {
    saveRole(null);
    closeDropdowns();
    closeMobileSidebar();
    closeModal();
    el.appShell.hidden = true;
    el.loginView.hidden = false;
    showToast("Logged out successfully", "info");
  }

  function renderProfileDropdownInfo(user) {
    el.dropdownUserName.textContent = user.displayName;
    el.dropdownUserEmail.textContent = user.email;

    const rows =
      user.role === "student"
        ? [
            { label: "Role", value: user.fullRole },
            { label: "Student ID", value: user.studentId },
            { label: "Room Number", value: user.room },
            { label: "Permission", value: "Submit & View Own" },
          ]
        : [
            { label: "Role", value: user.fullRole },
            { label: "Access", value: "All Complaints" },
            { label: "Permission", value: "View, Respond & Update" },
          ];

    el.profileMetaList.innerHTML = rows
      .map(
        (r) => `
        <div class="profile-meta-row">
          <span>${escapeHtml(r.label)}</span>
          <strong>${escapeHtml(r.value)}</strong>
        </div>
      `
      )
      .join("");
  }

  function applySessionRole(role, notify = true) {
    const user = USERS[role];
    if (!user) return;
    state.currentUser = user;
    state.studentTab = "all";
    state.filters = { search: "", category: "All", status: "All" };
    state.pendingAttachment = null;
    saveRole(role);

    el.loginView.hidden = true;
    el.appShell.hidden = false;

    el.topbarAvatar.textContent = user.initial;
    el.topbarRoleName.textContent = user.roleLabel;
    el.sidebarAvatar.textContent = user.initial;
    el.sidebarUserName.textContent = user.displayName;
    el.sidebarUserRole.textContent = user.fullRole;
    renderProfileDropdownInfo(user);

    closeDropdowns();
    closeMobileSidebar();
    renderSidebar();
    renderNotifications();
    renderPage();

    if (notify) {
      showToast(`Signed in as ${user.displayName} (${user.roleLabel})`, "success");
    }
  }

  /* -----------------------------------------------------------------------
     SIDEBAR (ONLY Complaint Module items — zero other hostel modules)
     ----------------------------------------------------------------------- */
  function renderSidebar() {
    if (isStaff(state.currentUser)) {
      const pendingCount = state.complaints.filter((c) => c.status === "Pending").length;
      el.sidebarNav.innerHTML = `
        <button type="button" class="nav-item active" aria-current="page">
          ${ICONS.complaints}
          <span class="nav-label">Complaints</span>
          <span class="nav-badge">${pendingCount}</span>
        </button>
      `;
    } else {
      const myCount = getMyComplaints().length;
      el.sidebarNav.innerHTML = `
        <button type="button" class="nav-item ${state.studentTab === "all" ? "active" : ""}" data-student-nav="all">
          ${ICONS.complaints}
          <span class="nav-label">Complaints</span>
          <span class="nav-badge">${myCount}</span>
        </button>
        <button type="button" class="nav-item ${state.studentTab === "submit" ? "active" : ""}" data-student-nav="submit">
          ${ICONS.plusSquare}
          <span class="nav-label">Submit Complaint</span>
        </button>
        <button type="button" class="nav-item ${state.studentTab === "list" ? "active" : ""}" data-student-nav="list">
          ${ICONS.list}
          <span class="nav-label">My Complaints</span>
        </button>
      `;

      el.sidebarNav.querySelectorAll("[data-student-nav]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.studentTab = btn.getAttribute("data-student-nav");
          renderSidebar();
          renderPage();
          closeMobileSidebar();
        });
      });
    }
  }

  function toggleSidebar() {
    if (window.innerWidth <= 900) {
      const opening = !el.sidebar.classList.contains("open");
      el.sidebar.classList.toggle("open", opening);
      el.sidebarOverlay.hidden = !opening;
    } else {
      el.sidebar.classList.toggle("collapsed");
    }
  }

  function closeMobileSidebar() {
    el.sidebar.classList.remove("open");
    el.sidebarOverlay.hidden = true;
  }

  /* -----------------------------------------------------------------------
     NOTIFICATIONS DROPDOWN
     ----------------------------------------------------------------------- */
  function closeDropdowns() {
    el.notifPanel.hidden = true;
    el.profileDropdown.hidden = true;
    el.notifToggleBtn.setAttribute("aria-expanded", "false");
    el.profileMenuBtn.setAttribute("aria-expanded", "false");
  }

  function renderNotifications() {
    const list = getVisibleNotifications();
    const unread = list.filter((n) => !n.read).length;

    if (unread > 0) {
      el.notifBadge.textContent = unread > 9 ? "9+" : String(unread);
      el.notifBadge.hidden = false;
    } else {
      el.notifBadge.hidden = true;
    }

    if (list.length === 0) {
      el.notifList.innerHTML = `<div class="notif-empty">No complaint notifications yet.</div>`;
      return;
    }

    el.notifList.innerHTML = list
      .map(
        (n) => `
        <button type="button" class="notif-item ${n.read ? "" : "unread"}" data-notif-id="${escapeHtml(n.id)}" data-complaint-id="${escapeHtml(n.complaintId)}">
          <span class="notif-dot" aria-hidden="true"></span>
          <div class="notif-item-body">
            <p>${escapeHtml(n.message)}</p>
            <div class="notif-item-meta">
              <span>${escapeHtml(n.time)}</span>
              <span>${n.read ? "Read" : "Unread"}</span>
            </div>
          </div>
        </button>
      `
      )
      .join("");

    el.notifList.querySelectorAll("[data-notif-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nid = btn.getAttribute("data-notif-id");
        const cid = btn.getAttribute("data-complaint-id");
        const found = state.notifications.find((item) => item.id === nid);
        if (found) {
          found.read = true;
          saveNotifications();
          renderNotifications();
        }
        closeDropdowns();
        if (cid) openViewModal(cid);
      });
    });
  }

  /* -----------------------------------------------------------------------
     PAGE ROUTER
     ----------------------------------------------------------------------- */
  function renderPage() {
    if (isStaff(state.currentUser)) {
      renderStaffComplaintPage();
    } else {
      renderStudentComplaintPage();
    }
  }

  /* -----------------------------------------------------------------------
     1. ADMIN / WARDEN COMPLAINT INTERFACE
     ----------------------------------------------------------------------- */
  function renderStaffComplaintPage() {
    const user = state.currentUser;
    const total = state.complaints.length;
    const pending = state.complaints.filter((c) => c.status === "Pending").length;
    const inProgress = state.complaints.filter((c) => c.status === "In Progress").length;
    const resolved = state.complaints.filter((c) => c.status === "Resolved").length;

    const categoryOptions = ["All", ...CATEGORIES]
      .map(
        (cat) =>
          `<option value="${escapeHtml(cat)}" ${
            state.filters.category === cat ? "selected" : ""
          }>${cat === "All" ? "All Categories" : escapeHtml(cat)}</option>`
      )
      .join("");

    const statusOptions = ["All", ...STATUSES]
      .map(
        (st) =>
          `<option value="${escapeHtml(st)}" ${
            state.filters.status === st ? "selected" : ""
          }>${st === "All" ? "All Statuses" : escapeHtml(st)}</option>`
      )
      .join("");

    el.contentArea.innerHTML = `
      <div class="page-heading">
        <div class="page-heading-left">
          <span class="page-heading-icon" aria-hidden="true">${ICONS.complaints}</span>
          <div>
            <h1>Complaint Management</h1>
            <p>View all student complaints, respond with notes, and update resolution status.</p>
          </div>
        </div>
        <span class="role-pill">${escapeHtml(user.roleLabel)} Interface</span>
      </div>

      <!-- Summary Cards (exact theme match to CodeSpark uploaded screenshot) -->
      <section class="stats-grid" aria-label="Complaint Summary">
        <article class="stat-card">
          <div class="stat-label-row"><span class="stat-dot blue"></span><span>Total Complaints</span></div>
          <div class="stat-value-row"><span class="stat-value">${total}</span><span class="stat-unit">total</span></div>
        </article>

        <article class="stat-card">
          <div class="stat-label-row"><span class="stat-dot red"></span><span>Pending Complaints</span></div>
          <div class="stat-value-row"><span class="stat-value">${pending}</span><span class="stat-unit">pending</span></div>
        </article>

        <article class="stat-card">
          <div class="stat-label-row"><span class="stat-dot amber"></span><span>In Progress Complaints</span></div>
          <div class="stat-value-row"><span class="stat-value">${inProgress}</span><span class="stat-unit">active</span></div>
        </article>

        <article class="stat-card">
          <div class="stat-label-row"><span class="stat-dot green"></span><span>Resolved Complaints</span></div>
          <div class="stat-value-row"><span class="stat-value">${resolved}</span><span class="stat-unit">closed</span></div>
        </article>
      </section>

      <!-- Complaint Details Table -->
      <section class="panel" aria-label="Complaint Details">
        <div class="panel-header">
          <div class="panel-title-wrap">
            <span class="panel-title-icon" aria-hidden="true">${ICONS.list}</span>
            <div>
              <h2 class="panel-title">Complaint Details</h2>
              <p class="panel-desc">Manage student complaints across all hostel blocks.</p>
            </div>
          </div>

          <div class="toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input
                type="search"
                id="staffSearchInput"
                class="form-control"
                placeholder="Search student, room, subject..."
                value="${escapeHtml(state.filters.search)}"
                aria-label="Search complaints"
              />
            </div>
            <select id="staffCategoryFilter" class="form-control filter-select" aria-label="Filter by category">
              ${categoryOptions}
            </select>
            <select id="staffStatusFilter" class="form-control filter-select" aria-label="Filter by status">
              ${statusOptions}
            </select>
          </div>
        </div>

        <div class="table-wrap" id="staffTableWrap"></div>
      </section>
    `;

    renderStaffTableRows();

    document.getElementById("staffSearchInput").addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      renderStaffTableRows();
    });
    document.getElementById("staffCategoryFilter").addEventListener("change", (e) => {
      state.filters.category = e.target.value;
      renderStaffTableRows();
    });
    document.getElementById("staffStatusFilter").addEventListener("change", (e) => {
      state.filters.status = e.target.value;
      renderStaffTableRows();
    });
  }

  function renderStaffTableRows() {
    const wrap = document.getElementById("staffTableWrap");
    if (!wrap) return;

    const rows = getFilteredStaffComplaints();
    if (rows.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state">
          <h3>No complaints match your filters</h3>
          <p>Try clearing your search text or selecting All Categories / All Statuses.</p>
        </div>
      `;
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Student Name</th>
            <th>Room Number</th>
            <th>Complaint Category</th>
            <th>Complaint Description</th>
            <th>Submitted Date</th>
            <th>Complaint Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (c) => `
            <tr>
              <td>
                <span class="student-name">${escapeHtml(c.studentName)}</span>
                <span class="student-sub">${escapeHtml(c.id)} · ${escapeHtml(c.studentId)}</span>
              </td>
              <td><span class="room-chip">${escapeHtml(c.roomNumber)}</span></td>
              <td><span class="category-tag">${escapeHtml(c.category)}</span></td>
              <td class="desc-cell">
                <div class="subject-line">${escapeHtml(c.subject)}</div>
                <div class="desc-text">${escapeHtml(c.description)}</div>
                ${
                  c.attachmentName
                    ? `<div class="meta-line"><span class="meta-inline">${ICONS.clip} ${escapeHtml(c.attachmentName)}</span></div>`
                    : ""
                }
              </td>
              <td class="date-cell">
                <strong>${escapeHtml(formatDate(c.date))}</strong>
                <span>${escapeHtml(c.time)}</span>
              </td>
              <td>
                <span class="status-badge ${statusClass(c.status)}">
                  ${statusIcon(c.status)} ${escapeHtml(c.status)}
                </span>
              </td>
              <td>
                <div class="actions-cell">
                  <button type="button" class="btn btn-outline btn-sm" data-action="view" data-id="${escapeHtml(c.id)}">
                    ${ICONS.eye} View
                  </button>
                  <button type="button" class="btn btn-primary btn-sm" data-action="respond" data-id="${escapeHtml(c.id)}">
                    ${ICONS.reply} Respond
                  </button>
                  <select class="status-select" data-action="status" data-id="${escapeHtml(c.id)}" aria-label="Update status for ${escapeHtml(c.id)}">
                    ${STATUSES.map(
                      (st) =>
                        `<option value="${escapeHtml(st)}" ${
                          c.status === st ? "selected" : ""
                        }>${escapeHtml(st)}</option>`
                    ).join("")}
                  </select>
                </div>
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll("[data-action='view']").forEach((btn) => {
      btn.addEventListener("click", () => openViewModal(btn.getAttribute("data-id")));
    });
    wrap.querySelectorAll("[data-action='respond']").forEach((btn) => {
      btn.addEventListener("click", () => openRespondModal(btn.getAttribute("data-id")));
    });
    wrap.querySelectorAll("[data-action='status']").forEach((select) => {
      select.addEventListener("change", () => {
        updateStatus(select.getAttribute("data-id"), select.value);
      });
    });
  }

  function updateStatus(id, newStatus) {
    if (!isStaff(state.currentUser) || !STATUSES.includes(newStatus)) return;
    const c = state.complaints.find((item) => item.id === id);
    if (!c) return;

    c.status = newStatus;
    saveComplaints();

    addNotification({
      audience: "student",
      studentId: c.studentId,
      complaintId: c.id,
      message: `${state.currentUser.roleLabel} updated "${c.subject}" (${c.id}) to ${newStatus}.`,
    });

    renderSidebar();
    renderStaffComplaintPage();
    showToast(`${c.id} status updated to "${newStatus}"`, "success");
  }

  /* -----------------------------------------------------------------------
     2. STUDENT COMPLAINT INTERFACE (Submit Form + Read-Only My Complaints)
     ----------------------------------------------------------------------- */
  function renderStudentComplaintPage() {
    const user = state.currentUser;
    const mine = getMyComplaints();
    const showForm = state.studentTab === "all" || state.studentTab === "submit";
    const showList = state.studentTab === "all" || state.studentTab === "list";

    const formSection = showForm
      ? `
      <section class="panel" aria-label="Submit Complaint Form">
        <div class="panel-header">
          <div class="panel-title-wrap">
            <span class="panel-title-icon" aria-hidden="true">${ICONS.plusSquare}</span>
            <div>
              <h2 class="panel-title">Submit Complaint</h2>
              <p class="panel-desc">Report a hostel issue (${escapeHtml(user.displayName)} &middot; Room ${escapeHtml(user.room)}).</p>
            </div>
          </div>
        </div>
        <div class="panel-body">
          <form id="studentComplaintForm" novalidate>
            <div class="form-grid-two">
              <div class="form-group">
                <label for="complaintCategory"><span>Complaint Category <span class="req">*</span></span></label>
                <select id="complaintCategory" class="form-control" required>
                  <option value="">Select Category</option>
                  ${CATEGORIES.map(
                    (cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`
                  ).join("")}
                </select>
              </div>

              <div class="form-group">
                <label for="complaintSubject"><span>Complaint Subject <span class="req">*</span></span></label>
                <input
                  type="text"
                  id="complaintSubject"
                  class="form-control"
                  maxlength="100"
                  placeholder="Short title (e.g., Ceiling fan not working)"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label for="complaintDescription">
                <span>Complaint Description <span class="req">*</span></span>
                <span class="label-hint" id="descCounter">0 / 600</span>
              </label>
              <textarea
                id="complaintDescription"
                class="form-control"
                maxlength="600"
                placeholder="Describe your issue clearly (location, timing, urgency)..."
                required
              ></textarea>
            </div>

            <div class="form-group">
              <label for="complaintAttachment"><span>Attach Image / File <span class="label-hint">(Optional, Max 5MB)</span></span></label>
              <div class="file-dropzone" id="fileDropzone">
                <div class="file-dropzone-info">
                  <span class="file-dropzone-icon" aria-hidden="true">${ICONS.upload}</span>
                  <div>
                    <strong id="fileTitle">Click to attach or drag and drop</strong>
                    <span id="fileSub">Images (PNG, JPG) or PDF</span>
                  </div>
                </div>
                <button type="button" id="clearFileBtn" class="btn btn-outline btn-sm file-clear-btn" hidden>
                  Remove
                </button>
                <input type="file" id="complaintAttachment" accept="image/*,.pdf" />
              </div>
            </div>

            <div id="studentFormError" class="form-error" role="alert" hidden></div>

            <div class="form-footer-row">
              <span class="helper-text">Your complaint will be sent to the Hostel Admin &amp; Warden.</span>
              <button type="submit" class="btn btn-primary btn-lg">
                ${ICONS.send} Submit Complaint
              </button>
            </div>
          </form>
        </div>
      </section>
      `
      : "";

    const listSection = showList
      ? `
      <section class="panel" aria-label="My Complaints">
        <div class="panel-header">
          <div class="panel-title-wrap">
            <span class="panel-title-icon" aria-hidden="true">${ICONS.list}</span>
            <div>
              <h2 class="panel-title">My Complaints (${mine.length})</h2>
              <p class="panel-desc">Track status and read Admin / Warden responses for your submitted complaints.</p>
            </div>
          </div>
        </div>
        <div class="table-wrap" id="studentTableWrap"></div>
      </section>
      `
      : "";

    el.contentArea.innerHTML = `
      <div class="page-heading">
        <div class="page-heading-left">
          <span class="page-heading-icon" aria-hidden="true">${ICONS.complaints}</span>
          <div>
            <h1>Student Complaints</h1>
            <p>Submit hostel complaints and track responses from the Admin / Warden.</p>
          </div>
        </div>
        <span class="role-pill">Student Interface &middot; Room ${escapeHtml(user.room)}</span>
      </div>

      ${formSection}
      ${listSection}
    `;

    if (showForm) wireStudentForm();
    if (showList) renderStudentTable(mine);
  }

  function wireStudentForm() {
    const form = document.getElementById("studentComplaintForm");
    const catEl = document.getElementById("complaintCategory");
    const subjEl = document.getElementById("complaintSubject");
    const descEl = document.getElementById("complaintDescription");
    const counterEl = document.getElementById("descCounter");
    const dropzone = document.getElementById("fileDropzone");
    const fileInput = document.getElementById("complaintAttachment");
    const fileTitle = document.getElementById("fileTitle");
    const fileSub = document.getElementById("fileSub");
    const clearBtn = document.getElementById("clearFileBtn");
    const errEl = document.getElementById("studentFormError");

    state.pendingAttachment = null;

    descEl.addEventListener("input", () => {
      counterEl.textContent = `${descEl.value.length} / 600`;
    });

    function handleFile(file) {
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        errEl.textContent = "File exceeds the 5 MB limit. Please choose a smaller file.";
        errEl.hidden = false;
        fileInput.value = "";
        return;
      }
      errEl.hidden = true;
      fileTitle.textContent = file.name;
      fileSub.textContent = `${Math.max(1, Math.round(file.size / 1024))} KB attached`;
      clearBtn.hidden = false;

      if (file.type.startsWith("image/") && file.size <= 450 * 1024) {
        const reader = new FileReader();
        reader.onload = () => {
          state.pendingAttachment = { name: file.name, dataUrl: reader.result };
        };
        reader.readAsDataURL(file);
      } else {
        state.pendingAttachment = { name: file.name, dataUrl: null };
      }
    }

    fileInput.addEventListener("change", () => handleFile(fileInput.files && fileInput.files[0]));

    ["dragenter", "dragover"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        if (evt === "drop" && e.dataTransfer && e.dataTransfer.files[0]) {
          handleFile(e.dataTransfer.files[0]);
        }
      });
    });

    clearBtn.addEventListener("click", () => {
      fileInput.value = "";
      state.pendingAttachment = null;
      fileTitle.textContent = "Click to attach or drag and drop";
      fileSub.textContent = "Images (PNG, JPG) or PDF";
      clearBtn.hidden = true;
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const category = catEl.value.trim();
      const subject = subjEl.value.trim();
      const description = descEl.value.trim();

      if (!category) {
        errEl.textContent = "Please select a complaint category.";
        errEl.hidden = false;
        catEl.focus();
        return;
      }
      if (subject.length < 4) {
        errEl.textContent = "Please enter a brief complaint subject (at least 4 characters).";
        errEl.hidden = false;
        subjEl.focus();
        return;
      }
      if (description.length < 10) {
        errEl.textContent = "Please enter a complaint description (at least 10 characters).";
        errEl.hidden = false;
        descEl.focus();
        return;
      }
      errEl.hidden = true;

      const now = getNow();
      const record = {
        id: nextId(state.complaints, "CMP"),
        studentId: state.currentUser.studentId,
        studentName: state.currentUser.displayName,
        roomNumber: state.currentUser.room,
        category,
        subject,
        description,
        date: now.date,
        time: now.time,
        status: "Pending",
        assignedTo: "Unassigned",
        attachmentName: state.pendingAttachment ? state.pendingAttachment.name : "",
        attachmentData: state.pendingAttachment ? state.pendingAttachment.dataUrl : null,
        response: "",
        respondedBy: "",
        respondedAt: "",
      };

      state.complaints.unshift(record);
      state.pendingAttachment = null;
      saveComplaints();

      addNotification({
        audience: "staff",
        complaintId: record.id,
        message: `New ${category} complaint (${record.id}) from ${record.studentName}: ${subject}.`,
      });

      state.studentTab = "all";
      renderSidebar();
      renderPage();
      showToast(`Complaint ${record.id} submitted successfully!`, "success");
    });
  }

  function renderStudentTable(list) {
    const wrap = document.getElementById("studentTableWrap");
    if (!wrap) return;

    if (list.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state">
          <h3>No complaints submitted yet</h3>
          <p>Use the form above to submit your first hostel complaint.</p>
        </div>
      `;
      return;
    }

    wrap.innerHTML = `
      <table class="data-table student-table">
        <thead>
          <tr>
            <th>Complaint</th>
            <th>Category</th>
            <th>Submitted Date</th>
            <th>Status</th>
            <th>Admin / Warden Response</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map(
              (c) => `
            <tr>
              <td class="desc-cell">
                <div class="subject-line">${escapeHtml(c.subject)}</div>
                <div class="desc-text">${escapeHtml(c.description)}</div>
              </td>
              <td><span class="category-tag">${escapeHtml(c.category)}</span></td>
              <td class="date-cell">
                <strong>${escapeHtml(formatDate(c.date))}</strong>
                <span>${escapeHtml(c.time)}</span>
              </td>
              <td>
                <span class="status-badge ${statusClass(c.status)}">
                  ${statusIcon(c.status)} ${escapeHtml(c.status)}
                </span>
              </td>
              <td>
                ${
                  c.response
                    ? `<div class="response-preview">${escapeHtml(c.response)}</div>`
                    : `<span class="response-pending-text">Awaiting response</span>`
                }
              </td>
              <td>
                <button type="button" class="btn btn-outline btn-sm" data-student-view="${escapeHtml(c.id)}">
                  ${ICONS.eye} View
                </button>
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    `;

    // Read-only view only — Students CANNOT respond or update status
    wrap.querySelectorAll("[data-student-view]").forEach((btn) => {
      btn.addEventListener("click", () => openViewModal(btn.getAttribute("data-student-view")));
    });
  }

  /* -----------------------------------------------------------------------
     MODALS: VIEW DETAILS (Both Roles) & RESPOND (Admin / Warden Only)
     ----------------------------------------------------------------------- */
  function openViewModal(id) {
    const c = state.complaints.find((item) => item.id === id);
    if (!c) return;
    if (state.currentUser.role === "student" && c.studentId !== state.currentUser.studentId) {
      return;
    }

    el.modalEyebrow.textContent = "COMPLAINT DETAILS";
    el.modalTitle.textContent = `${c.id} · ${c.subject}`;

    const step1 = c.status === "Pending" ? "active" : "done";
    const step2 = c.status === "In Progress" ? "active" : c.status === "Resolved" ? "done" : "";
    const step3 = c.status === "Resolved" ? "done" : "";

    const attachmentHtml = c.attachmentName
      ? `
        <div class="detail-box">
          <label>Attached File</label>
          <div class="attachment-preview">${ICONS.clip} <span>${escapeHtml(c.attachmentName)}</span></div>
          ${
            c.attachmentData
              ? `<img src="${c.attachmentData}" alt="${escapeHtml(c.attachmentName)}" class="attachment-image" />`
              : `<p style="font-size:12px;color:var(--text-muted);margin-top:6px;">File reference recorded (frontend-only prototype).</p>`
          }
        </div>
      `
      : "";

    const responseHtml = c.response
      ? `
        <div class="response-box">
          <div class="response-box-meta">
            <span>Admin / Warden Response · ${escapeHtml(c.respondedBy || "Hostel Staff")}</span>
            <span>${escapeHtml(c.respondedAt || "")}</span>
          </div>
          <p>${escapeHtml(c.response)}</p>
        </div>
      `
      : `
        <div class="detail-box" style="background:var(--pending-bg);border-color:var(--pending-border);">
          <label style="color:var(--pending-text);">Admin / Warden Response</label>
          <p style="font-size:13px;color:var(--pending-text);">No response yet. Pending review.</p>
        </div>
      `;

    el.modalBody.innerHTML = `
      <div class="workflow-tracker" aria-label="Complaint Status Progress">
        <div class="wt-step ${step1}"><span class="wt-num">1</span> Pending</div>
        <div class="wt-step ${step2}"><span class="wt-num">2</span> In Progress</div>
        <div class="wt-step ${step3}"><span class="wt-num">3</span> Resolved</div>
      </div>

      <div class="detail-grid">
        <div class="detail-item"><label>Student Name</label><strong>${escapeHtml(c.studentName)}</strong></div>
        <div class="detail-item"><label>Room Number</label><strong>${escapeHtml(c.roomNumber)}</strong></div>
        <div class="detail-item"><label>Category</label><strong>${escapeHtml(c.category)}</strong></div>
        <div class="detail-item"><label>Submitted Date</label><strong>${escapeHtml(formatDate(c.date))} · ${escapeHtml(c.time)}</strong></div>
      </div>

      <div class="detail-box">
        <label>Complaint Description</label>
        <p>${escapeHtml(c.description)}</p>
      </div>

      ${attachmentHtml}
      ${responseHtml}
    `;

    if (isStaff(state.currentUser)) {
      el.modalFooter.innerHTML = `
        <button type="button" class="btn btn-outline" id="modalDismissBtn">Close</button>
        <button type="button" class="btn btn-primary" id="modalRespondBtn">${ICONS.reply} Respond / Update Status</button>
      `;
      document.getElementById("modalDismissBtn").addEventListener("click", closeModal);
      document.getElementById("modalRespondBtn").addEventListener("click", () => openRespondModal(c.id));
    } else {
      el.modalFooter.innerHTML = `<button type="button" class="btn btn-primary" id="modalDismissBtn">Close</button>`;
      document.getElementById("modalDismissBtn").addEventListener("click", closeModal);
    }

    el.modalBackdrop.hidden = false;
  }

  function openRespondModal(id) {
    if (!isStaff(state.currentUser)) return; // Strict permission guard
    const c = state.complaints.find((item) => item.id === id);
    if (!c) return;

    el.modalEyebrow.textContent = "RESPOND TO COMPLAINT";
    el.modalTitle.textContent = `${c.id} · ${c.studentName} (${c.roomNumber})`;

    el.modalBody.innerHTML = `
      <div class="detail-box" style="background:var(--brand-soft);border-color:var(--brand-border);">
        <label>${escapeHtml(c.category)} · ${escapeHtml(c.subject)}</label>
        <p>${escapeHtml(c.description)}</p>
      </div>

      <div class="modal-two-col">
        <div class="form-group">
          <label for="respondAssign">Assign Staff (Optional)</label>
          <select id="respondAssign" class="form-control">
            ${STAFF_LIST.map(
              (s) =>
                `<option value="${escapeHtml(s)}" ${
                  (c.assignedTo || "Unassigned") === s ? "selected" : ""
                }>${escapeHtml(s)}</option>`
            ).join("")}
          </select>
        </div>

        <div class="form-group">
          <label for="respondStatus">Complaint Status</label>
          <select id="respondStatus" class="form-control">
            ${STATUSES.map(
              (st) =>
                `<option value="${escapeHtml(st)}" ${
                  c.status === st ? "selected" : ""
                }>${escapeHtml(st)}</option>`
            ).join("")}
          </select>
        </div>
      </div>

      <div class="form-group" style="margin-bottom:0;">
        <label for="respondText"><span>${escapeHtml(state.currentUser.roleLabel)} Response <span class="req">*</span></span></label>
        <textarea id="respondText" class="form-control" placeholder="Write your response or resolution notes for the student...">${escapeHtml(c.response || "")}</textarea>
      </div>

      <div id="respondError" class="form-error" style="margin-bottom:0;" hidden></div>
    `;

    el.modalFooter.innerHTML = `
      <button type="button" class="btn btn-outline" id="respondCancelBtn">Cancel</button>
      <button type="button" class="btn btn-primary" id="respondSaveBtn">Save Response</button>
    `;

    document.getElementById("respondCancelBtn").addEventListener("click", closeModal);
    document.getElementById("respondSaveBtn").addEventListener("click", () => {
      const assignedTo = document.getElementById("respondAssign").value;
      const status = document.getElementById("respondStatus").value;
      const message = document.getElementById("respondText").value.trim();
      const errBox = document.getElementById("respondError");

      if (!message) {
        errBox.textContent = "Please write a response before saving.";
        errBox.hidden = false;
        return;
      }

      const now = getNow();
      c.assignedTo = assignedTo;
      c.status = status;
      c.response = message;
      c.respondedBy = `${state.currentUser.displayName} (${state.currentUser.roleLabel})`;
      c.respondedAt = now.label;
      saveComplaints();

      addNotification({
        audience: "student",
        studentId: c.studentId,
        complaintId: c.id,
        message: `${state.currentUser.roleLabel} responded to "${c.subject}" (${status}).`,
      });

      closeModal();
      renderSidebar();
      renderStaffComplaintPage();
      showToast(`Response saved for ${c.id} (${status})`, "success");
    });

    el.modalBackdrop.hidden = false;
    setTimeout(() => document.getElementById("respondText")?.focus(), 40);
  }

  function closeModal() {
    el.modalBackdrop.hidden = true;
    el.modalBody.innerHTML = "";
    el.modalFooter.innerHTML = "";
  }

  /* -----------------------------------------------------------------------
     INIT
     ----------------------------------------------------------------------- */
  function init() {
    setupLoginEvents();

    el.menuToggleBtn.addEventListener("click", toggleSidebar);
    el.sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
    el.sidebarOverlay.addEventListener("click", closeMobileSidebar);
    el.sidebarLogoutBtn.addEventListener("click", logout);
    el.topbarLogoutBtn.addEventListener("click", logout);

    el.notifToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = el.notifPanel.hidden;
      closeDropdowns();
      el.notifPanel.hidden = !open;
      el.notifToggleBtn.setAttribute("aria-expanded", String(open));
    });

    el.markAllReadBtn.addEventListener("click", () => {
      const visibleIds = new Set(getVisibleNotifications().map((n) => n.id));
      state.notifications.forEach((n) => {
        if (visibleIds.has(n.id)) n.read = true;
      });
      saveNotifications();
      renderNotifications();
    });

    el.profileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = el.profileDropdown.hidden;
      closeDropdowns();
      el.profileDropdown.hidden = !open;
      el.profileMenuBtn.setAttribute("aria-expanded", String(open));
    });

    el.resetDemoBtn.addEventListener("click", () => {
      state.complaints = INITIAL_COMPLAINTS.map((i) => ({ ...i }));
      state.notifications = INITIAL_NOTIFICATIONS.map((i) => ({ ...i }));
      saveComplaints();
      saveNotifications();
      closeDropdowns();
      renderSidebar();
      renderNotifications();
      renderPage();
      showToast("Sample complaints restored.", "warning");
    });

    document.addEventListener("click", (e) => {
      if (
        !el.notifPanel.contains(e.target) &&
        !el.notifToggleBtn.contains(e.target) &&
        !el.profileDropdown.contains(e.target) &&
        !el.profileMenuBtn.contains(e.target)
      ) {
        closeDropdowns();
      }
    });

    el.modalCloseBtn.addEventListener("click", closeModal);
    el.modalBackdrop.addEventListener("click", (e) => {
      if (e.target === el.modalBackdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDropdowns();
        if (!el.modalBackdrop.hidden) closeModal();
      }
    });

    const savedRole = loadRole();
    if (savedRole) {
      applySessionRole(savedRole, false);
    }
  }

  init();
})();
