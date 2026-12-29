/* login.js - auth modal orchestration + AJAX login */
(function () {
  "use strict"

  var overlay = document.getElementById("authOverlay")
  var loginModal = document.getElementById("loginModal")
  var registerModal = document.getElementById("registerModal")
  if (!overlay) return

  var forced = Boolean(window.__FORCE_LOGIN__)

  function openModal(which) {
    overlay.classList.add("open")
    overlay.setAttribute("aria-hidden", "false")
    if (which === "register") {
      registerModal.classList.add("active")
      loginModal.classList.remove("active")
    } else {
      loginModal.classList.add("active")
      registerModal.classList.remove("active")
    }
    document.body.style.overflow = "hidden"
  }

  function closeModal() {
    if (forced) return // cannot close when login is required
    overlay.classList.remove("open")
    overlay.setAttribute("aria-hidden", "true")
    loginModal.classList.remove("active")
    registerModal.classList.remove("active")
    document.body.style.overflow = ""
  }

  window.openAuthModal = openModal
  window.closeAuthModal = closeModal

  // Triggers.
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-open-login]")) { e.preventDefault(); openModal("login") }
    if (e.target.closest("[data-open-register]")) { e.preventDefault(); openModal("register") }
    // Click on backdrop (overlay itself, not the modal) closes it.
    if (e.target === overlay) closeModal()
  })

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal()
  })

  // Force login popup on protected/home entry.
  if (forced) {
    openModal("login")
  }

  /* ---------- AJAX login ---------- */
  var form = document.getElementById("loginForm")
  if (!form) return

  form.addEventListener("submit", async function (e) {
    e.preventDefault()
    window.clearErrors(form)

    var identifier = form.identifier.value.trim()
    var password = form.password.value

    var ok = true
    if (!window.Validators.required(identifier)) { window.setFieldError(form, "identifier", "Enter your email or roll number."); ok = false }
    if (!window.Validators.required(password)) { window.setFieldError(form, "password", "Enter your password."); ok = false }
    if (!ok) return

    var submit = document.getElementById("loginSubmit")
    var label = submit.querySelector(".btn-label")
    var original = label.textContent
    submit.disabled = true
    label.textContent = "Signing in..."

    try {
      var res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ identifier: identifier, password: password }),
      })
      var data = await res.json()
      if (data.success) {
        window.showToast(data.message, "success")
        window.location.href = data.redirect || "/dashboard"
      } else {
        window.showToast(data.message || "Login failed.", "error")
        submit.disabled = false
        label.textContent = original
      }
    } catch (err) {
      window.showToast("Network error. Please try again.", "error")
      submit.disabled = false
      label.textContent = original
    }
  })
})()
