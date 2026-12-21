(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && "IntersectionObserver" in window) {
    document.documentElement.classList.add("io-reveal");
  }
  document.getElementById("year").textContent = new Date().getFullYear();

  /* copy email: attach first so nothing else can break it */
  var copyBtn = document.getElementById("copyEmail"),
      copyLabel = document.getElementById("copyLabel"),
      copyNote = document.getElementById("copyNote"),
      copyTimer = null;
  if (copyBtn && copyNote) copyBtn.addEventListener("click", function(){
    var email = "gayatrimachale95@gmail.com";
    function done(){
      copyNote.textContent = "\u2713 Copied: " + email + " \u2014 paste it into Gmail or Outlook.";
      if (copyLabel) copyLabel.textContent = "Copied \u2713";
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function(){ if (copyLabel) copyLabel.textContent = "Copy email address"; }, 2600);
    }
    function selectEmail(){
      var el = document.getElementById("emailText");
      copyNote.textContent = "Copy this address: " + email;
      if (el && window.getSelection && document.createRange) {
        var range = document.createRange(); range.selectNodeContents(el);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      }
    }
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = email; ta.setAttribute("readonly",""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, email.length);
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      if (ok) done(); else selectEmail();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(done, fallback);
    } else { fallback(); }
  });


  /* duplicate ticker for seamless loop */
  var track = document.getElementById("tickerTrack");
  track.innerHTML += track.innerHTML;

  /* rotating role words (typing) */
  var words = ["SQL", "Power BI dashboards", "Python", "Excel", "Tableau", "clean data models"];
  var rot = document.getElementById("rotator");
  if (!reduced) {
    var wi = 0, ci = words[0].length, deleting = true;
    (function type(){
      var word = words[wi];
      if (deleting) {
        ci--;
        rot.textContent = word.slice(0, ci);
        if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; setTimeout(type, 320); return; }
        setTimeout(type, 42);
      } else {
        word = words[wi]; ci++;
        rot.textContent = word.slice(0, ci);
        if (ci === word.length) { deleting = true; setTimeout(type, 1900); return; }
        setTimeout(type, 78);
      }
    })();
  }

  /* hero chart animate on load */
  requestAnimationFrame(function(){
    setTimeout(function(){ document.getElementById("heroChart").classList.add("in"); }, 250);
  });

  /* safety net: content must never stay invisible in an embedded/published view */
  function ensureVisible(){
    document.querySelectorAll(".reveal").forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight * 0.9 &&
          parseFloat(window.getComputedStyle(el).opacity) < 0.1) {
        el.style.animation = "none"; el.style.opacity = "1"; el.style.transform = "none";
        el.classList.add("in");
      }
    });
  }
  setTimeout(ensureVisible, 1200);
  setInterval(ensureVisible, 1500);
  var visTimer = null;
  window.addEventListener("scroll", function(){
    clearTimeout(visTimer); visTimer = setTimeout(ensureVisible, 1400);
  }, { passive: true });

  /* scroll reveal + animated visuals */
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal, [data-animate]").forEach(function(el){ el.classList.add("in"); });
  }
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px 12% 0px" }) : null;
  if (io) document.querySelectorAll(".reveal:not(.in), [data-animate]").forEach(function(el){ io.observe(el); });

  /* animated counters */
  function animateCount(el){
    var target = parseFloat(el.dataset.target),
        decimals = parseInt(el.dataset.decimals || "0", 10),
        suffix = el.dataset.suffix || "",
        dur = 1700, start = null;
    function fmt(v){
      var s = v.toFixed(decimals);
      if (decimals === 0) s = Math.round(v).toLocaleString("en-IN");
      return s + suffix;
    }
    if (reduced) { el.textContent = fmt(target); return; }
    el.textContent = fmt(0);
    function step(ts){
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll(".count").forEach(function(el){ cio.observe(el); });
  }

  /* skills filter */
  var tabs = document.querySelectorAll(".tab");
  var cards = document.querySelectorAll(".skill-card");
  tabs.forEach(function(tab){
    tab.addEventListener("click", function(){
      tabs.forEach(function(t){ t.setAttribute("aria-pressed", t === tab ? "true" : "false"); });
      var f = tab.dataset.filter;
      cards.forEach(function(card){
        var show = f === "all" || card.dataset.cat.split(" ").indexOf(f) !== -1;
        card.classList.toggle("hide", !show);
        if (show && !reduced) {
          card.style.opacity = "0"; card.style.transform = "translateY(14px)";
          requestAnimationFrame(function(){ requestAnimationFrame(function(){
            card.style.opacity = ""; card.style.transform = "";
          }); });
        }
      });
    });
  });

  /* scroll: progress bar, timeline fill, back-to-top */
  var progress = document.getElementById("progress"),
      tlFill = document.getElementById("tlFill"),
      timeline = document.getElementById("timeline"),
      toTop = document.getElementById("toTop"),
      ticking = false;
  function onScroll(){
    var y = window.scrollY,
        max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    toTop.classList.toggle("show", y > 700);
    if (timeline) {
      var r = timeline.getBoundingClientRect(),
          vh = window.innerHeight,
          p = (vh * 0.72 - r.top) / r.height;
      p = Math.max(0, Math.min(1, p));
      tlFill.style.transform = "scaleY(" + (reduced ? 1 : p) + ")";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function(){
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  toTop.addEventListener("click", function(){
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* nav active section */
  var navLinks = document.querySelectorAll(".nav-links a");
  var sections = ["about","skills","projects","journey","contact"].map(function(id){ return document.getElementById(id); });
  var nio = ("IntersectionObserver" in window) ? new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting) {
        navLinks.forEach(function(a){
          a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id);
        });
      }
    });
  }, { rootMargin: "-38% 0px -55% 0px" }) : null;
  if (nio) sections.forEach(function(s){ if (s) nio.observe(s); });

  /* subtle 3D tilt on hero dashboard (desktop pointer only) */
  var dash = document.getElementById("dashCard");
  if (!reduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var wrapEl = dash.parentElement;
    wrapEl.addEventListener("mousemove", function(ev){
      var r = wrapEl.getBoundingClientRect(),
          x = (ev.clientX - r.left) / r.width - 0.5,
          y = (ev.clientY - r.top) / r.height - 0.5;
      dash.style.transform = "rotateY(" + (x * 7) + "deg) rotateX(" + (-y * 7) + "deg)";
    });
    wrapEl.addEventListener("mouseleave", function(){ dash.style.transform = ""; });
  }

})();
