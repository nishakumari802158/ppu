/* register.js - AJAX student registration with validation */
(function () {
  "use strict"

  var form = document.getElementById("registerForm")
  if (!form) return

  form.addEventListener("submit", async function (e) {
    e.preventDefault()
    window.clearErrors(form)

    var V = window.Validators
    var ok = true
    var requiredFields = [
      ["fullName", "Full name is required."],
      ["fatherName", "Father's name is required."],
      ["motherName", "Mother's name is required."],
      ["rollNumber", "Roll number is required."],
      ["registrationNumber", "Registration number is required."],
      ["course", "Course is required."],
      ["semester", "Please select a semester."],
      ["session", "Session is required."],
      ["address", "Address is required."],
    ]
    requiredFields.forEach(function (f) {
      if (!V.required(form[f[0]].value)) { window.setFieldError(form, f[0], f[1]); ok = false }
    })

    if (!V.email(form.email.value)) { window.setFieldError(form, "email", "Enter a valid email."); ok = false }
    if (!V.mobile(form.mobile.value)) { window.setFieldError(form, "mobile", "Enter a valid 10-digit mobile number."); ok = false }
    if (!V.required(form.dob.value)) { window.setFieldError(form, "dob", "Date of birth is required."); ok = false }
    if (!V.minLen(form.password.value, 6)) { window.setFieldError(form, "regPassword", "Password must be at least 6 characters."); ok = false }
    if (form.password.value !== form.confirmPassword.value) { window.setFieldError(form, "confirmPassword", "Passwords do not match."); ok = false }

    if (!ok) return

    var submit = document.getElementById("registerSubmit")
    var label = submit.querySelector(".btn-label")
    var original = label.textContent
    submit.disabled = true
    label.textContent = "Creating account..."

    try {
      var fd = new FormData(form)
      var res = await fetch("/register", { method: "POST", headers: { Accept: "application/json" }, body: fd })
      var data = await res.json()
      if (data.success) {
        window.showToast(data.message, "success")
        form.reset()
        if (window.openAuthModal) window.openAuthModal("login")
      } else {
        window.showToast(data.message || "Registration failed.", "error")
      }
    } catch (err) {
      window.showToast("Network error. Please try again.", "error")
    } finally {
      submit.disabled = false
      label.textContent = original
    }
  })
})()
