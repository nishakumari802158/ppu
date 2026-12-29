/* navbar.js - mobile menu, scroll shadow, profile dropdown */
(function () {
  "use strict"

  var navbar = document.getElementById("navbar")
  var toggle = document.getElementById("navToggle")
  var links = document.getElementById("navLinks")

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open")
      toggle.classList.toggle("open", open)
      toggle.setAttribute("aria-expanded", String(open))
    })
    // Close menu when a link is clicked (mobile).
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open")
        toggle.classList.remove("open")
      })
    })
  }

  // Scroll shadow.
  window.addEventListener("scroll", function () {
    if (!navbar) return
    navbar.classList.toggle("scrolled", window.scrollY > 8)
  })

  // Profile dropdown.
  var trigger = document.getElementById("profileTrigger")
  var dropdown = document.getElementById("profileDropdown")
  if (trigger && dropdown) {
    trigger.addEventListener("click", function (e) {
      e.stopPropagation()
      var open = dropdown.classList.toggle("open")
      trigger.setAttribute("aria-expanded", String(open))
    })
    document.addEventListener("click", function (e) {
      if (!dropdown.contains(e.target) && !trigger.contains(e.target)) {
        dropdown.classList.remove("open")
      }
    })
  }
})()
