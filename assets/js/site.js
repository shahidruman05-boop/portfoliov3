(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: theme just won't be remembered */ } }
  };

  /* ---------- light / dark mode: one button, remembers the choice ---------- */
  var toggle = $("#themeToggle");
  if (toggle) {
    var isDark = function () { return root.getAttribute("data-theme") === "dark"; };
    var paint = function () {
      var dark = isDark();
      /* The visible words are the button's name, so screen readers and sighted users get the same label. */
      $(".theme-label", toggle).textContent = dark ? "Switch to light mode" : "Switch to dark mode";
      $(".theme-short", toggle).textContent = dark ? "Light mode" : "Dark mode";
    };
    toggle.hidden = false;
    paint();
    toggle.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      store.set("theme", next);
      paint();
    });
  }

  /* ---------- projects: filter by topic, say how many match, offer a way back ---------- */
  var filters = $("#filters"), grid = $("#grid");
  if (filters && grid) {
    var cards = $$(".project-card", grid), count = $("#count"), empty = $("#empty"), total = cards.length;
    var apply = function (topic) {
      var shown = 0;
      cards.forEach(function (c) {
        var match = !topic || c.getAttribute("data-topics").split("|").indexOf(topic) > -1;
        c.hidden = !match;
        if (match) shown++;
      });
      $$(".filter", filters).forEach(function (b) {
        var on = b.getAttribute("data-topic") === topic;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      count.textContent = !topic ? "Showing all " + total + " projects."
        : "Showing " + shown + " of " + total + " projects about " + topic + ".";
      empty.hidden = shown > 0;
    };
    filters.hidden = false;
    filters.addEventListener("click", function (ev) {
      var b = ev.target.closest(".filter");
      if (b) apply(b.getAttribute("data-topic"));
    });
    var all = $("#showAll");
    if (all) all.addEventListener("click", function () { apply(""); $(".filter", filters).focus(); });
  }

  /* ---------- contact: links from config.js, and a form that checks before it sends ---------- */
  var cfg = window.SITE || {};
  var list = $("#contactLinks");
  if (list) {
    var add = function (label, href, text, external, icon) {
      var li = document.createElement("li"), s = document.createElement("strong"), a = document.createElement("a");
      s.textContent = label; a.href = href; a.textContent = text;
      var tile = document.createElement("span"); tile.className = "tech-icon"; tile.setAttribute("aria-hidden", "true");
      if (icon) { var im = document.createElement("img"); im.src = "assets/icons/" + icon + ".svg"; im.alt = ""; im.width = 28; im.height = 28; tile.appendChild(im); }
      else { tile.classList.add("generic"); tile.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'; }
      li.appendChild(tile);
      if (external) { a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", label + ": " + text + " (opens in a new tab)"); }
      li.appendChild(s); li.appendChild(a); list.appendChild(li);
    };
    var strip = function (u) { return u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""); };
    if (cfg.email) add("Email", "mailto:" + cfg.email, cfg.email, false);
    if (cfg.github) add("GitHub", cfg.github, strip(cfg.github), true, "github");
    if (cfg.linkedin) add("LinkedIn", cfg.linkedin, strip(cfg.linkedin), true, "linkedin");
  }

  /* Footer: small social links, shown only for the details filled in config.js */
  var social = $("#footerSocial");
  if (social) {
    var soc = function (label, href, icon) {
      var li = document.createElement("li"), a = document.createElement("a"), tile = document.createElement("span"), im = document.createElement("img");
      a.href = href; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", label + " (opens in a new tab)");
      tile.className = "tech-icon"; im.src = "assets/icons/" + icon + ".svg"; im.alt = ""; im.width = 24; im.height = 24;
      tile.appendChild(im); a.appendChild(tile); li.appendChild(a); social.appendChild(li);
    };
    if (cfg.github) soc("GitHub", cfg.github, "github");
    if (cfg.linkedin) soc("LinkedIn", cfg.linkedin, "linkedin");
  }

  var form = $("#contactForm");
  if (form) {
    var status = $("#formStatus"), sendBtn = $("#sendBtn"), clearBtn = $("#clearForm");
    var undoBar = $("#undoBar"), undoText = $("#undoText"), undoCount = $("#undoCount"), undoBtn = $("#undoBtn"), sendNow = $("#sendNow");
    var ids = ["name", "email", "message"], timer = null, undoAction = null, WAIT = 6;
    var fields = {
      name: function (v) { return v ? "" : "Enter your name so I know who to reply to."; },
      email: function (v) {
        if (!v) return "Enter your email address so I can reply.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "This doesn’t look like an email address. Check it has an @ and a domain, like name@example.com.";
      },
      message: function (v) { return v.length >= 10 ? "" : "Write at least a short sentence (10 characters or more) so I know what you need."; }
    };
    var say = function (text, kind) { status.className = "form-status" + (kind ? " is-" + kind : ""); status.textContent = text; };
    var check = function (id) {
      var input = $("#" + id), err = $("#" + id + "-err"), msg = fields[id](input.value.trim());
      err.textContent = msg ? "Error: " + msg : "";
      err.hidden = !msg;
      if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      return msg;
    };
    var clearErrors = function () { ids.forEach(function (id) { $("#" + id + "-err").hidden = true; $("#" + id).removeAttribute("aria-invalid"); }); };

    /* Recovery 1: a draft is kept for this browser tab, so a reload or a wrong click does not lose the message. */
    var draft = {
      save: function () { try { sessionStorage.setItem("contactDraft", JSON.stringify(ids.map(function (id) { return $("#" + id).value; }))); } catch (e) {} },
      load: function () { try { var d = JSON.parse(sessionStorage.getItem("contactDraft") || "null"); if (d) ids.forEach(function (id, i) { if (!$("#" + id).value) $("#" + id).value = d[i] || ""; }); } catch (e) {} },
      drop: function () { try { sessionStorage.removeItem("contactDraft"); } catch (e) {} }
    };
    draft.load();
    ids.forEach(function (id) {
      var input = $("#" + id);
      /* Errors appear when the form is sent and clear as soon as the field is fixed.
         Nothing changes on blur, so the buttons never move under the pointer. */
      input.addEventListener("input", function () {
        draft.save();
        if (input.hasAttribute("aria-invalid") && !fields[id](input.value.trim())) check(id);
      });
    });

    var lock = function (on) { ids.forEach(function (id) { $("#" + id).readOnly = on; }); sendBtn.disabled = on; clearBtn.disabled = on; };
    var hideUndo = function () { clearInterval(timer); timer = null; undoBar.hidden = true; undoAction = null; sendNow.hidden = true; };
    var showUndo = function (text, action, withSend) {
      undoText.textContent = text; undoAction = action; sendNow.hidden = !withSend; undoCount.textContent = ""; undoBar.hidden = false;
    };

    /* Recovery 2: after Send there is a short pause with an Undo button before anything leaves the page. */
    var deliver = function () {
      hideUndo(); lock(false);
      if (!cfg.email) { say("This form can’t send yet because no email address has been set up. Your message is still here.", "error"); return; }
      var name = $("#name").value.trim(), from = $("#email").value.trim(), body = $("#message").value.trim();
      window.location.href = "mailto:" + cfg.email +
        "?subject=" + encodeURIComponent("Portfolio message from " + name) +
        "&body=" + encodeURIComponent(body + "\n\nFrom: " + name + " (" + from + ")");
      say("Your email app should open with the message ready. Press Send there to finish. Your message is still in the form in case you need it again.", "ok");
    };
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (timer) return;
      var bad = ids.filter(function (id) { return check(id); });
      if (bad.length) {
        hideUndo();
        say("Fix " + bad.length + (bad.length === 1 ? " field" : " fields") + " above to continue.", "error");
        $("#" + bad[0]).focus();
        return;
      }
      var left = WAIT;
      lock(true);
      say("Sending in " + WAIT + " seconds. Press Undo if you want to change something.", "");
      showUndo("Sending your message…", function () {
        hideUndo(); lock(false);
        say("Sending cancelled. Nothing was sent, and your message is still here to edit.", "ok");
        $("#message").focus();
      }, true);
      undoCount.textContent = left + " s";
      undoBtn.focus();
      timer = setInterval(function () {
        left--;
        undoCount.textContent = left + " s";
        if (left <= 0) deliver();
      }, 1000);
    });
    sendNow.addEventListener("click", deliver);
    undoBtn.addEventListener("click", function () { if (undoAction) undoAction(); });

    /* Recovery 3: clearing the form can be undone. */
    clearBtn.addEventListener("click", function () {
      var old = ids.map(function (id) { return $("#" + id).value; });
      if (!old.join("").trim()) { say("The form is already empty.", ""); return; }
      ids.forEach(function (id) { $("#" + id).value = ""; });
      clearErrors(); draft.drop();
      say("Form cleared.", "");
      showUndo("Cleared by mistake?", function () {
        ids.forEach(function (id, i) { $("#" + id).value = old[i]; });
        draft.save(); hideUndo();
        say("Your message is back.", "ok");
        $("#message").focus();
      }, false);
      undoBtn.focus();
    });
  }
})();
