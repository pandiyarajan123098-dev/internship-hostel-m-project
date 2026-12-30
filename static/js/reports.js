(async function () {
  const now = new Date();
  const state = {
    mode: "monthly",
    hostelId: "",
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    wkStart: new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10),
    wkEnd: now.toISOString().slice(0, 10),
    billingPeriodId: "",
    pendPage: 1,
    pendStatus: "",
    search: "",
    latestSeries: [],
  };

  document.getElementById("iconTrend").innerHTML = Icons.get("trend", 15);

  await Layout.init({
    activePage: "reports",
    title: "Financial Reports",
    subtitle: "Overview and breakdown",
    searchPlaceholder: "Search pending student or ID...",
    onSearch: (val) => {
      state.search = val.trim();
      state.pendPage = 1;
      loadPendingReport();
    },
  });

  await initControls();
  await refreshAll();

  async function initControls() {
    const meta = await HF.api("/api/fees/meta");
    const hSel = document.getElementById("repHostel");
    meta.hostels.forEach(h => hSel.insertAdjacentHTML("beforeend", `<option value="${h.id}">${HF.esc(h.name)}</option>`));

    if (meta.billing_periods.length) {
      const latest = meta.billing_periods[0];
      state.billingPeriodId = String(latest.id);
      state.year = latest.year;
      state.month = latest.month;
    }

    const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const mSel = document.getElementById("selMonth");
    mSel.innerHTML = months.map((m, i) => `<option value="${i + 1}" ${i + 1 === state.month ? "selected" : ""}>${m}</option>`).join("");

    const ySel = document.getElementById("selYear");
    const yrs = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];
    ySel.innerHTML = yrs.map(y => `<option value="${y}" ${y === state.year ? "selected" : ""}>${y}</option>`).join("");

    document.getElementById("wkStart").value = state.wkStart;
    document.getElementById("wkEnd").value = state.wkEnd;

    // Mode switch
    document.querySelectorAll(".segmented button").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".segmented button").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.mode = btn.dataset.mode;
        syncModeInputs();
        refreshAll();
      });
    });

    hSel.addEventListener("change", () => { state.hostelId = hSel.value; state.pendPage = 1; refreshAll(); });
    mSel.addEventListener("change", () => { state.month = Number(mSel.value); refreshAll(); });
    ySel.addEventListener("change", () => { state.year = Number(ySel.value); refreshAll(); });
    document.getElementById("wkStart").addEventListener("change", (e) => { state.wkStart = e.target.value; refreshAll(); });
    document.getElementById("wkEnd").addEventListener("change", (e) => { state.wkEnd = e.target.value; refreshAll(); });
    document.getElementById("pendStatus").addEventListener("change", (e) => { state.pendStatus = e.target.value; state.pendPage = 1; loadPendingReport(); });
    document.getElementById("pendPrev").addEventListener("click", () => { if (state.pendPage > 1) { state.pendPage--; loadPendingReport(); } });
    document.getElementById("pendNext").addEventListener("click", () => { state.pendPage++; loadPendingReport(); });

    document.getElementById("btnPrintSummary").addEventListener("click", () => window.print());
    document.getElementById("btnOpenExport").addEventListener("click", () => HF.openModal("modalExport"));
    document.getElementById("btnDoExport").addEventListener("click", doExport);

    window.addEventListener("resize", HF.debounce(() => {
      if (state.latestSeries.length) {
        Charts.renderGroupedBarChart(document.getElementById("incomeExpenseChart"), state.latestSeries);
      }
    }, 200));

    // Student ledger quick lookup
    document.getElementById("repStudentSearch").addEventListener("input", HF.debounce(async (e) => {
      const q = e.target.value.trim();
      const resBox = document.getElementById("repStudentResults");
      if (q.length < 2) { resBox.innerHTML = ""; return; }
      const rows = await HF.api(`/api/fees/students/search?q=${encodeURIComponent(q)}&limit=5`);
      resBox.innerHTML = rows.map(s => `
        <button type="button" class="btn btn-secondary btn-sm" style="justify-content:space-between" data-sid="${s.id}">
          <span><strong>${HF.esc(s.full_name)}</strong> (${HF.esc(s.student_code)})</span>
          <span style="color:var(--text-muted)">${HF.esc(s.room_number)}</span>
        </button>`).join("");
      resBox.querySelectorAll("button").forEach(b => {
        b.addEventListener("click", () => loadStudentQuickLedger(b.dataset.sid));
      });
    }, 250));

    syncModeInputs();
  }

  function syncModeInputs() {
    document.getElementById("wkStart").style.display = state.mode === "weekly" ? "inline-block" : "none";
    document.getElementById("wkEnd").style.display = state.mode === "weekly" ? "inline-block" : "none";
    document.getElementById("selMonth").style.display = state.mode === "monthly" ? "inline-block" : "none";
    document.getElementById("selYear").style.display = state.mode !== "weekly" ? "inline-block" : "none";
  }

  function currentDateBounds() {
    if (state.mode === "weekly") return { start: state.wkStart, end: state.wkEnd };
    if (state.mode === "yearly") return { start: `${state.year}-01-01`, end: `${state.year}-12-31` };
    const last = new Date(state.year, state.month, 0).getDate();
    const mm = String(state.month).padStart(2, "0");
    return { start: `${state.year}-${mm}-01`, end: `${state.year}-${mm}-${String(last).padStart(2, "0")}` };
  }

  async function refreshAll() {
    const { start, end } = currentDateBounds();
    document.getElementById("hfPageSubtitle").textContent = `Overview and breakdown · ${HF.formatDate(start)} – ${HF.formatDate(end)}`;
    await Promise.all([
      loadOverview(start, end),
      loadMainChart(),
      loadExpenseCategories(start, end),
      loadPaidVsPending(),
      loadRoomRevenue(),
      loadPendingReport(),
    ]);
  }

  async function loadOverview(start, end) {
    const q = new URLSearchParams({ start_date: start, end_date: end });
    if (state.hostelId) q.set("hostel_id", state.hostelId);
    const d = await HF.api(`/api/reports/overview?${q.toString()}`);

    document.getElementById("repRevenue").textContent = HF.formatINR(d.total_revenue_collected, 0);
    const gEl = document.getElementById("repRevGrowth");
    gEl.textContent = `${d.revenue_growth_pct >= 0 ? "+" : ""}${d.revenue_growth_pct.toFixed(1)}% vs previous period`;
    gEl.className = `kpi-meta ${d.revenue_growth_pct >= 0 ? "positive" : "danger"}`;

    document.getElementById("repExpenses").textContent = HF.formatINR(d.total_expenses, 0);
    document.getElementById("repExpCount").textContent = `${d.expense_transactions} transactions`;

    const netEl = document.getElementById("repNetIncome");
    netEl.textContent = HF.formatINR(d.net_income, 0);
    const netMeta = document.getElementById("repNetMeta");
    netMeta.textContent = d.net_income >= 0 ? "Positive net cash income" : "Operating deficit";
    netMeta.className = `kpi-meta ${d.net_income >= 0 ? "positive" : "danger"}`;

    document.getElementById("repPending").textContent = HF.formatINR(d.outstanding_fees, 0);
    document.getElementById("repOverdueMeta").textContent = `${d.overdue_students} students overdue`;

    document.getElementById("repAssigned").textContent = HF.formatINR(d.total_fees_assigned, 0);
    document.getElementById("repCollectionPct").textContent = `${d.collection_percentage.toFixed(1)}%`;
    document.getElementById("repPaidStudents").textContent = d.students_who_paid.toLocaleString("en-IN");
    document.getElementById("repPayTxCount").textContent = d.payment_transactions.toLocaleString("en-IN");
  }

  async function loadMainChart() {
    let url = "";
    const q = new URLSearchParams();
    if (state.hostelId) q.set("hostel_id", state.hostelId);

    if (state.mode === "weekly") {
      q.set("start_date", state.wkStart);
      q.set("end_date", state.wkEnd);
      url = `/api/reports/weekly?${q.toString()}`;
    } else if (state.mode === "monthly") {
      q.set("year", state.year);
      q.set("month", state.month);
      url = `/api/reports/monthly?${q.toString()}`;
    } else {
      q.set("year", state.year);
      url = `/api/reports/yearly?${q.toString()}`;
    }

    const data = await HF.api(url);
    state.latestSeries = data.series || [];
    document.getElementById("legIncome").textContent = HF.formatINRCompact(data.total_collected);
    document.getElementById("legExpense").textContent = HF.formatINRCompact(data.total_expenses);
    document.getElementById("legNet").textContent = HF.formatINR(data.net_income, 0);

    const sub = state.mode === "weekly"
      ? `Daily collections vs expenses (${HF.formatDate(data.start_date)} – ${HF.formatDate(data.end_date)})`
      : state.mode === "monthly"
      ? `12-month comparison (${data.year}) · ${data.period_label} selected`
      : `Full 12-month income & expense breakdown (${data.year})`;
    document.getElementById("chartSubtitle").textContent = sub;

    Charts.renderGroupedBarChart(document.getElementById("incomeExpenseChart"), state.latestSeries);

    const yoy = document.getElementById("yoyBanner");
    if (state.mode === "yearly" && data.yoy_comparison && data.yoy_comparison.available) {
      const y = data.yoy_comparison;
      yoy.style.display = "block";
      yoy.innerHTML = `<strong>Year-over-Year (${y.previous_year} → ${data.year}):</strong> Previous Year Collections ${HF.formatINR(y.previous_collected, 0)} · Expenses ${HF.formatINR(y.previous_expenses, 0)} · Growth: <strong>${y.collection_growth_pct >= 0 ? "+" : ""}${y.collection_growth_pct.toFixed(1)}%</strong>`;
    } else {
      yoy.style.display = "none";
    }
  }

  async function loadExpenseCategories(start, end) {
    const q = new URLSearchParams({ start_date: start, end_date: end });
    if (state.hostelId) q.set("hostel_id", state.hostelId);
    const data = await HF.api(`/api/reports/expenses-by-category?${q.toString()}`);
    document.getElementById("expCatSub").textContent = `Total: ${HF.formatINR(data.total_expenses, 0)}`;
    const box = document.getElementById("expenseCatList");
    const palette = ["#1A73E8", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE", "#0D3B8E", "#64748B"];
    if (!data.categories.length) {
      box.innerHTML = `<div class="empty-state">No expenses recorded in this period.</div>`;
      return;
    }
    box.innerHTML = data.categories.map((c, idx) => `
      <div class="progress-row">
        <div class="progress-row-head">
          <span class="progress-row-label"><span class="dot" style="background:${palette[idx % palette.length]}"></span>${HF.esc(c.category)}</span>
          <span class="progress-row-right">
            <span class="progress-row-amt">${HF.formatINR(c.amount, 0)}</span>
            <span class="progress-row-pct">${c.percentage.toFixed(0)}%</span>
          </span>
        </div>
        <div class="slim-track"><div class="slim-fill" style="width:${Math.min(100, c.percentage)}%;background:${palette[idx % palette.length]}"></div></div>
      </div>`).join("");
  }

  async function loadPaidVsPending() {
    const q = new URLSearchParams();
    if (state.billingPeriodId) q.set("billing_period_id", state.billingPeriodId);
    if (state.hostelId) q.set("hostel_id", state.hostelId);
    const d = await HF.api(`/api/reports/paid-vs-pending?${q.toString()}`);
    document.getElementById("pvpSub").textContent = d.billing_period_label ? `Billing period: ${d.billing_period_label}` : "Current billing cycle";
    Charts.renderPaidPendingBars(document.getElementById("paidVsPendingBox"), d);
  }

  async function loadRoomRevenue() {
    const q = new URLSearchParams();
    if (state.billingPeriodId) q.set("billing_period_id", state.billingPeriodId);
    if (state.hostelId) q.set("hostel_id", state.hostelId);
    const d = await HF.api(`/api/reports/room-revenue?${q.toString()}`);
    document.getElementById("roomOccSub").textContent = `Total Rooms: ${d.total_rooms} · Occupied: ${d.occupied_rooms} (${d.occupancy_pct.toFixed(1)}%) · Available: ${d.available_rooms}`;
    const box = document.getElementById("roomRevBox");
    box.innerHTML = d.breakdown.map((b, i) => {
      const col = ["#1A73E8", "#3B82F6", "#60A5FA"][i % 3];
      return `
        <div class="progress-row">
          <div class="progress-row-head">
            <span class="progress-row-label"><strong>${HF.esc(b.room_type)}</strong> <span style="color:var(--text-muted);font-size:12px">(${b.occupied_beds}/${b.capacity} beds)</span></span>
            <span class="progress-row-right">
              <span class="progress-row-amt">${HF.formatINRCompact(b.revenue)}</span>
              <span class="progress-row-pct">${b.occupancy_pct.toFixed(0)}%</span>
            </span>
          </div>
          <div class="slim-track"><div class="slim-fill" style="width:${Math.min(100, b.occupancy_pct)}%;background:${col}"></div></div>
        </div>`;
    }).join("");
  }

  async function loadPendingReport() {
    const q = new URLSearchParams({ page: state.pendPage, page_size: 8 });
    if (state.billingPeriodId) q.set("billing_period_id", state.billingPeriodId);
    if (state.hostelId) q.set("hostel_id", state.hostelId);
    if (state.pendStatus) q.set("status", state.pendStatus);
    if (state.search) q.set("search", state.search);
    const d = await HF.api(`/api/reports/pending-fees?${q.toString()}`);

    document.getElementById("pendingRepMeta").textContent = `${d.total} pending records · Total due: ${HF.formatINR(d.total_pending_amount, 0)}`;
    document.getElementById("pendPageInfo").textContent = `Page ${d.page} of ${d.total_pages}`;
    document.getElementById("pendPrev").disabled = d.page <= 1;
    document.getElementById("pendNext").disabled = d.page >= d.total_pages;

    const body = document.getElementById("pendingRepBody");
    if (!d.items.length) {
      body.innerHTML = `<tr><td colspan="8" class="empty-state">No pending fee balances found.</td></tr>`;
      return;
    }
    body.innerHTML = d.items.map(r => `
      <tr>
        <td><div class="student-cell"><div class="avatar soft">${HF.esc(HF.initials(r.student_name))}</div><div><div class="student-name">${HF.esc(r.student_name)}</div><div class="student-sub">${HF.esc(r.student_code)}</div></div></div></td>
        <td><div>${HF.esc(r.room_number)}</div><div class="student-sub">${HF.esc(r.hostel_name.split(" ")[0])}</div></td>
        <td>${HF.esc(r.billing_period_label)}</td>
        <td class="num">${HF.formatINR(r.total_amount, 0)}</td>
        <td class="num" style="color:var(--success)">${HF.formatINR(r.paid_amount, 0)}</td>
        <td class="num" style="font-weight:700;color:var(--danger)">${HF.formatINR(r.pending_amount, 0)}</td>
        <td style="white-space:nowrap">${HF.formatDate(r.due_date)}</td>
        <td>${HF.statusBadge(r.status)}</td>
      </tr>`).join("");
  }

  async function loadStudentQuickLedger(studentId) {
    const out = document.getElementById("repStudentLedgerOut");
    out.innerHTML = `<div class="loading-state" style="padding:14px">Loading ledger…</div>`;
    const d = await HF.api(`/api/fees/students/${studentId}/ledger`);
    const s = d.student;
    const sum = d.summary;
    out.innerHTML = `
      <div style="border:1px solid var(--border);border-radius:10px;padding:12px;background:var(--bg-main)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div><strong>${HF.esc(s.full_name)}</strong><div class="student-sub">${HF.esc(s.student_code)} · Room ${HF.esc(s.room_number)}</div></div>
          ${HF.statusBadge(sum.overall_status)}
        </div>
        <div class="receipt-row"><span>Total Assigned</span><span>${HF.formatINR(sum.total_assigned, 2)}</span></div>
        <div class="receipt-row"><span>Total Paid</span><span style="color:var(--success)">${HF.formatINR(sum.total_paid, 2)}</span></div>
        <div class="receipt-row"><span>Outstanding Balance</span><span style="color:var(--danger)">${HF.formatINR(sum.total_pending, 2)}</span></div>
        <div class="receipt-divider"></div>
        <div style="font-size:12px;font-weight:600;margin-bottom:4px">Recent Payments (${d.payments.length})</div>
        ${d.payments.slice(0, 3).map(p => `<div class="receipt-row"><span>${HF.formatDate(p.payment_date)} · ${HF.esc(p.payment_mode)}</span><span>${HF.formatINR(p.amount, 2)}</span></div>`).join("") || `<div class="student-sub">No payments recorded.</div>`}
      </div>`;
  }

  function doExport() {
    const type = document.getElementById("expReportType").value;
    const fmt = document.getElementById("expFormat").value;
    const { start, end } = currentDateBounds();
    const q = new URLSearchParams({ report_type: type, fmt, start_date: start, end_date: end, year: state.year, month: state.month });
    if (state.billingPeriodId) q.set("billing_period_id", state.billingPeriodId);
    if (state.hostelId) q.set("hostel_id", state.hostelId);
    window.location.href = `/api/reports/export?${q.toString()}`;
    HF.closeModal("modalExport");
    HF.toast(`Generating ${fmt.toUpperCase()} report…`, "success");
  }
})();
