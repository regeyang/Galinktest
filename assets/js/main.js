(function () {
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-stuck", window.scrollY > 8);
    var visual = document.querySelector("[data-parallax]");
    if (!visual) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      visual.style.transform = "";
      return;
    }
    var y = Math.min(window.scrollY, 280) * 0.06;
    visual.style.transform = "translateY(" + y.toFixed(1) + "px)";
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var box = document.querySelector(".nav-check");
  if (box) {
    box.addEventListener("change", function () {
      document.body.classList.toggle("nav-open", box.checked);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (box.checked) {
          box.checked = false;
          document.body.classList.remove("nav-open");
        }
        document.querySelectorAll(".has-sub[open]").forEach(function (item) {
          item.removeAttribute("open");
        });
      }
    });
    document.querySelectorAll(".site-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 960px)").matches) {
          box.checked = false;
          document.body.classList.remove("nav-open");
        }
      });
    });
  }

  var rail = document.querySelector(".showcase-rail");
  if (rail) {
    var step = function () {
      var card = rail.querySelector(".showcase-card");
      return card ? card.getBoundingClientRect().width + 16 : 320;
    };
    document.querySelectorAll("[data-showcase-prev]").forEach(function (button) {
      button.addEventListener("click", function () {
        rail.scrollBy({ left: -step(), behavior: "smooth" });
      });
    });
    document.querySelectorAll("[data-showcase-next]").forEach(function (button) {
      button.addEventListener("click", function () {
        rail.scrollBy({ left: step(), behavior: "smooth" });
      });
    });
  }

  var nodes = document.querySelectorAll(".reveal");
  function showAll() {
    nodes.forEach(function (node) {
      node.classList.add("is-in");
    });
  }
  if (!nodes.length) return;
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showAll();
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  nodes.forEach(function (node) {
    io.observe(node);
  });
  window.setTimeout(showAll, 2500);
})();
