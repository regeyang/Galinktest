(function () {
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

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var invalid = [];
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

      if (invalid.length) {
        if (status) {
          status.textContent = "Please check the highlighted fields. Nothing was sent.";
          status.style.background = "#fdecec";
          status.style.color = "#9d2c2c";
        }
        invalid[0].focus();
        return;
      }

      var endpoint = form.getAttribute("action");
      if (!endpoint) {
        if (status) {
          status.style.background = "#fdecec";
          status.style.color = "#9d2c2c";
          status.textContent = "Form endpoint is not configured yet. Please email info@galinksub.com.";
        }
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (status) {
        status.style.background = "";
        status.style.color = "";
        status.textContent = "Sending your inquiry...";
      }

      try {
        var res = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
        });
        var data = await res.json().catch(function () { return {}; });
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Could not send your inquiry. Please try again.");
        }
        form.reset();
        if (window.turnstile && typeof window.turnstile.reset === "function") {
          window.turnstile.reset();
        }
        if (status) {
          status.style.background = "#e8f7ee";
          status.style.color = "#14532d";
          status.textContent = data.message || "Thank you! Your inquiry has been sent. We will reply shortly.";
        }
      } catch (err) {
        if (status) {
          status.style.background = "#fdecec";
          status.style.color = "#9d2c2c";
          status.textContent = err.message || "Could not send your inquiry. Please email info@galinksub.com.";
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  });
})();
