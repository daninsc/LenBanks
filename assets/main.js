/* ===== Len Banks Paint Party — interactions ===== */
(function () {
  "use strict";

  /* ---- Scroll reveal ---- */
  var reveals = document.querySelectorAll(".reveal:not(.in)");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Mobile menu ---- */
  var menuBtn = document.getElementById("menuBtn");
  var navLinks = document.getElementById("navlinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { navLinks.classList.remove("open"); });
    });
  }

  /* ---- Booking form ---- */
  var form = document.getElementById("bookForm");
  var card = document.getElementById("formCard");

  function setErr(input, on) {
    var field = input.closest(".field");
    if (field) field.classList.toggle("err", on);
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  if (form) {
    // clear error as the user fixes it
    form.querySelectorAll("input, select").forEach(function (el) {
      el.addEventListener("input", function () { setErr(el, false); });
      el.addEventListener("change", function () { setErr(el, false); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      var name = form.name, email = form.email, size = form.size;

      if (!name.value.trim()) { setErr(name, true); ok = false; }
      if (!validEmail(email.value.trim())) { setErr(email, true); ok = false; }
      if (!size.value) { setErr(size, true); ok = false; }

      if (!ok) {
        var firstErr = form.querySelector(".field.err input, .field.err select");
        if (firstErr) firstErr.focus();
        return;
      }
      // success state
      card.classList.add("sent");
      card.scrollTo ? null : null;
      try { window.history.replaceState(null, "", "#book"); } catch (err) {}
    });
  }

  /* ---- Year (footer) ---- */
  var y = new Date().getFullYear();
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = y; });

  /* ---- Resilient remote images ----
     www.lenbanks.com hangs on a concurrent burst of <img> requests
     (requests stay pending — no 'error' event). Fix: cancel the burst,
     re-request with a STAGGER + cache-bust, then a watchdog re-fires
     anything still stuck at naturalWidth 0. */
  var remote = [].slice.call(document.querySelectorAll("img")).filter(function (i) {
    return /^https?:/.test(i.getAttribute("src") || "");
  });
  function baseOf(img) { return img.src.split("#")[0].split("?")[0]; }
  function loaded(img) { return img.complete && img.naturalWidth > 0; }

  remote.forEach(function (img, i) {
    img.removeAttribute("loading");
    var base = baseOf(img);
    img.removeAttribute("src");   // cancel any pending/hung request (no error event)
    setTimeout(function () { img.src = base + "?v=" + Date.now(); }, i * 170);
  });

  var passes = 0;
  var watchdog = setInterval(function () {
    passes++;
    var stuck = remote.filter(function (img) { return !loaded(img); });
    if (stuck.length === 0 || passes > 6) { clearInterval(watchdog); return; }
    stuck.forEach(function (img, j) {
      var base = baseOf(img);
      img.removeAttribute("src");
      setTimeout(function () { img.src = base + "?v=" + Date.now() + "_" + passes; }, j * 170);
    });
  }, 2600);
})();
