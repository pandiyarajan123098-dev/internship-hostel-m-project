/* Responsive SVG chart components matching the HostelFlow / Flowboard design system. */
window.Charts = (function () {
  let tooltipEl = null;

  function ensureTooltip() {
    if (!tooltipEl) {
      tooltipEl = document.createElement("div");
      tooltipEl.className = "chart-tooltip";
      document.body.appendChild(tooltipEl);
    }
    return tooltipEl;
  }

  function showTip(evt, html) {
    const tip = ensureTooltip();
    tip.innerHTML = html;
    tip.style.display = "block";
    const x = Math.min(window.innerWidth - 210, evt.clientX + 14);
    const y = Math.max(12, evt.clientY - 48);
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  function hideTip() {
    if (tooltipEl) tooltipEl.style.display = "none";
  }

  function miniRing(pct, color = "#16A34A", size = 28) {
    const r = (size - 6) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const dash = (clamped / 100) * c;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#E2E8F0" stroke-width="3.5"/>
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="3.5"
          stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${c.toFixed(2)}"
          transform="rotate(-90 ${size/2} ${size/2})"/>
      </svg>`;
  }

  function renderProgressRing(container, pct, label = "Fully Paid") {
    const size = 148;
    const stroke = 14;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const dash = (clamped / 100) * c;
    container.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${clamped}% ${label}">
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#DCFCE7" stroke-width="${stroke}"/>
        <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#16A34A" stroke-width="${stroke}"
          stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${c.toFixed(2)}"
          transform="rotate(-90 ${size/2} ${size/2})" style="transition: stroke-dasharray 0.55s ease"/>
        <text x="50%" y="47%" text-anchor="middle" font-size="28" font-weight="700" fill="#0F172A">${clamped.toFixed(1)}%</text>
        <text x="50%" y="63%" text-anchor="middle" font-size="11.5" font-weight="600" fill="#64748B">${HF.esc(label)}</text>
      </svg>`;
  }

  function renderGroupedBarChart(container, series, opts = {}) {
    if (!series || !series.length) {
      container.innerHTML = `<div class="empty-state">No transaction data available for the selected range.</div>`;
      return;
    }
    const primaryColor = opts.primaryColor || "#1A73E8";
    const secondaryColor = opts.secondaryColor || "#BFDBFE";
    const width = Math.max(540, container.clientWidth || 680);
    const height = opts.height || 255;
    const padL = 56, padR = 16, padT = 18, padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const maxVal = Math.max(100, ...series.flatMap(d => [d.income || 0, d.expenses || 0]));
    const niceMax = Math.ceil(maxVal / Math.pow(10, Math.floor(Math.log10(maxVal)))) * Math.pow(10, Math.floor(Math.log10(maxVal)));
    const gridSteps = 4;

    let gridSvg = "";
    for (let i = 0; i <= gridSteps; i++) {
      const y = padT + (plotH / gridSteps) * i;
      const val = niceMax * (1 - i / gridSteps);
      gridSvg += `
        <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#E2E8F0" stroke-dasharray="4 4" stroke-width="1"/>
        <text x="${padL - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#94A3B8">${HF.formatINRCompact(val)}</text>`;
    }

    const slotW = plotW / series.length;
    const barW = Math.min(18, Math.max(6, (slotW * 0.62) / 2));
    const gap = Math.max(3, barW * 0.25);

    let barsSvg = "";
    series.forEach((d, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      const h1 = Math.max(d.income > 0 ? 3 : 0, ((d.income || 0) / niceMax) * plotH);
      const h2 = Math.max(d.expenses > 0 ? 3 : 0, ((d.expenses || 0) / niceMax) * plotH);
      const x1 = cx - barW - gap / 2;
      const y1 = padT + plotH - h1;
      const x2 = cx + gap / 2;
      const y2 = padT + plotH - h2;

      barsSvg += `
        <g class="bar-grp" data-idx="${idx}" style="cursor:pointer">
          <rect x="${padL + slotW * idx}" y="${padT}" width="${slotW}" height="${plotH}" fill="transparent"/>
          <rect x="${x1}" y="${y1}" width="${barW}" height="${h1}" rx="4" fill="${primaryColor}"/>
          <rect x="${x2}" y="${y2}" width="${barW}" height="${h2}" rx="4" fill="${secondaryColor}"/>
          <text x="${cx}" y="${height - 12}" text-anchor="middle" font-size="11.5" fill="#64748B">${HF.esc(d.label)}</text>
        </g>`;
    });

    container.innerHTML = `<svg width="100%" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet">${gridSvg}${barsSvg}</svg>`;

    container.querySelectorAll(".bar-grp").forEach((g) => {
      const idx = Number(g.dataset.idx);
      const d = series[idx];
      g.addEventListener("mousemove", (e) => {
        showTip(e, `
          <div style="font-weight:700;margin-bottom:4px">${HF.esc(d.full_label || d.label)}</div>
          <div><span style="color:#60A5FA">●</span> Income: <strong>${HF.formatINR(d.income, 0)}</strong></div>
          <div><span style="color:#BFDBFE">●</span> Expenses: <strong>${HF.formatINR(d.expenses, 0)}</strong></div>
          <div style="border-top:1px solid rgba(255,255,255,0.18);margin-top:4px;padding-top:3px">Net: <strong>${HF.formatINR(d.net, 0)}</strong></div>
        `);
      });
      g.addEventListener("mouseleave", hideTip);
    });
  }

  function renderPaidPendingBars(container, data) {
    const items = [
      { label: "Paid Amount", amount: data.paid_amount || 0, color: "#16A34A", bg: "#DCFCE7" },
      { label: "Partially Paid (Due)", amount: data.partially_paid_balance || 0, color: "#D97706", bg: "#FEF3C7" },
      { label: "Unpaid Balance", amount: data.unpaid_balance || 0, color: "#1A73E8", bg: "#DBEAFE" },
      { label: "Overdue Balance", amount: data.overdue_balance || 0, color: "#DC2626", bg: "#FEE2E2" },
    ];
    const total = Math.max(1, items[0].amount + items[1].amount + items[2].amount);
    container.innerHTML = items.map(it => {
      const pct = Math.min(100, (it.amount / total) * 100);
      return `
        <div class="progress-row">
          <div class="progress-row-head">
            <span class="progress-row-label"><span class="dot" style="background:${it.color}"></span>${HF.esc(it.label)}</span>
            <span class="progress-row-right">
              <span class="progress-row-amt">${HF.formatINR(it.amount, 0)}</span>
              <span class="progress-row-pct">${pct.toFixed(0)}%</span>
            </span>
          </div>
          <div class="slim-track"><div class="slim-fill" style="width:${pct.toFixed(1)}%;background:${it.color}"></div></div>
        </div>`;
    }).join("");
  }

  return { miniRing, renderProgressRing, renderGroupedBarChart, renderPaidPendingBars };
})();
