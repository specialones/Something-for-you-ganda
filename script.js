(function () {
  "use strict";
  var MAX_DODGES = 4;   // after this many, "No" stays still and can be chosen
  var COLORS = ["#f48fb1", "#c9a7eb", "#ffb38a", "#e8557f", "#ffd166"];
  var HINTS = ["Oh! It slipped away.", "That button is a little shy.", "Are you sure? It ran again.", "Okay, it will stay still now. Your answer is yours."];
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Pure logic (easy to test) ---------- */
  // Blank or missing values fall back to something kind.
  function settings(c) {
    c = c || {};
    function pick(v, d) { return typeof v === "string" && v.trim() ? v.trim() : d; }
    return { herName: pick(c.herName, "my love"), myName: pick(c.myName, "me"),
             message: pick(c.message, "You make my days brighter, and I want to ask you something properly.") };
  }
  // Next spot as fractions 0..1, always a clear jump sideways from the last one.
  function nextSpot(prevX, rand) {
    return { x: (prevX + 0.35 + rand() * 0.3) % 1, y: rand() };
  }

  /* ---------- Effects (never allowed to break the page) ---------- */
  function spawn(cls, vars, text, life) {
    var el = document.createElement("span");
    el.className = cls;
    el.textContent = text || "";
    el.setAttribute("aria-hidden", "true");
    for (var k in vars) el.style.setProperty(k, vars[k]);
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, life);
  }
  function floater(symbol, delay) {
    var d = 5 + Math.random() * 4;
    spawn("bit", { "--x": Math.random() * 94 + "%", "--s": 14 + Math.random() * 22 + "px",
      "--c": COLORS[Math.floor(Math.random() * COLORS.length)], "--d": d + "s", "--w": delay + "s" },
      symbol, (d + delay) * 1000);
  }
  function celebrate() {
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (var i = 0; i < (calm ? 8 : 45); i++) floater("\u2665\uFE0E", Math.random() * 6);
    for (var j = 0; j < (calm ? 0 : 90); j++) {
      var a = Math.random() * Math.PI * 2, r = 80 + Math.random() * 260;
      spawn("confetti", { "--c": COLORS[j % COLORS.length], "--dx": Math.cos(a) * r + "px",
        "--dy": Math.sin(a) * r + 120 + "px", "--r": Math.random() * 720 + "deg" }, "", 2500);
    }
  }

  /* ---------- Screens and buttons ---------- */
  var dodges = 0, spotX = 0.5;

  function show(id) {
    ["intro", "ask", "joy", "gentle"].forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo(0, 0);
    $(id).querySelector("h1").focus({ preventScroll: true });
  }
  function dodge() {
    var spot = nextSpot(spotX, Math.random);
    spotX = spot.x;
    var no = $("no");
    // Stays inside the arena and below "Yes", so it can't leave the screen or cover it.
    no.style.left = "calc((100% - 150px) * " + spot.x + ")";
    no.style.top = 84 + spot.y * 80 + "px";
    $("hint").textContent = HINTS[dodges];
    dodges++;
  }

  var cfg = settings(window.CONFIG);

  // Send an email when she makes her final choice.
  // EmailJS sends from the browser; no private email password is stored here.
  var emailConfig = window.CONFIG || {};
  var emailReady = !!(
    window.emailjs &&
    emailConfig.emailjsPublicKey &&
    emailConfig.emailjsPublicKey !== "YOUR_EMAILJS_PUBLIC_KEY" &&
    emailConfig.emailjsServiceId &&
    emailConfig.emailjsServiceId !== "YOUR_EMAILJS_SERVICE_ID" &&
    emailConfig.emailjsTemplateId &&
    emailConfig.emailjsTemplateId !== "YOUR_EMAILJS_TEMPLATE_ID" &&
    emailConfig.notificationEmail &&
    emailConfig.notificationEmail !== "YOUR_EMAIL_ADDRESS"
  );

  if (emailReady) {
    emailjs.init({ publicKey: emailConfig.emailjsPublicKey });
  }

  function notifyAnswer(answer) {
    if (!emailReady) {
      console.warn("Email notifications are not configured yet. Add your EmailJS IDs and notification email in index.html.");
      return;
    }

    var details = {
      to_email: emailConfig.notificationEmail,
      answer: answer,
      her_name: cfg.herName,
      date_time: new Date().toLocaleString(),
      page_url: window.location.href
    };

    emailjs.send(emailConfig.emailjsServiceId, emailConfig.emailjsTemplateId, details)
      .then(function () {
        console.log("Answer notification email sent.");
      })
      .catch(function (error) {
        console.error("Could not send answer notification email:", error);
      });
  }
  document.querySelectorAll("[data-her]").forEach(function (e) { e.textContent = cfg.herName; });
  document.querySelectorAll("[data-me]").forEach(function (e) { e.textContent = cfg.myName; });
  document.querySelector("[data-message]").textContent = cfg.message;

  $("open").addEventListener("click", function () { show("ask"); });
  $("yes").addEventListener("click", function () {
    notifyAnswer("YES");
    show("joy");
    try { celebrate(); } catch (e) { console.warn(e); }
  });
  $("no").addEventListener("pointerenter", function (e) {
    if (e.pointerType === "mouse" && dodges < MAX_DODGES) dodge();
  });
  $("no").addEventListener("click", function (e) {
    // e.detail is 0 for keyboard and screen reader presses: never dodge those.
    if (e.detail !== 0 && dodges < MAX_DODGES) dodge();
    else {
      notifyAnswer("NO");
      show("gentle");
    }
  });
  $("back").addEventListener("click", function () { show("ask"); });

  $("intro").hidden = false;
  try { for (var i = 0; i < 14; i++) floater(i % 2 ? "✦" : "\u2665\uFE0E", i * 0.8); } catch (e) { console.warn(e); }

  /* ---------- Self-checks: open with ?test ---------- */
  if (/[?&]test\b/.test(location.search)) {
    var ok = settings().herName === "my love" && settings({ herName: "  Ana " }).herName === "Ana";
    for (var n = 0; n < 1000; n++) {
      var prev = Math.random(), s = nextSpot(prev, Math.random);
      ok = ok && s.x >= 0 && s.x < 1 && s.y >= 0 && s.y < 1 && Math.abs(s.x - prev) >= 0.34;
    }
    alert(ok ? "All checks passed" : "A check failed");
  }
})();
