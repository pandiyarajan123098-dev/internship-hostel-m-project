/* Shared API client, Indian Rupee formatting, toast notifications, and helpers. */
window.HF = (function () {
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatINR(value, decimals = 0) {
    const num = Number(value || 0);
    if (!Number.isFinite(num)) return decimals > 0 ? "₹0.00" : "₹0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  }

  function formatINRCompact(value) {
    const num = Number(value || 0);
    const abs = Math.abs(num);
    const sign = num < 0 ? "-" : "";
    if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)}Cr`;
    if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)}L`;
    if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}k`;
    return `${sign}₹${abs.toFixed(0)}`;
  }

  function formatDate(iso) {
    if (!iso) return "-";
    const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }

  function initials(name) {
    if (!name) return "HF";
    const parts = name.trim().split(/\s+/);
    return (parts[0][0] + (parts[1] ? parts[1][0] : parts[0][1] || "")).toUpperCase();
  }

  function statusBadge(status) {
    const s = String(status || "").toUpperCase();
    const map = {
      PAID: ["Paid", "badge-paid"],
      PARTIALLY_PAID: ["Partially Paid", "badge-partial"],
      PENDING: ["Pending", "badge-pending"],
      OVERDUE: ["Overdue", "badge-overdue"],
      ACTIVE: ["Completed", "badge-active"],
      REVERSED: ["Reversed", "badge-reversed"],
      CANCELLED: ["Cancelled", "badge-neutral"],
    };
    const [label, cls] = map[s] || [status || "-", "badge-neutral"];
    return `<span class="badge ${cls}">${esc(label)}</span>`;
  }

  function toast(message, type = "info") {
    let wrap = document.getElementById("hfToastContainer");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "hfToastContainer";
      wrap.className = "toast-container";
      document.body.appendChild(wrap);
    }
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s";
      setTimeout(() => el.remove(), 260);
    }, 3600);
  }

  async function api(url, opts = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
    if (opts.body && typeof opts.body !== "string") {
      opts.body = JSON.stringify(opts.body);
    }
    const res = await fetch(url, Object.assign({ credentials: "same-origin" }, opts, { headers }));
    if (res.status === 401 && !url.includes("/api/auth/login")) {
      window.location.href = "/login";
      throw new Error("Session expired");
    }
    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json") ? await res.json() : await res.text();
    if (!res.ok) {
      const msg = (data && data.detail) ? (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)) : `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data;
  }

  function debounce(fn, ms = 320) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "idem-" + Date.now() + "-" + Math.random().toString(36).slice(2, 12);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("open");
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  }

  function miniQR(code) {
    // Deterministic crisp verification matrix SVG (compact 5x5)
    let seed = 0;
    for (let i = 0; i < (code || "HF").length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 99991;
    let cells = "";
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        const on = (r === 0 || r === 4 || c === 0 || c === 4) ? ((r + c) % 2 === 0 || r === c) : ((seed % 3) !== 0);
        if (on) cells += `<rect x="${c * 6}" y="${r * 6}" width="5" height="5" rx="0.8" fill="#0F172A"/>`;
      }
    }
    return `<svg width="30" height="30" viewBox="0 0 30 30" aria-label="Verification code">${cells}</svg>`;
  }

  return { esc, formatINR, formatINRCompact, formatDate, initials, statusBadge, toast, api, debounce, uuid, openModal, closeModal, miniQR };
})();
