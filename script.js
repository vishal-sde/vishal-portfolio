(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

 
  var motdEl = document.getElementById("motd-log");
  var motdLines = [
    "$ ssh vishal@backend",
    "connecting... authenticated.",
    "role: Java Backend Developer · Spring Boot · REST APIs",
    "location: Thanjavur, Tamil Nadu — open to relocate"
  ];

  function renderMotdInstant() {
    motdEl.textContent = motdLines.join("\n");
  }

  function typeMotd() {
    var lineIndex = 0;
    var charIndex = 0;
    var output = "";

    function step() {
      if (lineIndex >= motdLines.length) return;
      var line = motdLines[lineIndex];

      if (charIndex <= line.length) {
        motdEl.textContent = output + line.slice(0, charIndex);
        charIndex++;
        setTimeout(step, 14);
      } else {
        output += line + "\n";
        lineIndex++;
        charIndex = 0;
        setTimeout(step, 220);
      }
    }
    step();
  }

  if (motdEl) {
    if (reduceMotion) {
      renderMotdInstant();
    } else {
      typeMotd();
    }
  }

  /* ---------------------------------------------------------
     Live clock in the top bar
     --------------------------------------------------------- */
  var clockEl = document.getElementById("clock");
  function tick() {
    if (!clockEl) return;
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    clockEl.textContent = pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }
  tick();
  setInterval(tick, 1000);

  /* ---------------------------------------------------------
     Top-bar nav: jump to a query block
     --------------------------------------------------------- */
  document.querySelectorAll("[data-jump]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      var target = document.getElementById(btn.dataset.jump);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  });

  /* ---------------------------------------------------------
     Highlight the nav item for whichever query block is
     currently in view, and remember which one is "current"
     for keyboard navigation below.
     --------------------------------------------------------- */
  var sections = Array.from(document.querySelectorAll(".qblock"));
  var navButtons = {};
  document.querySelectorAll("[data-jump]").forEach(function (btn) {
    navButtons[btn.dataset.jump] = btn;
  });

  var currentIndex = 0;

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var btn = navButtons[entry.target.id];
          if (entry.isIntersecting) {
            if (btn) {
              Object.values(navButtons).forEach(function (b) { b.removeAttribute("data-active"); });
              btn.setAttribute("data-active", "true");
            }
            var idx = sections.indexOf(entry.target);
            if (idx !== -1) currentIndex = idx;
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------------------------------------------------------
     Scroll-triggered reveal: each query block fades/slides in
     once, and its prompt gets a brief "just ran" flash —
     mirrors the query having just executed.
     --------------------------------------------------------- */
  if ("IntersectionObserver" in window && sections.length) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("revealed");
          var prompt = entry.target.querySelector(".query .prompt");
          if (prompt && !reduceMotion) {
            prompt.classList.add("flash");
            setTimeout(function () { prompt.classList.remove("flash"); }, 950);
          }
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    sections.forEach(function (s) { revealObserver.observe(s); });
  } else {
    sections.forEach(function (s) { s.classList.add("revealed"); });
  }

  // Safety net: guarantee nothing stays hidden if the observer
  // ever fails to fire for a section (slow devices, odd browsers).
  setTimeout(function () {
    sections.forEach(function (s) { s.classList.add("revealed"); });
  }, 2500);

  /* ---------------------------------------------------------
     Click-to-copy on contact values (like copying a cell in
     a database client)
     --------------------------------------------------------- */
  var announceEl = document.getElementById("copy-announce");
  document.querySelectorAll(".copy-value").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.dataset.copy;
      var originalText = btn.textContent;

      function markCopied() {
        btn.classList.add("copied");
        btn.textContent = "copied ✓";
        if (announceEl) announceEl.textContent = originalText + " copied to clipboard";
        setTimeout(function () {
          btn.classList.remove("copied");
          btn.textContent = originalText;
        }, 1300);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied).catch(function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); markCopied(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------------------------------------------------------
     Keyboard nav: j / ArrowDown and k / ArrowUp step between
     query blocks — a small nod to the vim-minded.
     --------------------------------------------------------- */
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !sections.length) return;
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    var key = e.key.toLowerCase();
    var goingDown = key === "j" || e.key === "ArrowDown";
    var goingUp = key === "k" || e.key === "ArrowUp";
    if (!goingDown && !goingUp) return;

    e.preventDefault();
    var targetIndex = goingDown
      ? Math.min(currentIndex + 1, sections.length - 1)
      : Math.max(currentIndex - 1, 0);

    sections[targetIndex].scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start"
    });
  });
})();