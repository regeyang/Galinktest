(function () {
  var MAX_FIELD_CHARS = 5000;
  var COOLDOWN_SEC = 10;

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
        if (field.name === "phone" && ok) {
          ok = String(field.value || "").replace(/\D/g, "").length >= 6;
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
        showStatus(
          status,
          data.message ||
            "Thank you! Your inquiry has been sent. Please check your inbox for a confirmation from mary.zhu1@gmail.com. If it is not there, check Spam/Junk and mark it as Not spam.",
          "ok"
        );
        startCooldown();
      } catch (err) {
        showStatus(status, err.message || "Could not send your inquiry. Please email info@galinksub.com.", "error");
      } finally {
        if (!succeeded && submitBtn) submitBtn.disabled = false;
      }
    });
  });
})();
