// Admin panel client logic: generic modal open/close + sidebar toggle
(function () {
  "use strict"

  // Generic modal open
  document.querySelectorAll("[data-modal-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-modal-open")
      var modal = document.getElementById(id)
      if (modal) {
        modal.classList.add("open")
        modal.setAttribute("aria-hidden", "false")
        document.body.classList.add("modal-locked")
      }
    })
  })

  // Generic modal close (backdrop, close buttons)
  document.querySelectorAll("[data-modal-close]").forEach(function (el) {
    el.addEventListener("click", function () {
      var modal = el.closest(".modal")
      if (modal) {
        modal.classList.remove("open")
        modal.setAttribute("aria-hidden", "true")
        document.body.classList.remove("modal-locked")
      }
    })
  })

  // Close modal on Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal.open").forEach(function (modal) {
        modal.classList.remove("open")
        modal.setAttribute("aria-hidden", "true")
      })
      document.body.classList.remove("modal-locked")
    }
  })

  // Mobile sidebar toggle
  var sidebarToggle = document.getElementById("adminSidebarToggle")
  var sidebar = document.getElementById("adminSidebar")
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener("click", function () {
      sidebar.classList.toggle("is-open")
    })
  }
})()
