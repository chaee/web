(function () {
  var root = document.documentElement;

  // ---------- language (en / ko) ----------
  function readSaved() {
    try { return localStorage.getItem("lang"); } catch (e) { return null; }
  }
  function save(lang) {
    try { localStorage.setItem("lang", lang); } catch (e) {}
  }

  var params = new URLSearchParams(location.search);
  var lang = params.get("lang") || readSaved() ||
    ((navigator.language || "").toLowerCase().indexOf("ko") === 0 ? "ko" : "en");
  if (lang !== "ko") lang = "en";

  function apply(l) {
    root.setAttribute("data-lang", l);
    root.setAttribute("lang", l);
    var btn = document.querySelector(".lang-toggle");
    if (btn) {
      btn.innerHTML = l === "en"
        ? '<span class="on">en</span>/<span class="off">ko</span>'
        : '<span class="off">en</span>/<span class="on">ko</span>';
      btn.setAttribute("aria-label", l === "en" ? "한국어로 보기" : "View in English");
    }
  }
  apply(lang);

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".lang-toggle");
    if (!btn) return;
    lang = lang === "en" ? "ko" : "en";
    save(lang);
    apply(lang);
  });

  // ---------- render news / activities ----------
  function render(listId, items) {
    var el = document.getElementById(listId);
    if (!el) return;
    if (!items || !items.length) {
      el.innerHTML = "";
      return;
    }
    el.innerHTML = items.map(function (it) {
      var iso = it.date.replace(/\//g, "-");
      return '<li><time datetime="' + iso + '">' + it.date + "</time>" +
        '<span class="text"><span lang="en">' + it.en + '</span>' +
        '<span lang="ko">' + (it.ko || it.en) + "</span></span></li>";
    }).join("");
  }

  var data = window.SITE_DATA || {};
  render("news-list", data.news);
  render("activities-list", data.activities);

  // ---------- cv page: short (HTML) / long (PDF) switch ----------
  var panels = document.querySelectorAll("[data-cv-panel]");
  if (panels.length) {
    var showCv = function () {
      var which = location.hash === "#long" ? "long" : "short";
      panels.forEach(function (p) {
        var on = p.getAttribute("data-cv-panel") === which;
        p.hidden = !on;
        // load the PDF only when the long cv is first opened
        var frame = on && p.querySelector("iframe[data-src]");
        if (frame && !frame.getAttribute("src")) frame.setAttribute("src", frame.getAttribute("data-src"));
      });
      document.querySelectorAll("[data-cv]").forEach(function (a) {
        if (a.getAttribute("data-cv") === which) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };
    window.addEventListener("hashchange", showCv);
    showCv();
  }
})();
