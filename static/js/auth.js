(() => {
  const form = document.getElementById("signInForm");
  const roleInput = document.getElementById("roleInput");
  const roleTabs = document.querySelectorAll(".role-tab");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const usernameError = document.getElementById("usernameError");
  const passwordError = document.getElementById("passwordError");
  const formAlert = document.getElementById("formAlert");
  const submitBtn = document.getElementById("submitBtn");
  const submitBtnText = submitBtn.querySelector(".btn-text");
  const togglePwBtn = document.getElementById("togglePassword");
  const eyeIcon = togglePwBtn.querySelector(".icon-eye");
  const eyeOffIcon = togglePwBtn.querySelector(".icon-eye-off");

  const forgotBtn = document.getElementById("forgotBtn");
  const forgotModal = document.getElementById("forgotModal");
  const closeModalBtn = document.getElementById("closeModal");
  const confirmModalBtn = document.getElementById("confirmModal");
  const demoChips = document.querySelectorAll(".demo-chip");

  const DEMO_ACCOUNTS = {
    admin: {
      username: "admin@hostelflow.edu",
      password: "Admin@123",
      label: "Admin",
    },
    manager: {
      username: "manager.blocka@hostelflow.edu",
      password: "Manager@123",
      label: "Manager",
    },
  };

  function setRole(role) {
    roleInput.value = role;
    roleTabs.forEach((tab) => {
      const isSelected = tab.dataset.role === role;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
    });

    const label = role === "admin" ? "Admin" : "Manager";
    submitBtnText.textContent = `Sign In as ${label}`;
    usernameInput.placeholder =
      role === "admin" ? "admin@hostelflow.edu" : "manager.blocka@hostelflow.edu";
  }

  function showAlert(message, type) {
    formAlert.textContent = message;
    formAlert.className = `form-alert is-${type}`;
    formAlert.hidden = false;
  }

  function clearAlert() {
    formAlert.hidden = true;
    formAlert.textContent = "";
    formAlert.className = "form-alert";
  }

  function setFieldError(inputEl, errorEl, message) {
    const wrap = inputEl.closest(".input-wrap");
    if (message) {
      wrap.classList.add("has-error");
      errorEl.textContent = message;
    } else {
      wrap.classList.remove("has-error");
      errorEl.textContent = "";
    }
  }

  function validateForm() {
    let valid = true;
    const usernameVal = usernameInput.value.trim();
    const passwordVal = passwordInput.value;

    if (!usernameVal) {
      setFieldError(usernameInput, usernameError, "Please enter your username or email.");
      valid = false;
    } else if (usernameVal.includes("@") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usernameVal)) {
      setFieldError(usernameInput, usernameError, "Please enter a valid email address.");
      valid = false;
    } else {
      setFieldError(usernameInput, usernameError, "");
    }

    if (!passwordVal) {
      setFieldError(passwordInput, passwordError, "Please enter your password.");
      valid = false;
    } else if (passwordVal.length < 6) {
      setFieldError(passwordInput, passwordError, "Password must be at least 6 characters.");
      valid = false;
    } else {
      setFieldError(passwordInput, passwordError, "");
    }

    return valid;
  }

  roleTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      clearAlert();
      setRole(tab.dataset.role);
    });
  });

  togglePwBtn.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    togglePwBtn.setAttribute("aria-pressed", String(!showing));
    togglePwBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    eyeIcon.hidden = !showing;
    eyeOffIcon.hidden = showing;
  });

  usernameInput.addEventListener("input", () => {
    if (usernameError.textContent) validateForm();
  });

  passwordInput.addEventListener("input", () => {
    if (passwordError.textContent) validateForm();
  });

  demoChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const role = chip.dataset.fill;
      const creds = DEMO_ACCOUNTS[role];
      if (!creds) return;
      setRole(role);
      usernameInput.value = creds.username;
      passwordInput.value = creds.password;
      setFieldError(usernameInput, usernameError, "");
      setFieldError(passwordInput, passwordError, "");
      clearAlert();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearAlert();

    if (!validateForm()) {
      showAlert("Please fix the highlighted fields before signing in.", "error");
      return;
    }

    const activeRole = roleInput.value;
    const usernameVal = usernameInput.value.trim();
    const passwordVal = passwordInput.value;
    const demo = DEMO_ACCOUNTS[activeRole];

    submitBtn.disabled = true;
    submitBtnText.textContent = "Signing in...";

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtnText.textContent = `Sign In as ${demo.label}`;

      if (usernameVal === demo.username && passwordVal === demo.password) {
        showAlert(
          `Signed in as ${demo.label} (${usernameVal}). Ready to route to the ${demo.label} Dashboard.`,
          "success"
        );
      } else {
        showAlert(
          `Invalid ${demo.label.toLowerCase()} credentials. Use the Demo Credentials buttons below to test, or connect Django authentication.`,
          "error"
        );
      }
    }, 350);
  });

  function closeModal() {
    forgotModal.hidden = true;
    forgotBtn.focus();
  }

  forgotBtn.addEventListener("click", () => {
    forgotModal.hidden = false;
    confirmModalBtn.focus();
  });

  closeModalBtn.addEventListener("click", closeModal);
  confirmModalBtn.addEventListener("click", closeModal);
  forgotModal.addEventListener("click", (event) => {
    if (event.target === forgotModal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !forgotModal.hidden) {
      closeModal();
    }
  });
})();
