/* Shared Flowboard Sidebar (240px), Header (72px), Notification Drawer & User Menu. */
window.Layout = (function () {
  let currentUser = null;

  const ADMIN_NAV = [
    { id: "fees", label: "Fee Management", href: "/fee-management", icon: "fees" },
    { id: "reports", label: "Financial Reports", href: "/financial-reports", icon: "reports" },
    { id: "structures", label: "Fee Structures", href: "/fee-structures", icon: "structures" },
    { id: "expenses", label: "Expenses", href: "/expenses", icon: "expenses" },
    { id: "receipts", label: "Receipts & Invoices", href: "/receipts", icon: "receipts" },
  ];
  const WARDEN_NAV = [
    { id: "warden", label: "Hostel Fee Status", href: "/warden", icon: "shield" },
  ];
  const STUDENT_NAV = [
    { id: "student", label: "My Fees & Receipts", href: "/student", icon: "fees" },
  ];

  async function init(opts) {
    // opts: { activePage, title, subtitle, searchPlaceholder, onSearch, headerRightHtml }
    const user = await HF.api("/api/auth/me");
    currentUser = user;

    let navItems = STUDENT_NAV;
    if (user.role === "ADMIN") navItems = ADMIN_NAV;
    else if (user.role === "WARDEN") navItems = WARDEN_NAV;

    const sidebarEl = document.getElementById("hfSidebar");
    if (sidebarEl) {
      sidebarEl.innerHTML = `
        <div class="brand">
          <div class="brand-mark">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round">
              <path d="M4 9c3-2 6-2 9 0s5 2 7 0"/><path d="M4 14c3-2 6-2 9 0s5 2 7 0"/><path d="M4 19c3-2 6-2 9 0s5 2 7 0"/>
            </svg>
          </div>
          <div>
            <div class="brand-title">HostelFlow</div>
            <div class="brand-sub">Flowboard Hostel</div>
          </div>
        </div>
        <nav class="nav-list" aria-label="Main navigation">
          ${navItems.map(n => `
            <a class="nav-item ${n.id === opts.activePage ? "active" : ""}" href="${n.href}">
              ${Icons.get(n.icon, 18)}
              <span>${HF.esc(n.label)}</span>
            </a>`).join("")}
        </nav>
        <div class="sidebar-promo">
          <div class="sidebar-promo-title">HostelFlow v2.5</div>
          <div class="sidebar-promo-desc">Exact INR ledger &amp; role-based financial controls for 1,000+ residents.</div>
          <div class="sidebar-promo-preview" aria-hidden="true">
            <div class="promo-mini-bars">
              <span style="height:45%"></span><span class="alt" style="height:30%"></span>
              <span style="height:78%"></span><span class="alt" style="height:42%"></span>
              <span style="height:95%"></span><span class="alt" style="height:55%"></span>
            </div>
          </div>
          <div class="sidebar-promo-link" onclick="Layout.showRoleSummary()">${Icons.get("shield", 14)} Role: ${HF.esc(user.role)}</div>
        </div>`;
    }

    const topbarEl = document.getElementById("hfTopbar");
    if (topbarEl) {
      topbarEl.innerHTML = `
        <div class="topbar-left">
          <button class="mobile-menu-btn" id="hfMenuBtn" aria-label="Toggle menu">${Icons.get("menu", 20)}</button>
          <div>
            <h1 class="page-title">${HF.esc(opts.title)}</h1>
            <p class="page-subtitle" id="hfPageSubtitle">${HF.esc(opts.subtitle || "")}</p>
          </div>
        </div>
        <div class="topbar-right">
          ${opts.headerRightHtml || ""}
          ${opts.showSearch !== false ? `
          <div class="topbar-search">
            ${Icons.get("search", 16)}
            <input type="text" id="hfGlobalSearch" placeholder="${HF.esc(opts.searchPlaceholder || "Search student, room, or ID...")}" />
            <span class="kbd-hint">⌘K</span>
          </div>` : ""}
          <button class="icon-btn" id="hfNotifBtn" aria-label="Notifications">
            ${Icons.get("bell", 18)}
            <span class="notif-badge" id="hfNotifBadge" style="display:none">0</span>
          </button>
          <div class="user-pill" id="hfUserPill">
            <div class="avatar">${HF.esc(HF.initials(user.full_name))}</div>
            <div class="user-meta">
              <div class="user-role">${HF.esc(user.role)}${user.assigned_hostel_name ? " · " + HF.esc(user.assigned_hostel_name.split(" ")[0]) : ""}</div>
              <div class="user-name">${HF.esc(user.full_name)}</div>
            </div>
            <div class="user-menu" id="hfUserMenu">
              <div class="user-menu-head">
                <div style="font-weight:700;font-size:13px">${HF.esc(user.full_name)}</div>
                <div style="font-size:11.5px;color:var(--text-secondary)">${HF.esc(user.email)}</div>
              </div>
              <button id="hfLogoutBtn">${Icons.get("logout", 15)} Sign Out</button>
            </div>
          </div>
        </div>`;
    }

    ensureNotificationDrawer();

    // Wire events
    const menuBtn = document.getElementById("hfMenuBtn");
    if (menuBtn && sidebarEl) {
      menuBtn.addEventListener("click", () => sidebarEl.classList.toggle("open"));
    }
    const pill = document.getElementById("hfUserPill");
    const menu = document.getElementById("hfUserMenu");
    if (pill && menu) {
      pill.addEventListener("click", (e) => {
        e.stopPropagation();
        menu.classList.toggle("open");
      });
      document.addEventListener("click", () => menu.classList.remove("open"));
    }
    const logoutBtn = document.getElementById("hfLogoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await HF.api("/api/auth/logout", { method: "POST" });
        window.location.href = "/login";
      });
    }
    const searchInput = document.getElementById("hfGlobalSearch");
    if (searchInput && opts.onSearch) {
      searchInput.addEventListener("input", HF.debounce((e) => opts.onSearch(e.target.value), 300));
      document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          searchInput.focus();
        }
      });
    }

    const notifBtn = document.getElementById("hfNotifBtn");
    if (notifBtn) notifBtn.addEventListener("click", openNotifications);

    refreshUnreadCount();
    return user;
  }

  function ensureNotificationDrawer() {
    if (document.getElementById("hfNotifDrawer")) return;
    const d = document.createElement("div");
    d.id = "hfNotifDrawer";
    d.className = "drawer-backdrop";
    d.innerHTML = `
      <div class="drawer" role="dialog" aria-label="Notifications">
        <div class="modal-head">
          <h3>Fee Notifications</h3>
          <div style="display:flex;gap:6px;align-items:center">
            <button class="btn btn-secondary btn-sm" id="hfMarkAllReadBtn">Mark all read</button>
            <button class="modal-close" id="hfCloseNotifBtn">&times;</button>
          </div>
        </div>
        <div id="hfNotifList" style="flex:1;overflow-y:auto"></div>
      </div>`;
    document.body.appendChild(d);
    d.addEventListener("click", (e) => { if (e.target === d) d.classList.remove("open"); });
    document.getElementById("hfCloseNotifBtn").addEventListener("click", () => d.classList.remove("open"));
    document.getElementById("hfMarkAllReadBtn").addEventListener("click", async () => {
      await HF.api("/api/notifications/mark-all-read", { method: "POST" });
      refreshUnreadCount();
      openNotifications();
    });
  }

  async function refreshUnreadCount() {
    try {
      const data = await HF.api("/api/notifications?unread_only=true&limit=1");
      const badge = document.getElementById("hfNotifBadge");
      if (!badge) return;
      if (data.unread_count > 0) {
        badge.textContent = data.unread_count > 99 ? "99+" : data.unread_count;
        badge.style.display = "flex";
      } else {
        badge.style.display = "none";
      }
    } catch (_) {}
  }

  async function openNotifications() {
    const drawer = document.getElementById("hfNotifDrawer");
    const list = document.getElementById("hfNotifList");
    drawer.classList.add("open");
    list.innerHTML = `<div class="loading-state">Loading notifications…</div>`;
    try {
      const data = await HF.api("/api/notifications?limit=40");
      if (!data.items.length) {
        list.innerHTML = `<div class="empty-state">You're all caught up. No notifications yet.</div>`;
        return;
      }
      list.innerHTML = data.items.map(n => `
        <div class="notif-item ${n.is_read ? "" : "unread"}" data-id="${n.id}">
          <div class="notif-title">${HF.esc(n.title)}</div>
          <div class="notif-msg">${HF.esc(n.message)}</div>
          <div class="notif-meta">
            <span>${n.amount_due != null ? "Due: " + HF.formatINR(n.amount_due, 0) : HF.esc(n.type.replace(/_/g, " "))}</span>
            <span>${HF.formatDate(n.created_at)}</span>
          </div>
        </div>`).join("");
      list.querySelectorAll(".notif-item.unread").forEach(el => {
        el.addEventListener("click", async () => {
          await HF.api(`/api/notifications/${el.dataset.id}/read`, { method: "POST" });
          el.classList.remove("unread");
          refreshUnreadCount();
        });
      });
    } catch (err) {
      list.innerHTML = `<div class="empty-state">${HF.esc(err.message)}</div>`;
    }
  }

  function showRoleSummary() {
    if (!currentUser) return;
    const desc = {
      ADMIN: "Full financial visibility: configure fees, generate charges, record/reverse payments, manage expenses, and export all reports.",
      WARDEN: "Restricted operational access: view assigned hostel students, fee status, due dates, and restriction flags only.",
      STUDENT: "Private personal access: view only your own fees, payment history, receipts, and notifications.",
    }[currentUser.role] || "";
    HF.toast(`${currentUser.role}: ${desc}`, "info");
  }

  return { init, refreshUnreadCount, openNotifications, showRoleSummary, getUser: () => currentUser };
})();
