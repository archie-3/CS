/* Shows one section at a time, like Cyber Lab.
   Works on pages with <nav class="jump"> links to <section class="blk" id="..."> blocks.
   Without JavaScript, or when printing, every section still shows. */
(function () {
  var nav = document.querySelector("nav.jump");
  var secs = Array.prototype.slice.call(document.querySelectorAll("main section.blk[id]"));
  if (!nav || secs.length < 2) return;
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var col = getComputedStyle(links[0]).color;

  var css = document.createElement("style");
  css.textContent =
    'nav.jump a[aria-current="page"]{background:' + col + ' !important;color:#fff !important}' +
    ".secnav{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:22px 0 0}" +
    ".secnav a{border:2px solid currentColor;border-radius:12px;padding:9px 16px;font-weight:700;text-decoration:none;color:" + col + "}" +
    ".secnav a:hover{background:" + col + ";color:#fff}" +
    "@media print{section.blk[hidden]{display:block!important}.secnav{display:none}}";
  document.head.appendChild(css);

  function title(s) { var h = s.querySelector("h2"); return h ? h.textContent.trim() : s.id; }

  // Previous / next buttons at the bottom of each section
  secs.forEach(function (s, i) {
    var d = document.createElement("div");
    d.className = "secnav";
    d.innerHTML =
      (i > 0 ? '<a href="#' + secs[i - 1].id + '">← ' + title(secs[i - 1]) + "</a>" : "<span></span>") +
      (i < secs.length - 1 ? '<a href="#' + secs[i + 1].id + '">' + title(secs[i + 1]) + " →</a>" : "");
    s.appendChild(d);
  });

  function show(scroll) {
    var h = decodeURIComponent(location.hash.slice(1));
    var inner = h ? document.getElementById(h) : null;
    var target = secs.filter(function (s) { return s.id === h || (inner && s.contains(inner)); })[0] || secs[0];
    secs.forEach(function (s) { s.hidden = s !== target; });
    links.forEach(function (a) {
      if (a.getAttribute("href") === "#" + target.id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (!scroll) return;
    if (inner && inner !== target) inner.scrollIntoView();
    else nav.scrollIntoView();
  }
  window.addEventListener("hashchange", function () { show(true); });
  show(!!location.hash);
})();
