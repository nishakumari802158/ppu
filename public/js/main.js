/* main.js - loader, theme toggle, toast system, shared helpers */
(function () {
  "use strict"

  // Hide loader once page is ready.
  window.addEventListener("load", function () {
    var loader = document.getElementById("loader")
    if (loader) setTimeout(function () { loader.classList.add("hide") }, 250)
  })

  /* ---------- Theme ---------- */
  var STORAGE_KEY = "jdwc-theme"
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme)
    try { localStorage.setItem(STORAGE_KEY, theme) } catch (e) {}
  }
  var saved = null
  try { saved = localStorage.getItem(STORAGE_KEY) } catch (e) {}
  if (saved) applyTheme(saved)

  document.addEventListener("click", function (e) {
    var toggle = e.target.closest("#themeToggle")
    if (!toggle) return
    var current = document.documentElement.getAttribute("data-theme") || "light"
    applyTheme(current === "light" ? "dark" : "light")
  })

  /* ---------- Toast ---------- */
  window.showToast = function (message, type) {
    var container = document.getElementById("toast-container")
    if (!container) return
    var toast = document.createElement("div")
    toast.className = "toast " + (type || "info")
    toast.textContent = message
    container.appendChild(toast)
    setTimeout(function () {
      toast.style.transition = "opacity .3s ease, transform .3s ease"
      toast.style.opacity = "0"
      toast.style.transform = "translateX(40px)"
      setTimeout(function () { toast.remove() }, 300)
    }, 3800)
  }

  // Show server flash if present.
  if (window.__FLASH__ && window.__FLASH__.message) {
    window.showToast(window.__FLASH__.message, window.__FLASH__.type)
  }

  /* ---------- Password visibility toggles ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-toggle-password]")
    if (!btn) return
    var input = document.getElementById(btn.getAttribute("data-toggle-password"))
    if (!input) return
    if (input.type === "password") { input.type = "text"; btn.textContent = "Hide" }
    else { input.type = "password"; btn.textContent = "Show" }
  })
})()
