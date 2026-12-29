/* validation.js - shared client-side form validation helpers */
(function () {
  "use strict"

  window.Validators = {
    required: function (v) { return String(v || "").trim().length > 0 },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim()) },
    mobile: function (v) { return /^[0-9]{10}$/.test(String(v || "").trim()) },
    minLen: function (v, n) { return String(v || "").length >= n },
  }

  // Set/clear a field error message. `input` is the input element.
  window.setFieldError = function (form, name, message) {
    var el = form.querySelector('[data-error-for="' + name + '"]')
    var input = form.querySelector('[name="' + name + '"]') || form.querySelector("#" + name)
    if (el) el.textContent = message || ""
    if (input) {
      var field = input.closest(".field")
      if (field) field.classList.toggle("invalid", Boolean(message))
    }
  }

  window.clearErrors = function (form) {
    form.querySelectorAll(".field-error").forEach(function (e) { e.textContent = "" })
    form.querySelectorAll(".field.invalid").forEach(function (f) { f.classList.remove("invalid") })
  }
})()
