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
    form.addEventListener("submit", function (event) {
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
          status.textContent = "Check the highlighted fields. Nothing was sent.";
          status.style.background = "#fdecec";
          status.style.color = "#9d2c2c";
        }
        invalid[0].focus();
        return;
      }
      var file = form.querySelector('input[type="file"]');
      var fileNote = "";
      if (file && file.files && file.files.length) {
        fileNote = " File not uploaded: " + file.files[0].name + " is still only on this device.";
      }
      if (status) {
        status.style.background = "";
        status.style.color = "";
        status.textContent = "Checked on this device. Nothing was sent — connect a form endpoint before launch, then this page can deliver the inquiry." + fileNote;
      }
    });
  });
})();
