(function () {
  function money(amount, region) {
    var locale = region && region.locale ? region.locale : "en-US";
    var code = region && region.code ? region.code : "USD";
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: code,
        maximumFractionDigits: 2
      }).format(amount);
    } catch (err) {
      return amount.toFixed(2);
    }
  }

  function currentRegion() {
    var id = document.documentElement.getAttribute("data-region") || "us";
    var map = (window.GalinkSub && window.GalinkSub.regions) || {};
    return map[id] || { code: "USD", locale: "en-US" };
  }

  function num(input, fallback) {
    var value = parseFloat(input.value);
    return Number.isFinite(value) ? value : fallback;
  }

  function bind(calc) {
    var qtyRange = calc.querySelector("[data-qty-range]");
    var qty = calc.querySelector("[data-qty]");
    var price = calc.querySelector("[data-price]");
    var cost = calc.querySelector("[data-cost]");
    var share = calc.querySelector("[data-share]");
    var sales = calc.querySelector("[data-sales]");
    var profit = calc.querySelector("[data-profit]");
    var margin = calc.querySelector("[data-margin]");
    var note = calc.querySelector("[data-calc-note]");
    var out = calc.querySelector(".calc-out");

    function render() {
      var region = currentRegion();
      var q = Math.max(0, num(qty, 0));
      var p = num(price, 0);
      var c = num(cost, 0);
      var s = Math.min(100, Math.max(0, num(share, 0)));
      var each = p - c;
      var salesTotal = q * p;
      var raise = q * each * (s / 100);
      sales.textContent = money(salesTotal, region);
      profit.textContent = money(raise, region);
      margin.textContent = money(each, region);
      var warn = each < 0;
      out.classList.toggle("is-warn", warn);
      note.textContent = warn
        ? "At these example numbers, the selling price is below the example unit cost, so the worksheet shows a shortfall. Change the inputs. This is not a quote."
        : "Example fundraising amount = quantity × (selling price − unit cost) × the share you type. Editable worksheet only. Not a Galink price or profit promise.";
      out.classList.remove("is-fresh");
      void out.offsetWidth;
      out.classList.add("is-fresh");
    }

    function syncFromRange() {
      qty.value = qtyRange.value;
      render();
    }

    function syncFromQty() {
      var q = Math.max(1, Math.min(2000, num(qty, 1)));
      qty.value = String(q);
      qtyRange.value = String(Math.max(1, Math.min(500, q)));
      render();
    }

    qtyRange.addEventListener("input", syncFromRange);
    qty.addEventListener("input", syncFromQty);
    [price, cost, share].forEach(function (input) {
      input.addEventListener("input", render);
    });

    var reset = calc.querySelector("[data-calc-reset]");
    if (reset) {
      reset.addEventListener("click", function () {
        qty.value = calc.getAttribute("data-default-qty") || "50";
        qtyRange.value = String(Math.max(1, Math.min(500, parseFloat(qty.value) || 50)));
        price.value = calc.getAttribute("data-default-price") || "30";
        cost.value = calc.getAttribute("data-default-cost") || "11.80";
        share.value = calc.getAttribute("data-default-share") || "100";
        render();
      });
    }

    document.addEventListener("galink:region", render);
    render();
  }

  document.querySelectorAll("[data-calculator]").forEach(bind);
})();
