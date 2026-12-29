/* dashboard.js - notification bell dropdown + mark-as-read */
(function () {
  "use strict"

  var bell = document.getElementById("bellBtn")
  var dropdown = document.getElementById("bellDropdown")
  var markBtn = document.getElementById("markReadBtn")

  if (bell && dropdown) {
    bell.addEventListener("click", function (e) {
      e.stopPropagation()
      dropdown.classList.toggle("open")
    })
    document.addEventListener("click", function (e) {
      if (!dropdown.contains(e.target) && !bell.contains(e.target)) dropdown.classList.remove("open")
    })
  }

  if (markBtn) {
    markBtn.addEventListener("click", async function () {
      try {
        var res = await fetch("/dashboard/notifications/read", {
          method: "POST",
          headers: { Accept: "application/json" },
        })
        var data = await res.json()
        if (data.success) {
          dropdown.querySelectorAll(".bell-item.unread").forEach(function (el) { el.classList.remove("unread") })
          var count = document.querySelector(".bell-count")
          if (count) count.remove()
          window.showToast("All notifications marked as read.", "success")
        }
      } catch (err) {
        window.showToast("Could not update notifications.", "error")
      }
    })
  }
})()
