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
    var cards = rail.querySelectorAll(".showcase-card");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timer = null;
    var nav = document.querySelector(".showcase-nav");
    var dots = document.createElement("div");
    dots.className = "showcase-dots";
    dots.setAttribute("role", "tablist");
    dots.setAttribute("aria-label", "Blanket slides");
    if (nav) nav.appendChild(dots);
    cards.forEach(function (_, index) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "Show blanket " + (index + 1));
      dot.addEventListener("click", function () {
        var card = cards[index];
        if (card) rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft, behavior: reduce ? "auto" : "smooth" });
        start();
      });
      dots.appendChild(dot);
    });
    function mark() {
      var buttons = dots.querySelectorAll("button");
      var index = 0;
      var best = Infinity;
      cards.forEach(function (card, i) {
        var distance = Math.abs(card.getBoundingClientRect().left - rail.getBoundingClientRect().left);
        if (distance < best) {
          best = distance;
          index = i;
        }
      });
      buttons.forEach(function (button, i) {
        if (i === index) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    }
    function stepWidth() {
      var card = cards[0];
      return card ? card.getBoundingClientRect().width + 16 : 280;
    }
    function go(dir) {
      var max = rail.scrollWidth - rail.clientWidth - 8;
      if (dir > 0 && rail.scrollLeft >= max) {
        rail.scrollTo({ left: 0, behavior: reduce ? "auto" : "smooth" });
      } else if (dir < 0 && rail.scrollLeft <= 8) {
        rail.scrollTo({ left: max, behavior: reduce ? "auto" : "smooth" });
      } else {
        rail.scrollBy({ left: stepWidth() * dir, behavior: reduce ? "auto" : "smooth" });
      }
    }
    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }
    function start() {
      stop();
      if (reduce || cards.length < 2) return;
      timer = window.setInterval(function () { go(1); }, 3200);
    }
    document.querySelectorAll("[data-showcase-prev]").forEach(function (button) {
      button.addEventListener("click", function () { go(-1); start(); });
    });
    document.querySelectorAll("[data-showcase-next]").forEach(function (button) {
      button.addEventListener("click", function () { go(1); start(); });
    });
    rail.addEventListener("scroll", mark, { passive: true });
    rail.addEventListener("mouseenter", stop);
    rail.addEventListener("mouseleave", start);
    rail.addEventListener("focusin", stop);
    rail.addEventListener("focusout", start);
    mark();
    start();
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
