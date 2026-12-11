/* Self-checking tasks for the Year 9 "It's all numbers" lessons.
   Each task is a <div class="w" data-kind="..."> with its data in a JSON <script> inside it. */
(function () {
  var R = {};
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var norm = function (s) { return String(s).toLowerCase().replace(/\s+/g, " ").trim(); };
  function rec(name, value) {
    R[name] = value;
    var list = document.getElementById("resList");
    if (list) list.innerHTML = Object.keys(R).map(function (k) { return "<li><b>" + esc(k) + "</b>: " + esc(R[k]) + "</li>"; }).join("");
  }
  window.recResult = rec;
  // Counts the tries for each question until it is right.
  function tracker(name, n, label) {
    var tries = Array(n).fill(0), solved = Array(n).fill(0);
    label = label || "Q";
    return {
      mark: function (i, ok) { if (solved[i]) return; tries[i]++; if (ok) solved[i] = tries[i]; },
      done: function () { return solved.filter(Boolean).length; },
      show: function () {
        var ord = function (k) { return k + (k === 1 ? "st" : k === 2 ? "nd" : k === 3 ? "rd" : "th"); };
        var parts = tries.map(function (t, i) {
          if (solved[i]) return label + (i + 1) + " ✓ " + ord(solved[i]) + " try";
          if (t) return label + (i + 1) + " ✗ " + t + (t === 1 ? " try" : " tries");
          return label + (i + 1) + " not tried";
        });
        rec(name, solved.filter(Boolean).length + " / " + n + " right  (" + parts.join(" · ") + ")");
      }
    };
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function msg(el, ok, text) { el.textContent = text; el.className = "msg " + (ok ? "ok" : "no"); }

  var K = {};

  K.quiz = function (w, d) {
    var tr = tracker(d.name, d.qs.length);
    var area = document.createElement("div"); w.appendChild(area);
    var again = document.createElement("button"); again.className = "gbtn"; again.textContent = "Try again"; w.appendChild(again);
    function start() {
      var right = 0, done = 0;
      area.innerHTML = d.qs.map(function (q, i) {
        var order = shuffle(q[1].map(function (_, j) { return j; }));
        return '<div class="q"><p>' + (i + 1) + ". " + esc(q[0]) + '</p><div class="opts">' +
          order.map(function (j) { return '<button class="opt" data-j="' + j + '">' + esc(q[1][j]) + "</button>"; }).join("") +
          '</div><div class="fb" role="status"></div></div>';
      }).join("") + '<p class="score" aria-live="polite"></p>';
      area.querySelectorAll(".q").forEach(function (qd, i) {
        qd.addEventListener("click", function (ev) {
          var b = ev.target.closest(".opt"); if (!b || qd.dataset.done) return;
          qd.dataset.done = 1; done++;
          qd.querySelectorAll(".opt").forEach(function (x) { x.disabled = true; }); b.classList.add("picked");
          var ok = +b.dataset.j === d.qs[i][2]; if (ok) right++;
          tr.mark(i, ok); tr.show();
          var fb = qd.querySelector(".fb");
          fb.textContent = (ok ? "✓ Correct! " : "✗ Not quite. The answer is: " + d.qs[i][1][d.qs[i][2]] + ". ") + d.qs[i][3];
          fb.className = "fb " + (ok ? "ok" : "no");
          if (done === d.qs.length) {
            area.querySelector(".score").textContent = "You got " + right + " out of " + d.qs.length + "." + (right === d.qs.length ? " Brilliant!" : " Read the feedback, then try again.");
          }
        });
      });
    }
    again.addEventListener("click", start); start();
  };

  K.typed = function (w, d) {
    var tr = tracker(d.name, d.items.length);
    var rows = d.items.map(function (it, i) {
      return '<div class="trow"><span class="tq">' + esc(it[0]) + '</span><input type="text" aria-label="Answer ' + (i + 1) + '" autocomplete="off"><span class="tm" aria-live="polite"></span></div>';
    }).join("");
    w.insertAdjacentHTML("beforeend", rows + '<div class="row"><button class="gbtn main">Check</button></div><p class="msg" aria-live="polite"></p>');
    w.querySelector(".gbtn").onclick = function () {
      var right = 0;
      w.querySelectorAll(".trow").forEach(function (r, i) {
        var v = norm(r.querySelector("input").value), ok = d.items[i][1].some(function (a) { return norm(a) === v; });
        if (ok) right++;
        if (v) tr.mark(i, ok);
        var m = r.querySelector(".tm"); m.textContent = v ? (ok ? "✓" : "✗") : ""; m.className = "tm " + (ok ? "ok" : "no");
      });
      msg(w.querySelector(".msg"), right === d.items.length, right + " out of " + d.items.length + " correct." + (right === d.items.length ? " Brilliant!" : " Fix the ✗ ones and check again."));
      tr.show();
    };
  };

  K.match = function (w, d) {
    var tr = tracker(d.name, d.items.length);
    var opts = d.options.map(function (o, j) { return '<option value="' + j + '">' + esc(o) + "</option>"; }).join("");
    w.insertAdjacentHTML("beforeend", shuffle(d.items.map(function (it, i) { return i; })).map(function (i) {
      return '<div class="trow" data-i="' + i + '"><span class="tq">' + esc(d.items[i][0]) + '</span><select aria-label="' + esc(d.items[i][0]) + '"><option value="">Choose…</option>' + opts + '</select><span class="tm"></span></div>';
    }).join("") + '<div class="row"><button class="gbtn main">Check</button></div><p class="msg" aria-live="polite"></p>');
    w.querySelector(".gbtn").onclick = function () {
      var right = 0;
      w.querySelectorAll(".trow").forEach(function (r) {
        var i = +r.dataset.i, v = r.querySelector("select").value, ok = v !== "" && +v === d.items[i][1];
        if (ok) right++;
        if (v !== "") tr.mark(i, ok);
        var m = r.querySelector(".tm"); m.textContent = v === "" ? "" : ok ? "✓" : "✗"; m.className = "tm " + (ok ? "ok" : "no");
      });
      msg(w.querySelector(".msg"), right === d.items.length, right + " out of " + d.items.length + " correct." + (right === d.items.length ? " Brilliant!" : " Think again about the ✗ ones."));
      tr.show();
    };
  };

  K.order = function (w, d) {
    var tr = tracker(d.name, 1, "Order ");
    var n = d.items.length, pos = Array.from({ length: n }, function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + "</option>"; }).join("");
    w.insertAdjacentHTML("beforeend", shuffle(d.items.map(function (_, i) { return i; })).map(function (i) {
      return '<div class="trow" data-i="' + i + '"><select aria-label="Position for ' + esc(d.items[i]) + '"><option value="">#</option>' + pos + '</select><span class="tq">' + esc(d.items[i]) + '</span><span class="tm"></span></div>';
    }).join("") + '<p style="margin:6px 0 0;color:#4a5560">1 = smallest, ' + n + ' = biggest.</p><div class="row"><button class="gbtn main">Check</button></div><p class="msg" aria-live="polite"></p>');
    w.querySelector(".gbtn").onclick = function () {
      var right = 0;
      w.querySelectorAll(".trow").forEach(function (r) {
        var i = +r.dataset.i, v = +r.querySelector("select").value, ok = v === i + 1;
        if (ok) right++;
        var m = r.querySelector(".tm"); m.textContent = v ? (ok ? "✓" : "✗") : ""; m.className = "tm " + (ok ? "ok" : "no");
      });
      msg(w.querySelector(".msg"), right === n, right + " out of " + n + " in the right place.");
      tr.mark(0, right === n); tr.show();
    };
  };

  K.gcse = function (w, d) {
    w.insertAdjacentHTML("beforeend", d.qs.map(function (q, i) {
      return '<div class="gq"><p><b>' + (i + 1) + ".</b> " + esc(q[0]) + ' <span class="marks">[' + q[1] + " mark" + (q[1] > 1 ? "s" : "") + ']</span></p>' +
        '<textarea rows="3" aria-label="Your answer to question ' + (i + 1) + '"></textarea></div>';
    }).join("") + '<p style="margin:4px 0 0;color:#4a5560">Write your answers, then screenshot them for your portfolio. Your teacher will mark them.</p>');
    function count() {
      var n = 0; w.querySelectorAll("textarea").forEach(function (t) { if (t.value.trim()) n++; });
      rec(d.name, "answered " + n + " / " + d.qs.length);
    }
    w.querySelectorAll("textarea").forEach(function (t) { t.addEventListener("change", count); });
  };

  K.bingrid = function (w, d) {
    var rows = d.rows, cells = [], tr = tracker(d.name, 1, "Picture ");
    w.insertAdjacentHTML("beforeend", '<div class="row" style="align-items:flex-start;gap:20px"><ol class="bin">' + rows.map(function (r) { return "<li>" + r + "</li>"; }).join("") +
      '</ol><div class="grid8" role="group" aria-label="8 by 8 drawing grid"></div></div><div class="row"><button class="gbtn main">Check</button><button class="gbtn">Clear</button></div><p class="msg" aria-live="polite"></p>');
    var g = w.querySelector(".grid8");
    for (var i = 0; i < 64; i++) { var b = document.createElement("button"); b.setAttribute("aria-label", "Row " + (Math.floor(i / 8) + 1) + " column " + (i % 8 + 1)); b.onclick = function () { this.classList.toggle("on"); }; g.appendChild(b); cells.push(b); }
    var btns = w.querySelectorAll(".row .gbtn");
    btns[0].onclick = function () {
      var want = rows.join(""), wrong = 0;
      cells.forEach(function (c, i) { if (c.classList.contains("on") !== (want[i] === "1")) wrong++; });
      msg(w.querySelector(".msg"), !wrong, wrong ? wrong + " squares are not right yet." : "Perfect! You turned the numbers into a picture.");
      tr.mark(0, !wrong); tr.show();
    };
    btns[1].onclick = function () { cells.forEach(function (c) { c.classList.remove("on"); }); };
  };

  K.plenary = function (w, d) {
    var tr = tracker("Plenary", d.answers.length, "Gap ");
    var bank = shuffle(d.answers.concat(d.extra));
    var opts = bank.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + "</option>"; }).join("");
    var html = esc(d.sentence).replace(/\{(\d)\}/g, function (_, n) { return '<select aria-label="Gap ' + (+n + 1) + '" data-n="' + n + '"><option value="">…</option>' + opts + "</select>"; });
    w.insertAdjacentHTML("beforeend", '<p class="plen">' + html + '</p><div class="row"><button class="gbtn main">Check</button></div><p class="msg" aria-live="polite"></p>');
    w.querySelector(".gbtn").onclick = function () {
      var right = 0;
      w.querySelectorAll("select").forEach(function (s) { var ok = s.value === d.answers[+s.dataset.n]; if (ok) right++; s.className = ok ? "ok" : "no"; if (s.value) tr.mark(+s.dataset.n, ok); });
      msg(w.querySelector(".msg"), right === d.answers.length, right + " out of " + d.answers.length + " correct." + (right === d.answers.length ? " Screenshot your results for your portfolio." : " Try again."));
      tr.show();
    };
  };

  document.querySelectorAll(".w").forEach(function (w) {
    var d = JSON.parse(w.querySelector("script").textContent);
    if (K[w.dataset.kind]) K[w.dataset.kind](w, d);
  });

  var copy = document.getElementById("resCopy");
  if (copy) copy.onclick = function () {
    var t = document.title + "\n" + Object.keys(R).map(function (k) { return k + ": " + R[k]; }).join("\n");
    var note = document.getElementById("resNote");
    try { navigator.clipboard.writeText(t).then(function () { note.textContent = "Copied! Paste it into your portfolio."; }).catch(function () { note.textContent = "Select your results and copy them."; }); }
    catch (e) { note.textContent = "Select your results and copy them."; }
  };
})();
