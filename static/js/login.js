(function () {
  const ACCOUNTS = {
    admin: { email: "admin@hostelflow.edu", pw: "Admin@123", label: "Admin" },
    warden: { email: "warden.blocka@hostelflow.edu", pw: "Warden@123", label: "Warden" },
    student: { email: "student@hostelflow.edu", pw: "Student@123", label: "Student" },
  };

  const form = document.getElementById("loginForm");
  const emailEl = document.getElementById("email");
  const pwEl = document.getElementById("password");
  const errEl = document.getElementById("loginError");
  const submitBtn = document.getElementById("submitBtn");
  const tabs = document.querySelectorAll(".role-tab");

  function setRole(role) {
    tabs.forEach(t => t.classList.toggle("active", t.dataset.role === role));
    const acc = ACCOUNTS[role] || ACCOUNTS.admin;
    submitBtn.textContent = `Sign In as ${acc.label}`;
    emailEl.placeholder = acc.email;
  }

  tabs.forEach(t => t.addEventListener("click", () => setRole(t.dataset.role)));

  document.querySelectorAll(".demo-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      const r = btn.dataset.fill;
      const acc = ACCOUNTS[r];
      setRole(r);
      emailEl.value = acc.email;
      pwEl.value = acc.pw;
      errEl.style.display = "none";
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errEl.style.display = "none";
    submitBtn.disabled = true;
    const prev = submitBtn.textContent;
    submitBtn.textContent = "Signing in…";
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: emailEl.value.trim(), password: pwEl.value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Invalid credentials");
      window.location.href = data.redirect_url || "/";
    } catch (err) {
      errEl.textContent = err.message;
      errEl.style.display = "block";
      submitBtn.disabled = false;
      submitBtn.textContent = prev;
    }
  });
})();
