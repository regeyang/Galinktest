(function () {
  var MAX_FILES = 5;
  var MAX_FILE_BYTES = 10 * 1024 * 1024;
  var MAX_TOTAL_BYTES = 15 * 1024 * 1024;
  var MAX_FIELD_CHARS = 5000;
  var COOLDOWN_SEC = 10;
  var ALLOWED_EXT = /\.(png|jpe?g|webp|pdf|svg|ai|eps|psd|zip|doc|docx)$/i;

  function validateFiles(form) {
    var totalFiles = 0;
    var totalBytes = 0;
    var inputs = form.querySelectorAll('input[type="file"]');
    for (var i = 0; i < inputs.length; i++) {
      var files = inputs[i].files;
      if (!files) continue;
      for (var j = 0; j < files.length; j++) {
        var f = files[j];
        if (!f.name || f.size === 0) continue;
        totalFiles += 1;
        if (totalFiles > MAX_FILES) {
          return "You can attach up to " + MAX_FILES + " files per inquiry.";
        }
        if (f.size > MAX_FILE_BYTES) {
          return 'File "' + f.name + '" exceeds the 10MB limit.';
        }
        totalBytes += f.size;
        if (totalBytes > MAX_TOTAL_BYTES) {
          return "Total attachments exceed the 15MB limit.";
        }
        if (!ALLOWED_EXT.test(f.name)) {
          return 'Unsupported file type: "' + f.name + '". Allowed: PNG, JPG, WEBP, PDF, SVG, AI, EPS, PSD, ZIP, DOC, DOCX.';
        }
      }
    }
    return "";
  }

  function showStatus(el, msg, type) {
    if (!el) return;
    el.textContent = msg;
    if (type === "error") {
      el.style.background = "#fdecec";
      el.style.color = "#9d2c2c";
    } else if (type === "ok") {
      el.style.background = "#e8f7ee";
      el.style.color = "#14532d";
    } else {
      el.style.background = "";
      el.style.color = "";
    }
  }

  document.querySelectorAll("[data-filter-root]").forEach(function (root) {
    var state = { style: "all", scene: "all" };
    var cards = root.querySelectorAll("[data-style]");
    var empty = root.querySelector("[data-filter-empty]");

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var styleOk = state.style === "all" || card.getAttribute("data-style") === state.style;
        var sceneOk = state.scene === "all" || card.getAttribute("data-scene") === state.scene;
        var match = styleOk && sceneOk;
        card.hidden = !match;
        if (match) shown += 1;
      });
      if (empty) empty.hidden = shown !== 0;
    }

    root.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-filter");
        state[key] = btn.getAttribute("data-value");
        root.querySelectorAll('[data-filter="' + key + '"]').forEach(function (peer) {
          peer.setAttribute("aria-pressed", peer === btn ? "true" : "false");
        });
        apply();
      });
    });
  });

  document.querySelectorAll("[data-form]").forEach(function (form) {
    var status = form.querySelector("[data-form-status]");
    var submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
    var loadedAt = Date.now();
    var cooldownTimer = null;

    // 选文件时即刻校验，不浪费流量上传超大/非法文件
    form.querySelectorAll('input[type="file"]').forEach(function (input) {
      input.addEventListener("change", function () {
        var err = validateFiles(form);
        if (err) {
          showStatus(status, err, "error");
        } else if (status && status.style.color === "rgb(157, 44, 44)") {
          showStatus(status, "", "info");
        }
      });
    });

    function startCooldown() {
      if (!submitBtn) return;
      var origText = submitBtn.tagName === "INPUT" ? submitBtn.value : submitBtn.textContent;
      var left = COOLDOWN_SEC;
      submitBtn.disabled = true;
      function tick() {
        if (left <= 0) {
          window.clearInterval(cooldownTimer);
          cooldownTimer = null;
          submitBtn.disabled = false;
          if (submitBtn.tagName === "INPUT") submitBtn.value = origText;
          else submitBtn.textContent = origText;
          return;
        }
        var label = "Sent (" + left + "s)";
        if (submitBtn.tagName === "INPUT") submitBtn.value = label;
        else submitBtn.textContent = label;
        left -= 1;
      }
      tick();
      cooldownTimer = window.setInterval(tick, 1000);
    }

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (cooldownTimer) return;

      var invalid = [];
      var tooLong = "";
      form.querySelectorAll("[required]").forEach(function (field) {
        var ok = field.type === "checkbox" ? field.checked : String(field.value || "").trim() !== "";
        if (field.type === "email" && ok) {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
        }
        field.setAttribute("aria-invalid", ok ? "false" : "true");
        var error = field.closest(".field, .check");
        var msg = error ? error.querySelector(".form-error") : null;
        if (!ok) {
          invalid.push(field);
          if (msg) msg.hidden = false;
        } else if (msg) {
          msg.hidden = true;
        }
      });

      form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="url"], textarea').forEach(function (field) {
        if (String(field.value || "").length > MAX_FIELD_CHARS) {
          tooLong = "One of your fields exceeds the " + MAX_FIELD_CHARS + "-character limit.";
        }
      });

      if (invalid.length) {
        showStatus(status, "Please check the highlighted fields. Nothing was sent.", "error");
        invalid[0].focus();
        return;
      }

      if (tooLong) {
        showStatus(status, tooLong, "error");
        return;
      }

      var fileErr = validateFiles(form);
      if (fileErr) {
        showStatus(status, fileErr, "error");
        return;
      }

      var endpoint = form.getAttribute("action");
      if (!endpoint) {
        showStatus(status, "Form endpoint is not configured yet. Please email info@galinksub.com.", "error");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      showStatus(status, "Sending your inquiry...", "info");

      var succeeded = false;
      try {
        var fd = new FormData(form);
        fd.set("_loaded_at", String(loadedAt));
        var res = await fetch(endpoint, {
          method: "POST",
          body: fd,
        });
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Could not send your inquiry. Please try again.");
        }
        succeeded = true;
        form.reset();
        loadedAt = Date.now();
        if (window.turnstile && typeof window.turnstile.reset === "function") {
          window.turnstile.reset();
        }
        showStatus(status, data.message || "Thank you! Your inquiry has been sent. We will reply shortly.", "ok");
        startCooldown();
      } catch (err) {
        showStatus(status, err.message || "Could not send your inquiry. Please email info@galinksub.com.", "error");
      } finally {
        if (!succeeded && submitBtn) submitBtn.disabled = false;
      }
    });
  });
})();
