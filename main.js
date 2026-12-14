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

  // ---------- colour theme (round button next to en/ko) ----------
  var THEMES = [
    { name: "yellow", bg: "#ffc20a" },
    { name: "navy",   bg: "#081870" },
    { name: "green",  bg: "#004816" },
    { name: "teal",   bg: "#4aaab6" },
  ];
  function themeIndex() {
    var cur = root.getAttribute("data-theme") || "yellow";
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].name === cur) return i;
    return 0;
  }
  function applyTheme(i) {
    var t = THEMES[i];
    if (t.name === "yellow") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", t.name);
    var next = THEMES[(i + 1) % THEMES.length];
    var btn = document.querySelector(".theme-toggle");
    if (btn) btn.style.setProperty("--next", next.bg);
  }
  applyTheme(themeIndex());
  document.addEventListener("click", function (e) {
    if (!(e.target.closest && e.target.closest(".theme-toggle"))) return;
    var i = (themeIndex() + 1) % THEMES.length;
    applyTheme(i);
    try { localStorage.setItem("theme", THEMES[i].name); } catch (err) {}
  });

  // ---------- about page: random first photo from about-carousel/; each click shows the next by file name ----------
  var photo = document.querySelector(".about-photo");
  if (photo && window.fetch) {
    fetch("about-carousel.json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (names) {
        if (!names || !names.length) return;
        // alphabetical, ignoring upper/lower case; numbers in natural order (2 before 10)
        var stem = function (n) { return n.replace(/\.[^.]+$/, ""); };   // compare without extension, like Finder
        names.sort(function (a, b) { return stem(a).localeCompare(stem(b), undefined, { sensitivity: "base", numeric: true }); });
        var img = photo.querySelector("img");
        var caption = photo.querySelector("figcaption");
        var current = 0;
        var show = function (i) {
          current = (i + names.length) % names.length;
          img.src = "about-carousel/" + encodeURIComponent(names[current]);
          img.alt = names[current].replace(/\.[^.]+$/, "");
          if (caption) caption.textContent = img.alt;      // file name without extension
        };
        img.onload = function () { photo.hidden = false; };
        show(Math.floor(Math.random() * names.length));   // start at a random photo, then go on in name order
        if (names.length > 1) {
          photo.classList.add("clickable");
          photo.setAttribute("role", "button");
          photo.setAttribute("tabindex", "0");
          photo.setAttribute("aria-label", "Show the next photo");
          photo.addEventListener("click", function () { show(current + 1); });
          photo.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(current + 1); }
          });
        }
      })
      .catch(function () { /* no list (e.g. local preview): show nothing */ });
  }

  // each blog post gets one of four hand-drawn blobs, picked from its name
  // (looks random, but the same post always shows the same blob)
  function blobFor(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return (h % 4) + 1;
  }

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
        '<span lang="ko">' + (it.ko || it.en) + "</span>" +
        (it.post ? ' <a class="post-star" href="blog/' + it.post + '.html" aria-label="blog post"><span class="icon icon-blob-' + blobFor(it.post) + '"></span></a>' : "") +
        "</span></li>";
    }).join("");
  }

  var data = window.SITE_DATA || {};
  render("news-list", data.news);
  render("activities-list", data.activities);

  // ---------- show the latest few; each + shows a few more; × (when all are shown) goes back ----------
  var STEP = { "news-list": 3, "activities-list": 5 };
  Object.keys(STEP).forEach(function (id) {
    var ul = document.getElementById(id);
    var btn = document.querySelector('.more-toggle[data-list="' + id + '"]');
    if (!ul || !btn) return;
    var items = ul.children, step = STEP[id], shown = step;
    var update = function () {
      for (var i = 0; i < items.length; i++) items[i].classList.toggle("extra", i >= shown);
      var all = shown >= items.length;
      btn.setAttribute("aria-expanded", all ? "true" : "false");
      btn.setAttribute("aria-label", all ? "show fewer" : "show " + Math.min(step, items.length - shown) + " more");
    };
    if (items.length > step) btn.hidden = false;
    btn.addEventListener("click", function () {
      shown = shown >= items.length ? step : shown + step;
      update();
    });
    update();
  });

  // ---------- cv page: short / long switch ----------
  var panels = document.querySelectorAll("[data-cv-panel]");
  if (panels.length) {
    var showCv = function () {
      var which = location.hash === "#long" ? "long" : "short";
      panels.forEach(function (p) {
        var on = p.getAttribute("data-cv-panel") === which;
        p.hidden = !on;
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
