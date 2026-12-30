(async function () {
  const state = {
    page: 1,
    pageSize: 12,
    search: "",
    billingPeriodId: "",
    hostelId: "",
    department: "",
    academicYear: "",
    status: "",
    sortBy: "pending_desc",
    meta: null,
    activeReceiptId: null,
    activeFee: null,
    idempotencyKey: null,
    selectedGenStudents: new Map(),
  };

  document.getElementById("iconTileGen").innerHTML = Icons.get("zap", 22);
  document.getElementById("iconTilePay").innerHTML = Icons.get("fees", 22);

  await Layout.init({
    activePage: "fees",
    title: "Fee Management",
    subtitle: "Hostel Fee Ledger & Collections",
    searchPlaceholder: "Search student, room, or ID...",
    onSearch: (val) => {
      state.search = val.trim();
      state.page = 1;
      loadLedger();
    },
  });

  await loadMeta();
  await Promise.all([loadDashboard(), loadLedger()]);

  // Wire filter controls
  ["fPeriod", "fHostel", "fDept", "fYear", "fStatus", "fSort"].forEach(id => {
    document.getElementById(id).addEventListener("change", () => {
      state.billingPeriodId = document.getElementById("fPeriod").value;
      state.hostelId = document.getElementById("fHostel").value;
      state.department = document.getElementById("fDept").value;
      state.academicYear = document.getElementById("fYear").value;
      state.status = document.getElementById("fStatus").value;
      state.sortBy = document.getElementById("fSort").value;
      state.page = 1;
      if (id === "fPeriod" || id === "fHostel") loadDashboard();
      loadLedger();
    });
  });

  document.getElementById("btnPrevPage").addEventListener("click", () => {
    if (state.page > 1) { state.page--; loadLedger(); }
  });
  document.getElementById("btnNextPage").addEventListener("click", () => {
    state.page++; loadLedger();
  });

  document.getElementById("btnExportLedger").addEventListener("click", () => {
    const p = new URLSearchParams({ report_type: "ledger", fmt: "csv" });
    if (state.billingPeriodId) p.set("billing_period_id", state.billingPeriodId);
    if (state.hostelId) p.set("hostel_id", state.hostelId);
    window.location.href = `/api/reports/export?${p.toString()}`;
  });

  document.getElementById("btnSendReminders").addEventListener("click", async () => {
    const btn = document.getElementById("btnSendReminders");
    btn.disabled = true;
    try {
      const url = state.billingPeriodId
        ? `/api/notifications/run-reminders?billing_period_id=${state.billingPeriodId}`
        : `/api/notifications/run-reminders`;
      const res = await HF.api(url, { method: "POST" });
      HF.toast(
        `Reminders processed: ${res.overdue_notifications_created} overdue, ${res.due_reminders_created} upcoming, ${res.warden_alerts_created} warden alert(s).`,
        "success"
      );
      Layout.refreshUnreadCount();
    } catch (err) {
      HF.toast(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("btnPrintReceipt").addEventListener("click", () => {
    if (!state.activeReceiptId) return;
    window.open(`/api/payments/receipts/${state.activeReceiptId}/pdf`, "_blank");
  });
  document.getElementById("btnDownloadReceiptPdf").addEventListener("click", () => {
    if (!state.activeReceiptId) return;
    window.location.href = `/api/payments/receipts/${state.activeReceiptId}/pdf`;
  });

  // Load filter metadata
  async function loadMeta() {
    const meta = await HF.api("/api/fees/meta");
    state.meta = meta;

    const pSel = document.getElementById("fPeriod");
    pSel.innerHTML = meta.billing_periods.map(p => `<option value="${p.id}">${HF.esc(p.label)}</option>`).join("");
    if (meta.billing_periods.length) state.billingPeriodId = String(meta.billing_periods[0].id);

    const hSel = document.getElementById("fHostel");
    const ghSel = document.getElementById("genHostel");
    meta.hostels.forEach(h => {
      hSel.insertAdjacentHTML("beforeend", `<option value="${h.id}">${HF.esc(h.name)}</option>`);
      ghSel.insertAdjacentHTML("beforeend", `<option value="${h.id}">${HF.esc(h.name)}</option>`);
    });

    const dSel = document.getElementById("fDept");
    meta.departments.forEach(d => dSel.insertAdjacentHTML("beforeend", `<option value="${HF.esc(d)}">${HF.esc(d)}</option>`));

    const ySel = document.getElementById("fYear");
    const gySel = document.getElementById("genAcadYear");
    meta.academic_years.forEach(y => {
      ySel.insertAdjacentHTML("beforeend", `<option value="${HF.esc(y)}">${HF.esc(y)}</option>`);
      gySel.insertAdjacentHTML("beforeend", `<option value="${HF.esc(y)}">${HF.esc(y)}</option>`);
    });

    const now = new Date();
    document.getElementById("genYear").value = now.getFullYear();
    document.getElementById("genMonth").value = now.getMonth() + 1;
    document.getElementById("genDueDate").value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-10`;
  }

  async function loadDashboard() {
    const q = new URLSearchParams();
    if (state.billingPeriodId) q.set("billing_period_id", state.billingPeriodId);
    if (state.hostelId) q.set("hostel_id", state.hostelId);
    const d = await HF.api(`/api/fees/dashboard?${q.toString()}`);

    if (d.billing_period) {
      document.getElementById("hfPageSubtitle").textContent = `${d.billing_period.label} · Hostel Fee Ledger & Collections`;
      document.getElementById("ledgerPeriodBadge").textContent = d.billing_period.label;
    }

    document.getElementById("kpiAssigned").textContent = HF.formatINR(d.total_assigned, 0);
    document.getElementById("kpiTotalStudentsMeta").textContent = `${d.total_students.toLocaleString("en-IN")} students`;
    document.getElementById("kpiCollected").textContent = HF.formatINR(d.total_collected, 0);
    document.getElementById("kpiCollectionPctMeta").textContent = `${d.collection_percentage.toFixed(1)}% of assigned amount`;
    document.getElementById("kpiPartialAmt").textContent = HF.formatINR(d.partially_paid_amount, 0);
    document.getElementById("kpiPartialCountMeta").textContent = `${d.partially_paid_students} students`;
    document.getElementById("kpiPendingAmt").textContent = HF.formatINR(d.total_pending, 0);
    document.getElementById("kpiOverdueCountMeta").textContent = `${d.overdue_students} overdue`;

    document.getElementById("ringAssigned").innerHTML = Charts.miniRing(100, "#1A73E8", 28);
    document.getElementById("ringCollected").innerHTML = Charts.miniRing(d.collection_percentage, "#16A34A", 28);
    document.getElementById("ringPartial").innerHTML = Charts.miniRing(d.total_students ? (d.partially_paid_students / d.total_students) * 100 : 0, "#D97706", 28);
    document.getElementById("ringPending").innerHTML = Charts.miniRing(d.total_students ? (d.overdue_students / d.total_students) * 100 : 0, "#DC2626", 28);

    // Separate metric #1: Green circular ring = student count completion %
    Charts.renderProgressRing(document.getElementById("bigCompletionRing"), d.completion_percentage, "Students Paid");
    document.getElementById("cntFullyPaid").textContent = d.fully_paid_students.toLocaleString("en-IN");
    document.getElementById("cntPartialPaid").textContent = d.partially_paid_students.toLocaleString("en-IN");
    document.getElementById("cntUnpaid").textContent = d.unpaid_students.toLocaleString("en-IN");
    document.getElementById("cntOverdue").textContent = d.overdue_students.toLocaleString("en-IN");

    // Separate metric #2: Money collection progress bar = collected / net assigned
    document.getElementById("collectionPctBadge").textContent = `${d.collection_percentage.toFixed(1)}%`;
    document.getElementById("colBarPaid").textContent = HF.formatINR(d.total_collected, 0);
    document.getElementById("colBarTotal").textContent = HF.formatINR(d.net_assigned, 0);
    document.getElementById("colBarFill").style.width = `${Math.min(100, d.collection_percentage)}%`;
    document.getElementById("miniTotalStudents").textContent = d.total_students.toLocaleString("en-IN");
    document.getElementById("miniTotalPending").textContent = HF.formatINR(d.total_pending, 0);
  }

  async function loadLedger() {
    const body = document.getElementById("ledgerBody");
    body.innerHTML = `<tr><td colspan="9" class="loading-state">Loading students…</td></tr>`;
    const q = new URLSearchParams({
      page: state.page,
      page_size: state.pageSize,
      sort_by: state.sortBy,
    });
    if (state.billingPeriodId) q.set("billing_period_id", state.billingPeriodId);
    if (state.search) q.set("search", state.search);
    if (state.hostelId) q.set("hostel_id", state.hostelId);
    if (state.department) q.set("department", state.department);
    if (state.academicYear) q.set("academic_year", state.academicYear);
    if (state.status) q.set("status", state.status);

    try {
      const data = await HF.api(`/api/fees/ledger?${q.toString()}`);
      const start = data.total ? (data.page - 1) * data.page_size + 1 : 0;
      const end = Math.min(data.total, data.page * data.page_size);
      document.getElementById("ledgerMeta").textContent = `Showing ${start}–${end} of ${data.total.toLocaleString("en-IN")} students`;
      document.getElementById("pageInfo").textContent = `Page ${data.page} of ${data.total_pages}`;
      document.getElementById("btnPrevPage").disabled = data.page <= 1;
      document.getElementById("btnNextPage").disabled = data.page >= data.total_pages;

      if (!data.items.length) {
        body.innerHTML = `<tr><td colspan="9" class="empty-state">No student fee records match your filters.</td></tr>`;
        return;
      }

      body.innerHTML = data.items.map(r => `
        <tr>
          <td>
            <div class="student-cell">
              <div class="avatar soft">${HF.esc(HF.initials(r.student_name))}</div>
              <div>
                <div class="student-name">${HF.esc(r.student_name)}</div>
                <div class="student-sub">${HF.esc(r.student_code)}${r.action_restricted ? ' · <span style="color:var(--danger);font-weight:600">Restricted</span>' : ""}</div>
              </div>
            </div>
          </td>
          <td><div>${HF.esc(r.department)}</div><div class="student-sub">${HF.esc(r.academic_year)}</div></td>
          <td><div>${HF.esc(r.room_number)}</div><div class="student-sub">${HF.esc(r.hostel_name.split(" ")[0])}</div></td>
          <td class="num">${HF.formatINR(r.total_amount, 2)}</td>
          <td class="num" style="color:var(--success);font-weight:600">${HF.formatINR(r.paid_amount, 2)}</td>
          <td class="num" style="font-weight:700;color:${r.balance_amount > 0 ? "var(--danger)" : "var(--text-muted)"}">${HF.formatINR(r.balance_amount, 2)}</td>
          <td style="white-space:nowrap">${HF.formatDate(r.due_date)}</td>
          <td>${HF.statusBadge(r.status)}</td>
          <td>
            <div style="display:flex;gap:6px;align-items:center">
              ${r.balance_amount > 0 ? `<button class="btn btn-secondary btn-sm btn-pay" data-row='${HF.esc(JSON.stringify(r))}'>Pay</button>` : ""}
              ${r.latest_receipt_id ? `<button class="btn-icon-sm btn-rcpt" title="Preview Receipt" data-rid="${r.latest_receipt_id}">${Icons.get("receipts", 15)}</button>` : ""}
              <button class="btn-icon-sm btn-view" title="View Student Ledger" data-sid="${r.student_id}">${Icons.get("eye", 15)}</button>
            </div>
          </td>
        </tr>`).join("");

      body.querySelectorAll(".btn-pay").forEach(btn => {
        btn.addEventListener("click", () => openPaymentModal(JSON.parse(btn.dataset.row)));
      });
      body.querySelectorAll(".btn-rcpt").forEach(btn => {
        btn.addEventListener("click", () => loadReceiptPreview(btn.dataset.rid));
      });
      body.querySelectorAll(".btn-view").forEach(btn => {
        btn.addEventListener("click", () => openStudentLedger(btn.dataset.sid));
      });

      // Auto-load a sample receipt preview if none selected yet
      if (!state.activeReceiptId) {
        const withRcpt = data.items.find(x => x.latest_receipt_id);
        if (withRcpt) loadReceiptPreview(withRcpt.latest_receipt_id);
      }
    } catch (err) {
      body.innerHTML = `<tr><td colspan="9" class="empty-state">${HF.esc(err.message)}</td></tr>`;
    }
  }

  async function loadReceiptPreview(receiptId) {
    state.activeReceiptId = receiptId;
    const box = document.getElementById("receiptPreviewBox");
    box.innerHTML = `<div class="loading-state">Loading receipt…</div>`;
    try {
      const r = await HF.api(`/api/payments/receipts/${receiptId}`);
      const itemRows = (r.items || []).map(it =>
        `<div class="receipt-row"><span>${HF.esc(it.label)}</span><span>${HF.formatINR(it.amount, 2)}</span></div>`
      ).join("");
      box.innerHTML = `
        <div class="receipt-head">
          <div class="receipt-icon-box">${Icons.get("receipts", 18)}</div>
          <div>
            <div class="receipt-no">RECEIPT #${HF.esc(r.receipt_number)}</div>
            <div class="receipt-org">HostelFlow Official Fee Receipt</div>
          </div>
        </div>
        <div class="receipt-row"><span>Student Name:</span><span>${HF.esc(r.student_name)}</span></div>
        <div class="receipt-row"><span>Student ID:</span><span>${HF.esc(r.student_code)}</span></div>
        <div class="receipt-row"><span>Room / Hostel:</span><span>${HF.esc(r.room_number)} · ${HF.esc(r.hostel_name.split(" ")[0])}</span></div>
        <div class="receipt-row"><span>Period:</span><span>${HF.esc(r.billing_period_label)}</span></div>
        <div class="receipt-divider"></div>
        ${itemRows || `<div class="receipt-row"><span>Total Assigned Fee</span><span>${HF.formatINR(r.fee_amount, 2)}</span></div>`}
        <div class="receipt-divider"></div>
        <div class="receipt-row"><span>Previously Paid:</span><span>${HF.formatINR(r.previously_paid, 2)}</span></div>
        <div class="receipt-total-row"><span>Current Paid:</span><span style="color:var(--success)">${HF.formatINR(r.current_payment, 2)}</span></div>
        <div class="receipt-row"><span>Remaining Balance:</span><span style="color:${r.remaining_balance > 0 ? "var(--danger)" : "var(--success)"}">${HF.formatINR(r.remaining_balance, 2)}</span></div>
        <div class="receipt-row"><span>Method:</span><span>${HF.esc(r.payment_mode.replace("_", " "))}</span></div>
        <div class="receipt-row"><span>Ref No:</span><span>${HF.esc(r.transaction_ref)}</span></div>
        <div class="receipt-row"><span>Payment Date:</span><span>${HF.formatDate(r.payment_date)}</span></div>
        <div class="receipt-qr-row">
          <div>
            <div style="font-size:11.5px;color:var(--text-muted)">Status</div>
            <div>${HF.statusBadge(r.payment_status)}</div>
          </div>
          ${HF.miniQR(r.verification_code)}
        </div>`;
      document.getElementById("btnPrintReceipt").disabled = false;
      document.getElementById("btnDownloadReceiptPdf").disabled = false;
    } catch (err) {
      box.innerHTML = `<div class="empty-state">${HF.esc(err.message)}</div>`;
    }
  }

  // ===== Record Payment Modal =====
  document.getElementById("btnOpenQuickPay").addEventListener("click", () => {
    state.activeFee = null;
    state.idempotencyKey = HF.uuid();
    document.getElementById("payPickerWrap").style.display = "flex";
    document.getElementById("paySummaryBanner").style.display = "none";
    document.getElementById("payErrBox").style.display = "none";
    document.getElementById("payStudentCode").value = "";
    document.getElementById("payPeriod").value = "";
    document.getElementById("payAmount").value = "";
    document.getElementById("payDate").value = new Date().toISOString().slice(0, 10);
    document.getElementById("payRef").value = "";
    document.getElementById("payNotes").value = "";
    document.getElementById("payQuickResults").innerHTML = "";
    HF.openModal("modalPayment");
  });

  document.getElementById("payQuickSearch").addEventListener("input", HF.debounce(async (e) => {
    const q = e.target.value.trim();
    if (q.length < 2) return;
    const url = `/api/fees/ledger?search=${encodeURIComponent(q)}&page_size=6${state.billingPeriodId ? `&billing_period_id=${state.billingPeriodId}` : ""}`;
    const data = await HF.api(url);
    const wrap = document.getElementById("payQuickResults");
    const unpaid = data.items.filter(i => i.balance_amount > 0);
    if (!unpaid.length) {
      wrap.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:6px">No pending balances found.</div>`;
      return;
    }
    wrap.innerHTML = unpaid.map(r => `
      <button type="button" class="btn btn-secondary btn-sm" style="justify-content:space-between;height:auto;padding:7px 10px" data-row='${HF.esc(JSON.stringify(r))}'>
        <span><strong>${HF.esc(r.student_name)}</strong> (${HF.esc(r.student_code)}) · ${HF.esc(r.billing_period_label)}</span>
        <span style="color:var(--danger)">Due ${HF.formatINR(r.balance_amount, 2)}</span>
      </button>`).join("");
    wrap.querySelectorAll("button").forEach(b => {
      b.addEventListener("click", () => {
        openPaymentModal(JSON.parse(b.dataset.row));
        document.getElementById("payPickerWrap").style.display = "none";
      });
    });
  }, 260));

  function openPaymentModal(row) {
    state.activeFee = row;
    state.idempotencyKey = HF.uuid();
    document.getElementById("payPickerWrap").style.display = "none";
    document.getElementById("payErrBox").style.display = "none";
    document.getElementById("payStudentCode").value = `${row.student_code} — ${row.student_name}`;
    document.getElementById("payPeriod").value = row.billing_period_label;
    document.getElementById("payAmount").value = Number(row.balance_amount).toFixed(2);
    document.getElementById("payAmount").max = Number(row.balance_amount).toFixed(2);
    document.getElementById("payDate").value = new Date().toISOString().slice(0, 10);
    document.getElementById("payRef").value = "";
    document.getElementById("payNotes").value = "";
    const banner = document.getElementById("paySummaryBanner");
    banner.style.display = "block";
    banner.innerHTML = `Total Fee: <strong>${HF.formatINR(row.total_amount, 2)}</strong> &nbsp;|&nbsp; Previously Paid: <strong>${HF.formatINR(row.paid_amount, 2)}</strong> &nbsp;|&nbsp; Remaining Balance: <strong style="color:var(--danger)">${HF.formatINR(row.balance_amount, 2)}</strong>`;
    HF.openModal("modalPayment");
  }

  document.getElementById("paymentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = document.getElementById("payErrBox");
    errBox.style.display = "none";
    if (!state.activeFee) {
      errBox.textContent = "Please select a student fee record first.";
      errBox.style.display = "block";
      return;
    }
    const amt = Number(document.getElementById("payAmount").value);
    if (!Number.isFinite(amt) || amt <= 0) {
      errBox.textContent = "Payment amount must be greater than zero.";
      errBox.style.display = "block";
      return;
    }
    if (amt > Number(state.activeFee.balance_amount) + 0.001) {
      errBox.textContent = `Amount exceeds remaining balance (${HF.formatINR(state.activeFee.balance_amount, 2)}).`;
      errBox.style.display = "block";
      return;
    }
    const btn = document.getElementById("btnSubmitPayment");
    btn.disabled = true;
    btn.textContent = "Saving…";
    try {
      const res = await HF.api("/api/payments", {
        method: "POST",
        body: {
          student_fee_id: state.activeFee.id,
          amount: amt.toFixed(2),
          payment_date: document.getElementById("payDate").value,
          payment_mode: document.getElementById("payMode").value,
          transaction_ref: document.getElementById("payRef").value.trim() || null,
          idempotency_key: state.idempotencyKey,
          notes: document.getElementById("payNotes").value.trim() || null,
        },
      });
      HF.toast(`Payment recorded! Receipt #${res.receipt_number}`, "success");
      HF.closeModal("modalPayment");
      await Promise.all([loadDashboard(), loadLedger()]);
      if (res.receipt_id) loadReceiptPreview(res.receipt_id);
      Layout.refreshUnreadCount();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.style.display = "block";
    } finally {
      btn.disabled = false;
      btn.textContent = "Save Payment & Issue Receipt";
    }
  });

  // ===== Generate Fees Modal =====
  document.getElementById("btnOpenGenerate").addEventListener("click", () => {
    document.getElementById("genPreviewBox").style.display = "none";
    document.getElementById("btnConfirmGenerate").disabled = true;
    HF.openModal("modalGenerate");
  });

  document.getElementById("genScope").addEventListener("change", (e) => {
    const s = e.target.value;
    document.getElementById("genHostelWrap").style.display = s === "HOSTEL" ? "flex" : "none";
    document.getElementById("genAcadYearWrap").style.display = s === "YEAR" ? "flex" : "none";
    document.getElementById("genStudentsWrap").style.display = s === "STUDENTS" ? "flex" : "none";
    document.getElementById("btnConfirmGenerate").disabled = true;
  });

  document.getElementById("genStudentSearch").addEventListener("input", HF.debounce(async (e) => {
    const q = e.target.value.trim();
    if (!q) return;
    const rows = await HF.api(`/api/fees/students/search?q=${encodeURIComponent(q)}&limit=6`);
    const list = document.getElementById("genStudentPickList");
    list.innerHTML = rows.map(s =>
      `<button type="button" class="btn btn-secondary btn-sm" data-id="${s.id}" data-label="${HF.esc(s.student_code + ' · ' + s.full_name)}">+ ${HF.esc(s.student_code)} (${HF.esc(s.full_name)})</button>`
    ).join("");
    list.querySelectorAll("button").forEach(b => {
      b.addEventListener("click", () => {
        state.selectedGenStudents.set(Number(b.dataset.id), b.dataset.label);
        renderSelectedStudents();
      });
    });
  }, 260));

  function renderSelectedStudents() {
    const list = document.getElementById("genStudentPickList");
    list.innerHTML = Array.from(state.selectedGenStudents.entries()).map(([id, lbl]) =>
      `<span class="badge badge-paid" style="cursor:pointer" data-rm="${id}">${HF.esc(lbl)} &times;</span>`
    ).join("");
    list.querySelectorAll("[data-rm]").forEach(el => {
      el.addEventListener("click", () => {
        state.selectedGenStudents.delete(Number(el.dataset.rm));
        renderSelectedStudents();
      });
    });
  }

  function buildGenPayload(dryRun) {
    const scope = document.getElementById("genScope").value;
    const payload = {
      year: Number(document.getElementById("genYear").value),
      month: Number(document.getElementById("genMonth").value),
      due_date: document.getElementById("genDueDate").value || null,
      scope,
      dry_run: dryRun,
      send_notifications: document.getElementById("genNotify").checked,
    };
    if (scope === "HOSTEL") payload.hostel_id = Number(document.getElementById("genHostel").value);
    if (scope === "YEAR") payload.academic_year = document.getElementById("genAcadYear").value;
    if (scope === "STUDENTS") payload.student_ids = Array.from(state.selectedGenStudents.keys());
    return payload;
  }

  document.getElementById("btnPreviewGenerate").addEventListener("click", async () => {
    const box = document.getElementById("genPreviewBox");
    box.style.display = "block";
    box.innerHTML = `<div class="loading-state" style="padding:14px">Calculating preview…</div>`;
    try {
      const res = await HF.api("/api/fees/generate", { method: "POST", body: buildGenPayload(true) });
      box.innerHTML = `
        <div class="${res.to_generate > 0 ? "info-banner" : "warn-banner"}">
          <strong>Confirmation Summary — ${HF.esc(res.billing_period_label)}</strong><br/>
          Target Students: <strong>${res.target_students}</strong> &nbsp;|&nbsp;
          Already Generated (Skipped): <strong>${res.already_generated}</strong> &nbsp;|&nbsp;
          New Charges to Create: <strong>${res.to_generate}</strong> &nbsp;|&nbsp;
          Total Batch Amount: <strong>${HF.formatINR(res.total_amount, 2)}</strong>
        </div>`;
      document.getElementById("btnConfirmGenerate").disabled = res.to_generate <= 0;
    } catch (err) {
      box.innerHTML = `<div class="danger-banner">${HF.esc(err.message)}</div>`;
      document.getElementById("btnConfirmGenerate").disabled = true;
    }
  });

  document.getElementById("btnConfirmGenerate").addEventListener("click", async () => {
    const btn = document.getElementById("btnConfirmGenerate");
    btn.disabled = true;
    btn.textContent = "Generating…";
    try {
      const res = await HF.api("/api/fees/generate", { method: "POST", body: buildGenPayload(false) });
      HF.toast(`Generated ${res.generated_count} fee record(s) for ${res.billing_period_label}.`, "success");
      HF.closeModal("modalGenerate");
      await loadMeta();
      if (res.billing_period_id) {
        state.billingPeriodId = String(res.billing_period_id);
        document.getElementById("fPeriod").value = state.billingPeriodId;
      }
      await Promise.all([loadDashboard(), loadLedger()]);
    } catch (err) {
      HF.toast(err.message, "error");
    } finally {
      btn.disabled = false;
      btn.textContent = "Confirm & Generate Fees";
    }
  });

  // ===== Student Financial Ledger Modal =====
  async function openStudentLedger(studentId) {
    HF.openModal("modalStudentLedger");
    const body = document.getElementById("slBody");
    body.innerHTML = `<div class="loading-state">Loading student financial history…</div>`;
    try {
      const data = await HF.api(`/api/fees/students/${studentId}/ledger`);
      const s = data.student;
      const sum = data.summary;
      document.getElementById("slTitle").textContent = `${s.full_name} (${s.student_code}) — Financial Ledger`;
      body.innerHTML = `
        <div class="info-banner" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <div><strong>${HF.esc(s.hostel_name)}</strong> · Room ${HF.esc(s.room_number)} (${HF.esc(s.room_type)})<br/>${HF.esc(s.department)} · ${HF.esc(s.academic_year)} · ${HF.esc(s.email)}</div>
          <div style="text-align:right">
            ${HF.statusBadge(sum.overall_status)}
            ${s.action_restricted ? `<div style="margin-top:4px"><span class="badge badge-restricted">Restricted: ${HF.esc(s.restriction_reason || "Overdue Fee")}</span></div>` : ""}
          </div>
        </div>
        <div class="secondary-kpi-strip" style="grid-template-columns:repeat(3,1fr)">
          <div class="mini-stat"><div><div class="mini-stat-label">Total Assigned</div><div class="mini-stat-val">${HF.formatINR(sum.total_assigned, 2)}</div></div></div>
          <div class="mini-stat"><div><div class="mini-stat-label">Total Paid</div><div class="mini-stat-val" style="color:var(--success)">${HF.formatINR(sum.total_paid, 2)}</div></div></div>
          <div class="mini-stat"><div><div class="mini-stat-label">Total Pending</div><div class="mini-stat-val" style="color:var(--danger)">${HF.formatINR(sum.total_pending, 2)}</div></div></div>
        </div>
        <div>
          <h4 style="margin:6px 0 8px">Billing History</h4>
          <div class="table-wrap">
            <table class="data-table compact">
              <thead><tr><th>Period</th><th>Fee Breakdown</th><th class="num">Total</th><th class="num">Paid</th><th class="num">Balance</th><th>Due</th><th>Status</th></tr></thead>
              <tbody>
                ${data.fees.map(f => `
                  <tr>
                    <td><strong>${HF.esc(f.billing_period_label)}</strong></td>
                    <td style="font-size:12px;color:var(--text-secondary)">${f.items.map(it => `${HF.esc(it.label)}: ${HF.formatINR(it.amount, 0)}`).join(", ")}</td>
                    <td class="num">${HF.formatINR(f.total_amount, 2)}</td>
                    <td class="num" style="color:var(--success)">${HF.formatINR(f.paid_amount, 2)}</td>
                    <td class="num" style="font-weight:700">${HF.formatINR(f.balance_amount, 2)}</td>
                    <td>${HF.formatDate(f.due_date)}</td>
                    <td>${HF.statusBadge(f.status)}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h4 style="margin:6px 0 8px">Payment Transactions &amp; Receipts</h4>
          ${data.payments.length ? `
          <div class="table-wrap">
            <table class="data-table compact">
              <thead><tr><th>Date</th><th>Period</th><th>Mode / Ref</th><th class="num">Amount</th><th>Status</th><th>Receipt</th></tr></thead>
              <tbody>
                ${data.payments.map(p => `
                  <tr>
                    <td>${HF.formatDate(p.payment_date)}</td>
                    <td>${HF.esc(p.billing_period_label)}</td>
                    <td><div>${HF.esc(p.payment_mode.replace("_", " "))}</div><div class="student-sub">${HF.esc(p.transaction_ref || "CASH-COUNTER")}</div></td>
                    <td class="num" style="font-weight:700">${HF.formatINR(p.amount, 2)}</td>
                    <td>${HF.statusBadge(p.status)}${p.reversal_reason ? `<div class="student-sub">${HF.esc(p.reversal_reason)}</div>` : ""}</td>
                    <td>
                      <div style="display:flex;gap:6px">
                        ${p.receipt_id ? `<a class="btn btn-secondary btn-sm" href="/api/payments/receipts/${p.receipt_id}/pdf" target="_blank">PDF</a>` : ""}
                        ${p.status === "ACTIVE" ? `<button class="btn btn-secondary btn-sm btn-rev" style="color:var(--danger)" data-pid="${p.id}" data-sid="${s.id}">Reverse</button>` : ""}
                      </div>
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>` : `<div class="empty-state" style="padding:18px">No payments recorded yet.</div>`}
        </div>`;

      body.querySelectorAll(".btn-rev").forEach(btn => {
        btn.addEventListener("click", async () => {
          const reason = prompt("Enter reversal reason (transaction will NOT be deleted — audit trail preserved):");
          if (!reason || reason.trim().length < 4) return;
          try {
            await HF.api(`/api/payments/${btn.dataset.pid}/reverse`, { method: "POST", body: { reason } });
            HF.toast("Payment reversed and balance updated.", "warning");
            openStudentLedger(btn.dataset.sid);
            await Promise.all([loadDashboard(), loadLedger()]);
          } catch (err) {
            HF.toast(err.message, "error");
          }
        });
      });
    } catch (err) {
      body.innerHTML = `<div class="danger-banner">${HF.esc(err.message)}</div>`;
    }
  }
})();
