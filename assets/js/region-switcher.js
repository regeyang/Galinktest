(function () {
  var REGIONS = {
    us: {
      code: "USD",
      locale: "en-US",
      unit: "in",
      unitLabel: "inches",
      name: "United States",
      hint: "Sea freight to one address is included in the two US-dollar blanket prices and takes 30–45 days. Payment terms are on the written quote."
    },
    uk: {
      code: "GBP",
      locale: "en-GB",
      unit: "cm",
      unitLabel: "centimetres",
      name: "United Kingdom",
      hint: "Describe sizes in centimetres. The published blanket prices are in US dollars. VAT and payment terms are on the written quote."
    },
    canada: {
      code: "CAD",
      locale: "en-CA",
      unit: "cm",
      unitLabel: "centimetres",
      name: "Canada",
      hint: "The published blanket prices are in US dollars. Sea freight to one address takes 30–45 days. Payment terms are on the written quote."
    },
    australia: {
      code: "AUD",
      locale: "en-AU",
      unit: "cm",
      unitLabel: "centimetres",
      name: "Australia",
      hint: "Describe sizes in centimetres. The published blanket prices are in US dollars. Sea freight to one address takes 30–45 days."
    }
  };

  var root = document.documentElement;
  var storageKey = "galinksub-region";

  function readQuery() {
    try {
      return new URLSearchParams(window.location.search).get("region");
    } catch (err) {
      return null;
    }
  }

  function initialRegion() {
    var fromPage = root.getAttribute("data-default-region");
    if (fromPage && REGIONS[fromPage]) return { id: fromPage, persist: true };
    var fromQuery = readQuery();
    if (fromQuery && REGIONS[fromQuery]) return { id: fromQuery, persist: true };
    try {
      var stored = localStorage.getItem(storageKey);
      if (stored && REGIONS[stored]) return { id: stored, persist: false };
    } catch (err) {
      /* private mode */
    }
    return { id: "us", persist: false };
  }

  function apply(id, persist) {
    var region = REGIONS[id] ? id : "us";
    var data = REGIONS[region];
    root.setAttribute("data-region", region);
    if (persist) {
      try {
        localStorage.setItem(storageKey, region);
      } catch (err) {
        /* ignore */
      }
    }
    document.querySelectorAll("[data-set-region]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-region") === region ? "true" : "false");
    });
    document.querySelectorAll("[data-currency-code]").forEach(function (node) {
      node.textContent = data.code;
    });
    document.querySelectorAll("[data-unit-label]").forEach(function (node) {
      node.textContent = data.unitLabel;
    });
    document.querySelectorAll("[data-region-name]").forEach(function (node) {
      node.textContent = data.name;
    });
    document.querySelectorAll("[data-region-hint]").forEach(function (node) {
      node.textContent = data.hint;
    });
    var select = document.querySelector("[data-region-field]");
    if (select && select.value !== region) select.value = region;
    document.dispatchEvent(new CustomEvent("galink:region", { detail: { id: region, region: data } }));
  }

  document.querySelectorAll("[data-set-region]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      apply(btn.getAttribute("data-set-region"), true);
    });
  });

  var select = document.querySelector("[data-region-field]");
  if (select) {
    select.addEventListener("change", function () {
      apply(select.value, true);
    });
  }

  var start = initialRegion();
  apply(start.id, start.persist);
  window.GalinkSub = window.GalinkSub || {};
  window.GalinkSub.regions = REGIONS;
  window.GalinkSub.setRegion = function (id) {
    apply(id, true);
  };
})();
