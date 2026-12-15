(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;

  // session timer, doesn't survive refresh tho
  var t0 = Date.now(), up = $("#up");
  function pad(n) { return String(n).padStart(2, "0"); }
  setInterval(function () {
    var s = Math.floor((Date.now() - t0) / 1000);
    up.textContent = "session " + pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
  }, 1000);

  // bullshi boot sequence
  var boot = $("#boot");
  if (boot) {
    var lines = ["> booting c0nqu15t4d0r.online ...", "> network: ipv6 [ ok ]", "> content: markdown index [ ok ]", "> server: rust [ ok ]", "> access granted"];
    var i = 0;
    (function next() {
      if (i >= lines.length) return;
      var d = document.createElement("div");
      d.textContent = lines[i++];
      boot.appendChild(d);
      setTimeout(next, reduce ? 0 : 380);
    })();
  }

  // reading progress
  var bar = $("#progress");
  function prog() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  addEventListener("scroll", prog, { passive: true });
  prog();

  // code copy buttons + table of contents
  var prose = $("#prose");
  if (prose) {
    $$("pre", prose).forEach(function (pre) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "copy"; b.textContent = "copy";
      b.addEventListener("click", function () {
        var code = pre.querySelector("code");
        navigator.clipboard.writeText((code || pre).innerText).then(function () {
          b.textContent = "copied";
          setTimeout(function () { b.textContent = "copy"; }, 1400);
        });
      });
      pre.appendChild(b);
    });

    var toc = $("#toc"), heads = $$("h2,h3", prose), used = {};
    heads.forEach(function (h) {
      var id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
      if (used[id]) id += "-" + (++used[id]); else used[id] = 1;
      h.id = id;
      var a = document.createElement("a");
      a.href = "#" + id; a.textContent = h.textContent;
      a.className = h.tagName === "H3" ? "l3" : "";
      toc.appendChild(a);
    });
    if (heads.length) {
      var links = $$("a", toc);
      var spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
        });
      }, { rootMargin: "-20% 0px -70% 0px" });
      heads.forEach(function (h) { spy.observe(h); });
    }
  }

  // filter: text box + tag chips
  var items = $("#items"), filter = $("#filter");
  if (items && filter) {
    var active = {};
    var rows = $$("[data-q]", items);
    var apply = function () {
      var q = filter.value.toLowerCase().trim(), tags = Object.keys(active);
      rows.forEach(function (r) {
        var rt = (r.dataset.tags || "").split(",");
        var okq = !q || r.dataset.q.indexOf(q) > -1;
        var okt = tags.every(function (t) { return rt.indexOf(t) > -1; });
        r.hidden = !(okq && okt);
      });
    };
    filter.addEventListener("input", apply);
    $$(".chip[data-tag]").forEach(function (c) {
      c.addEventListener("click", function () {
        var t = c.dataset.tag;
        if (active[t]) { delete active[t]; c.classList.remove("on"); } else { active[t] = 1; c.classList.add("on"); }
        apply();
      });
    });
  }

  // (ctrl+k or "/")
  var pal = $("#pal"), pin = $("#pin"), pres = $("#pres"), data = null, sel = 0, shown = [];
  var go = [
    { t: "Home", u: "/", k: "go" }, { t: "Writeups", u: "/writeups", k: "go" },
    { t: "Notes", u: "/notes", k: "go" }, { t: "Projects", u: "/projects", k: "go" },
    { t: "whoami", u: "/#whoami", k: "go" }, { t: "Experience", u: "/#work", k: "go" },
    { t: "Stack", u: "/#stack", k: "go" }, { t: "Contact / hire me", u: "/#contact", k: "go" }
  ];
  function render() {
    pres.textContent = "";
    shown.forEach(function (it, n) {
      var li = document.createElement("li");
      if (n === sel) li.className = "sel";
      var a = document.createElement("span"); a.textContent = it.t;
      var b = document.createElement("small"); b.textContent = it.k;
      li.appendChild(a); li.appendChild(b);
      li.addEventListener("mousedown", function (e) { e.preventDefault(); location.href = it.u; });
      pres.appendChild(li);
    });
  }
  function search() {
    var q = pin.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var pool = go.concat(data || []);
    shown = pool.filter(function (it) {
      var hay = (it.t + " " + (it.s || "") + " " + (it.g || []).join(" ") + " " + it.k).toLowerCase();
      return q.every(function (w) { return hay.indexOf(w) > -1; });
    }).slice(0, 8);
    sel = 0; render();
  }
  function open() {
    pal.hidden = false; pin.value = ""; pin.focus();
    if (!data) fetch("/search.json").then(function (r) { return r.json(); }).then(function (d) { data = d; search(); }).catch(function () { data = []; });
    search();
  }
  function close() { pal.hidden = true; }
  $("#kbtn").addEventListener("click", open);
  pal.addEventListener("mousedown", function (e) { if (e.target === pal) close(); });
  pin.addEventListener("input", search);
  pin.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { sel = Math.min(sel + 1, shown.length - 1); render(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); render(); e.preventDefault(); }
    else if (e.key === "Enter" && shown[sel]) location.href = shown[sel].u;
    else if (e.key === "Escape") close();
  });
  addEventListener("keydown", function (e) {
    var typing = /input|textarea/i.test((document.activeElement || {}).tagName || "");
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? open() : close(); }
    else if (e.key === "/" && !typing) { e.preventDefault(); open(); }
    else if (e.key === "Escape" && !pal.hidden) close();
  });

  // rotating taglines on the home page
  var tl = $("#tagline");
  if (tl && !reduce) {
    var tags = [tl.textContent, "I hunt attackers, then write the rule that catches them next time.",
      "I'm writing an EDR agent in Rust, from the sensor up.", "I flash ESP32 boards and talk LoRa.",
      "Я учу русский. 日本語も勉強中。"];
    var ti = 0, tj = tags[0].length, del = false;
    setTimeout(function step() {
      var s = tags[ti];
      if (del) { tj--; tl.textContent = s.slice(0, tj); if (tj <= 0) { del = false; ti = (ti + 1) % tags.length; } setTimeout(step, tj <= 0 ? 300 : 18); }
      else { tj++; tl.textContent = tags[ti].slice(0, tj); if (tj >= tags[ti].length) { del = true; setTimeout(step, 2800); } else setTimeout(step, 40); }
    }, 4000);
    // starts by deleting the first line after a pause
    del = true;
  }

  // tilt project cards
  if (!reduce) $$(".grid2 .hud").forEach(function (c) {
    c.addEventListener("mousemove", function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = "perspective(700px) rotateY(" + (x * 7) + "deg) rotateX(" + (-y * 7) + "deg) translateY(-2px)";
    });
    c.addEventListener("mouseleave", function () { c.style.transform = ""; });
  });

  // glyph rain, shown by css only in the matrix theme with fx on
  if (!reduce) {
    var cv = document.createElement("canvas"); cv.id = "rain"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var cx = cv.getContext("2d"), drops = [], glyphs = "01アイウエオカキクケコサシスセソ<>{}[]#$%&*ДЖЗИЛ";
    var size = function () { cv.width = innerWidth; cv.height = innerHeight; drops = []; for (var i = 0; i < Math.ceil(cv.width / 16); i++) drops.push(Math.random() * cv.height / 16); };
    size(); addEventListener("resize", size);
    setInterval(function () {
      if (getComputedStyle(cv).display === "none") return;
      var st = getComputedStyle(document.documentElement);
      cx.fillStyle = st.getPropertyValue("--bg").trim() || "#000"; cx.globalAlpha = .12; cx.fillRect(0, 0, cv.width, cv.height);
      cx.globalAlpha = 1; cx.fillStyle = st.getPropertyValue("--a").trim() || "#3dff7a"; cx.font = "14px monospace";
      for (var i = 0; i < drops.length; i++) {
        cx.fillText(glyphs[Math.random() * glyphs.length | 0], i * 16, drops[i] * 16);
        if (drops[i] * 16 > cv.height && Math.random() > .975) drops[i] = 0;
        drops[i] += .5;
      }
    }, 55);
  }

  // toast + konami code
  var toast = document.createElement("div"); toast.id = "toast"; document.body.appendChild(toast);
  var kon = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"], kp = 0;
  addEventListener("keydown", function (e) {
    if (e.key === kon[kp]) {
      if (++kp === kon.length) {
        kp = 0;
        var th = ["amber", "matrix", "cyber", "ice"], n = 0, sel = $("#thsel");
        var iv = setInterval(function () {
          var t = th[n++ % 4]; if (sel) { sel.value = t; sel.dispatchEvent(new Event("change")); }
          if (n > 11) { clearInterval(iv); if (sel) { sel.value = "cyber"; sel.dispatchEvent(new Event("change")); } toast.textContent = "konami unlocked: cyber mode"; toast.classList.add("show"); setTimeout(function () { toast.classList.remove("show"); }, 1800); }
        }, 120);
      }
    } else kp = e.key === kon[0] ? 1 : 0;
  });
})();
