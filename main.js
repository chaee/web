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
        // render the PDF only when the long cv is first opened
        var box = on && p.querySelector("[data-pdf]");
        if (box && !box.dataset.started) renderPdf(box);
      });
      document.querySelectorAll("[data-cv]").forEach(function (a) {
        if (a.getAttribute("data-cv") === which) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };
    window.addEventListener("hashchange", showCv);
    // pdf.js loads with `defer`, so wait for it before the first render
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showCv);
    else showCv();
  }

  // Draws every page of the PDF as a canvas with PDF.js, so it shows the same
  // in every browser (built-in PDF viewers are often missing inside pages).
  function renderPdf(box) {
    var status = box.querySelector(".pdf-status");
    var lib = window.pdfjsLib;
    if (!lib) {
      if (document.readyState === "loading") return; // retried on DOMContentLoaded
      box.dataset.started = "1";
      if (status) status.innerHTML = '<span lang="en">Couldn’t load the viewer — use the link below.</span><span lang="ko">뷰어를 불러오지 못했습니다. 아래 링크를 이용해 주세요.</span>';
      return;
    }
    box.dataset.started = "1";
    lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    lib.getDocument(box.getAttribute("data-pdf")).promise.then(function (pdf) {
      var width = box.clientWidth || 800;
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      var chain = Promise.resolve();
      for (var n = 1; n <= pdf.numPages; n++) {
        (function (n) {
          chain = chain.then(function () { return pdf.getPage(n); }).then(function (page) {
            var base = page.getViewport({ scale: 1 });
            var vp = page.getViewport({ scale: (width / base.width) * dpr });
            var canvas = document.createElement("canvas");
            canvas.width = Math.floor(vp.width);
            canvas.height = Math.floor(vp.height);
            canvas.setAttribute("aria-label", "page " + n);
            box.appendChild(canvas);
            if (n === 1 && status) status.remove();
            return page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
          });
        })(n);
      }
      return chain;
    }).catch(function () {
      if (status) status.innerHTML = '<span lang="en">Couldn’t load the PDF — use the link below.</span><span lang="ko">PDF를 불러오지 못했습니다. 아래 링크를 이용해 주세요.</span>';
    });
  }
})();
