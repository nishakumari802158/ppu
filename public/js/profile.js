/* profile.js - photo preview + AJAX profile update */
(function () {
  "use strict"

  var form = document.getElementById("profileForm")
  if (!form) return

  // Photo preview.
  var photoInput = document.getElementById("photoInput")
  var preview = document.getElementById("avatarPreview")
  var fallback = document.getElementById("avatarFallback")
  if (photoInput) {
    photoInput.addEventListener("change", function () {
      var file = this.files && this.files[0]
      if (!file) return
      if (preview) {
        preview.src = URL.createObjectURL(file)
        preview.classList.remove("hidden")
      }
      if (fallback) fallback.classList.add("hidden")
    })
  }

  var alertBox = document.getElementById("profileAlert")
  function showAlert(msg, type) {
    if (!alertBox) return
    alertBox.textContent = msg
    alertBox.className = "inline-alert alert-" + (type === "error" ? "error" : "success")
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault()
    var submit = document.getElementById("profileSubmit")
    submit.disabled = true
    var original = submit.textContent
    submit.textContent = "Saving..."

    try {
      var fd = new FormData(form)
      var res = await fetch("/dashboard/profile", { method: "POST", headers: { Accept: "application/json" }, body: fd })
      var data = await res.json()
      if (data.success) {
        showAlert(data.message, "success")
        window.showToast(data.message, "success")
      } else {
        showAlert(data.message || "Update failed.", "error")
        window.showToast(data.message || "Update failed.", "error")
      }
    } catch (err) {
      showAlert("Network error. Please try again.", "error")
    } finally {
      submit.disabled = false
      submit.textContent = original
    }
  })
})()
