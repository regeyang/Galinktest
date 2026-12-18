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

  var desktopNav = window.matchMedia("(hover: hover) and (min-width: 961px)");
  var menus = document.querySelectorAll(".has-sub");
  menus.forEach(function (item) {
    var summary = item.querySelector("summary");
    if (summary) {
      summary.addEventListener("click", function (event) {
        if (desktopNav.matches) event.preventDefault();
      });
    }
    item.addEventListener("mouseenter", function () {
      if (!desktopNav.matches) return;
      menus.forEach(function (other) {
        if (other !== item) other.removeAttribute("open");
      });
      item.setAttribute("open", "");
    });
    item.addEventListener("mouseleave", function () {
      if (desktopNav.matches) item.removeAttribute("open");
    });
  });

  var show = document.querySelector("[data-slideshow]");
  if (show) {
    var frame = show.querySelector(".slide-frame");
    var track = show.querySelector(".slide-track");
    var slides = track.querySelectorAll(".slide");
    var dotsBox = show.querySelector(".slide-dots");
    var index = 0;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timer = null;
    function render() {
      var width = frame.clientWidth || frame.getBoundingClientRect().width || 1;
      var i;
      track.style.width = (width * slides.length) + "px";
      for (i = 0; i < slides.length; i++) {
        slides[i].style.flex = "0 0 " + width + "px";
        slides[i].style.width = width + "px";
        slides[i].style.maxWidth = width + "px";
      }
      track.style.transform = "translate3d(" + (-index * width) + "px,0,0)";
      dotsBox.querySelectorAll("button").forEach(function (button, n) {
        var active = n === index;
        button.setAttribute("aria-selected", active ? "true" : "false");
        if (active) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    }
    function go(next) {
      index = (next + slides.length) % slides.length;
      render();
    }
    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
      dot.setAttribute("aria-label", "Show blanket " + (i + 1));
      dot.addEventListener("click", function () { go(i); start(); });
      dotsBox.appendChild(dot);
    });
    show.querySelector(".slide-prev").addEventListener("click", function () { go(index - 1); start(); });
    show.querySelector(".slide-next").addEventListener("click", function () { go(index + 1); start(); });
    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }
    function start() {
      stop();
      if (reduce || slides.length < 2) return;
      timer = window.setInterval(function () { go(index + 1); }, 3500);
    }
    show.addEventListener("mouseenter", stop);
    show.addEventListener("mouseleave", start);
    show.addEventListener("focusin", stop);
    show.addEventListener("focusout", start);
    window.addEventListener("resize", render);
    render();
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
