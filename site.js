/* ==================================================================
   A NEW THING LONDON · PORTAL — SITE SCRIPT
   Builds the header, footer, search and every page from content.js.
   Used by both the multi-page portal and the one-page site.
   To change words or links, edit content.js. Colours are in
   styles.css. You shouldn't need to touch this file.
   ================================================================== */
(function () {
  "use strict";

  var P = window.PORTAL;
  var body = document.body;
  var PAGE = body.getAttribute("data-page") || "home";
  var ONE = PAGE === "one-page";               // one-page site?
  var ROOT = body.getAttribute("data-root") || ""; // "../" on the one-page site
  var MAIN = document.getElementById("main");
  var ORDER = ["directory", "prayer", "guides", "serve", "book", "safeguarding"];

  if (!P || !P.pages) {
    MAIN.innerHTML =
      '<div class="wrap" style="padding:80px 0"><h1 class="display sm">Content didn’t load.</h1>' +
      "<p class=\"lead\">The portal couldn’t read <b>content.js</b>. Check it’s uploaded in the main folder, " +
      "and that the last edit didn’t remove a comma, bracket or quote mark.</p></div>";
    return;
  }

  var S = P.site, H = P.home, PG = P.pages;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Helpers ---------------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function slug(s) {
    return String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function asset(u) { return !u || /^(https?:|data:|\/)/i.test(u) ? u : ROOT + u; }
  function isExternal(u) { return /^(https?:)?\/\//i.test(u); }

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function dateParts(iso) {
    var m = String(iso || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) return { d: "", m: "", full: iso || "" };
    var mi = +m[2] - 1;
    return { d: pad(+m[3]), m: MONTHS[mi] || "", full: +m[3] + " " + (MONTHS_FULL[mi] || "") + " " + m[1] };
  }

  // Turns a link from content.js into an href (plus extra attributes).
  // On the one-page site, "serve.html" becomes "#serve" and "guides.html#expenses" becomes "#expenses".
  function link(url) {
    url = String(url || "").trim();
    if (!url) return { href: "#", attrs: " data-missing" };
    if (/^(mailto:|tel:)/i.test(url)) return { href: url, attrs: "" };
    if (isExternal(url)) return { href: url, attrs: ' target="_blank" rel="noopener noreferrer"' };
    if (ONE) {
      var m = url.match(/^([\w-]+)\.html(?:#(.+))?$/);
      if (m) return { href: m[1] === "index" ? "#main" : "#" + (m[2] || m[1]), attrs: "" };
      if (url.charAt(0) === "#") return { href: url, attrs: "" };
      return { href: ROOT + url, attrs: "" };
    }
    return { href: url, attrs: "" };
  }
  function a(url, inner, cls, extra) {
    var l = link(url);
    return '<a href="' + esc(l.href) + '"' + (cls ? ' class="' + cls + '"' : "") + l.attrs + (extra || "") + ">" + inner + "</a>";
  }
  function arrow(url) { return isExternal(url || "") ? "↗" : "→"; }
  function pageUrl(key) { return ONE ? "#" + key : key + ".html"; }
  function sq(color) { return color ? '<i class="sq ' + esc(color) + '" aria-hidden="true"></i>' : ""; }

  var ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>'
  };

  /* ---------------- Shared blocks ---------------- */
  function headHTML(eyebrow, title, intro) {
    return '<div class="head rv">' +
      (eyebrow ? '<p class="eyebrow">' + esc(eyebrow) + "</p>" : "") +
      (title ? '<h2 class="big">' + esc(title) + "</h2>" : "") +
      (intro ? '<p class="lead">' + esc(intro) + "</p>" : "") + "</div>";
  }

  function searchBoxHTML(id) {
    return '<div class="searchbox" role="search">' +
      '<div class="field">' + ICON.search +
      '<input id="' + id + '" type="search" placeholder="' + esc(H.searchPlaceholder) + '" aria-label="Search the portal" ' +
      'autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="' + id + '-results" aria-autocomplete="list"></div>' +
      '<ul class="results" id="' + id + '-results" role="listbox" hidden></ul></div>';
  }

  function noticesHTML() {
    if (!P.notices || !P.notices.length) return "";
    return '<div class="notices"><div class="wrap">' + P.notices.map(function (n) {
      return a(n.url, '<span class="eyebrow lab">' + esc(n.label) + '</span><span class="body"><b>' + esc(n.title) + "</b>" +
        esc(n.text) + '</span><span class="arrow" aria-hidden="true">' + arrow(n.url) + "</span>", "notice");
    }).join("") + "</div></div>";
  }

  function rowHTML(url, num, title, desc, attrs) {
    return "<li" + (attrs || "") + ">" + a(url,
      (num != null ? '<span class="n">' + num + "</span>" : "") +
      '<span class="t">' + esc(title) + (desc ? '<span class="d">' + esc(desc) + "</span>" : "") + "</span>" +
      '<span class="arrow" aria-hidden="true">' + arrow(url) + "</span>", "row") + "</li>";
  }

  function personCell(p) {
    var av = p.photo
      ? '<img class="av" src="' + esc(asset(p.photo)) + '" alt="" loading="lazy">'
      : '<span class="av" aria-hidden="true">' + esc((p.name || "?").charAt(0)) + "</span>";
    return '<article class="cell person" id="person-' + slug(p.name) + '" data-cat="' + esc(p.team) + '">' +
      '<div class="p-top">' + av + "<div><h3>" + esc(p.name) + '</h3><p class="eyebrow role">' + esc(p.role) + "</p></div></div>" +
      (p.about ? "<p>" + esc(p.about) + "</p>" : "") +
      '<div class="acts">' + a(p.email ? "mailto:" + p.email : "", "Email", "link") +
      (p.book ? a("book.html", "Book a 1:1", "link") : "") +
      '<span class="tag">' + esc(p.team) + "</span></div></article>";
  }

  function askRows(items) {
    return '<ul class="rows sm rv">' + items.map(function (x, i) {
      return rowHTML(x.url, pad(i + 1), x.question, x.who);
    }).join("") + "</ul>";
  }

  function noteRows(notes, fallback) {
    return '<ul class="rows sm rv">' + notes.map(function (n) {
      var d = dateParts(n.date);
      return "<li>" + a(n.url || fallback,
        '<span class="date"><b>' + d.d + "</b>" + esc(d.m) + '</span><span class="t">' + esc(n.title) +
        '<span class="d">' + esc(n.summary) + '</span></span><span class="arrow" aria-hidden="true">' + arrow(n.url || fallback) + "</span>", "row") + "</li>";
    }).join("") + "</ul>";
  }

  function guideAcc(g) {
    return '<details class="acc" id="' + esc(g.id) + '" data-cat="' + esc(g.category) + '">' +
      '<summary><span class="cat">' + esc(g.category) + (g.time ? " · " + esc(g.time) + " read" : "") + "</span>" +
      '<span class="q">' + esc(g.title) + '</span><span class="s">' + esc(g.summary) + "</span></summary>" +
      '<div class="body"><ol class="steps">' + (g.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
      (g.owner ? '<p class="owner">Looked after by ' + esc(g.owner) + "</p>" : "") +
      a(g.url, "Open the full guide " + arrow(g.url), "btn sm") + "</div></details>";
  }

  function faqAccs(faqs) {
    return '<div class="accs rv">' + faqs.map(function (f) {
      return '<details class="acc"><summary><span class="q">' + esc(f.q) + '</span></summary><div class="body"><p>' + esc(f.a) + "</p></div></details>";
    }).join("") + "</div>";
  }

  function teamCell(t, i, formUrl) {
    return '<article class="cell" id="team-' + esc(t.id) + '">' +
      '<div class="cell-top"><span class="num">' + sq(t.color) + pad(i + 1) + "</span>" +
      (t.dbs ? a("safeguarding.html#dbs", "DBS check", "tag hot") : "") + "</div>" +
      "<h3>" + esc(t.name) + "</h3><p>" + esc(t.text) + "</p>" +
      '<dl class="kv"><div><dt>When</dt><dd>' + esc(t.when) + "</dd></div><div><dt>Commitment</dt><dd>" + esc(t.commitment) +
      "</dd></div><div><dt>Lead</dt><dd>" + esc(t.lead) + "</dd></div></dl>" +
      '<div class="acts">' + a(t.url || formUrl, "Sign up " + arrow(t.url || formUrl), "link") +
      (t.link ? a(t.link.url, esc(t.link.label) + " " + arrow(t.link.url), "link") : "") + "</div></article>";
  }

  function optionCell(o) {
    return '<article class="cell" id="' + esc(o.id) + '">' +
      '<div class="cell-top"><span class="num">' + sq(o.color) + esc(o.length) + "</span></div>" +
      "<h3>" + esc(o.title) + "</h3><p>" + esc(o.text) + "</p>" +
      '<dl class="kv"><div><dt>With</dt><dd>' + esc(o.with) + "</dd></div><div><dt>Where</dt><dd>" + esc(o.where) + "</dd></div></dl>" +
      '<div class="acts">' + a(o.url, "Book a time " + arrow(o.url), "btn sm") + "</div></article>";
  }

  function stepCells(steps) {
    return '<div class="cells c3 tight rv">' + steps.map(function (s, i) {
      return '<div class="cell"><span class="num">' + pad(i + 1) + "</span><h3>" + esc(s.title) + "</h3><p>" + esc(s.text) + "</p></div>";
    }).join("") + "</div>";
  }

  function alertHTML() {
    var e = PG.safeguarding.emergency;
    return '<div class="alert" role="note"><b>' + esc(e.text) + "</b>" +
      a("tel:" + String(e.phone).replace(/\s+/g, ""), esc(e.button), "btn") + "</div>";
  }

  function leadCells(leads) {
    return '<div class="cells c2 tight rv">' + leads.map(function (l) {
      return '<article class="cell person"><div class="p-top"><span class="av" aria-hidden="true">' + esc(l.name.charAt(0)) +
        "</span><div><h3>" + esc(l.name) + '</h3><p class="eyebrow role">' + esc(l.role) + "</p></div></div>" +
        '<div class="acts">' + a(l.email ? "mailto:" + l.email : "", "Email", "link") +
        a(l.phone ? "tel:" + String(l.phone).replace(/\s+/g, "") : "", l.phone ? "Call " + esc(l.phone) : "Call", "link") + "</div></article>";
    }).join("") + "</div>";
  }

  function actionCells(actions) {
    return '<div class="cells c3 rv">' + actions.map(function (x) {
      return a(x.url, '<span class="num">' + sq(x.color) + "Safeguarding</span><h3>" + esc(x.label) + "</h3><p>" + esc(x.text) +
        '</p><span class="go">Open ' + arrow(x.url) + "</span>", "cell", ' id="' + esc(x.id) + '"');
    }).join("") + "</div>";
  }

  function rCells(steps) {
    return '<div class="cells c4 tight rv">' + steps.map(function (s, i) {
      return '<div class="cell"><span class="num">' + pad(i + 1) + '</span><p class="rword">' + esc(s.word) + "</p><p>" + esc(s.text) + "</p></div>";
    }).join("") + "</div>";
  }

  function helplineRows(lines) {
    return '<ul class="rows sm rv">' + lines.map(function (h) {
      var tel = "tel:" + String(h.phone).replace(/\s+/g, "");
      return "<li>" + a(tel, '<span class="t">' + esc(h.name) + '<span class="d">' + esc(h.text) + "</span></span>" +
        '<span class="ph">' + esc(h.phone) + "</span>", "row", ' style="grid-template-columns:1fr auto"') + "</li>";
    }).join("") + "</ul>";
  }

  function chipsHTML(target, values, label) {
    return '<div class="chips rv" role="group" aria-label="' + esc(label) + '" data-filter="' + target + '">' +
      '<button type="button" class="chip" aria-pressed="true" data-f="">All</button>' +
      values.map(function (v) { return '<button type="button" class="chip" aria-pressed="false" data-f="' + esc(v) + '">' + esc(v) + "</button>"; }).join("") +
      "</div>";
  }
  function unique(arr) { return arr.filter(function (v, i) { return v && arr.indexOf(v) === i; }); }

  function newsletterHTML() {
    var n = P.newsletter;
    if (!n) return "";
    return '<section class="sec energy center" id="newsletter"><div class="wrap rv">' +
      '<p class="eyebrow">' + esc(n.eyebrow) + '</p><h2 class="big">' + esc(n.title) + '</h2><p class="lead">' + esc(n.text) + "</p>" +
      a(n.url, esc(n.button) + " " + arrow(n.url), "btn") + "</div></section>";
  }

  /* ---------------- Header & footer ---------------- */
  function headerHTML() {
    var navLinks = ORDER.filter(function (k) { return k !== "book"; }).map(function (k) {
      return '<a href="' + pageUrl(k) + '"' + (!ONE && k === PAGE ? ' aria-current="page"' : "") + ' data-key="' + k + '">' + esc(PG[k].nav) + "</a>";
    }).join("");
    var menuLinks = ORDER.map(function (k, i) {
      return '<a class="m-link" href="' + pageUrl(k) + '"' + (!ONE && k === PAGE ? ' aria-current="page"' : "") + "><span>" + pad(i + 1) + "</span>" + esc(PG[k].nav) + "</a>";
    }).join("");
    return (S.sampleContent ? '<div class="sample">' + esc(S.sampleText) + "</div>" : "") +
      '<header class="nav" id="site-header"><div class="wrap nav-in">' +
      '<a class="brand" href="' + (ONE ? "#main" : "index.html") + '" aria-label="' + esc(S.name + " " + S.portalName) + ': home">' +
      '<img src="' + esc(asset(S.logo)) + '" alt="" width="42" height="42">' +
      '<span class="brand-t"><b>' + esc(S.name) + "</b><small>" + esc(S.portalName) + "</small></span></a>" +
      '<nav class="links" aria-label="Main">' + navLinks + "</nav>" +
      '<button type="button" class="icon-btn" data-open-search aria-label="Search">' + ICON.search + '<span class="lbl">Search</span><kbd>/</kbd></button>' +
      '<a class="btn energy cta" href="' + pageUrl("book") + '">' + esc(PG.book.nav) + " →</a>" +
      '<button type="button" class="icon-btn menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Menu">' + ICON.menu + "</button>" +
      "</div></header>" +
      '<div class="menu" id="menu" hidden><div class="wrap"><nav aria-label="Menu">' +
      (ONE ? "" : '<a class="m-link" href="index.html"' + (PAGE === "home" ? ' aria-current="page"' : "") + "><span>00</span>Home</a>") +
      menuLinks + '</nav><div class="btns">' + a(pageUrl("book"), esc(PG.book.nav) + " →", "btn light") + "</div></div></div>";
  }

  function footerHTML() {
    var pages = ORDER.map(function (k) { return '<li><a href="' + pageUrl(k) + '">' + esc(PG[k].nav) + "</a></li>"; }).join("");
    var quick = (P.quickActions || []).map(function (q) { return "<li>" + a(q.url, esc(q.label)) + "</li>"; }).join("");
    var socials = (P.socials || []).map(function (s) { return "<li>" + a(s.url, esc(s.name) + " ↗") + "</li>"; }).join("");
    return '<footer class="foot" id="site-footer"><div class="wrap">' +
      '<p class="foot-word" aria-hidden="true">' + esc(S.name) + ".</p>" +
      '<div class="foot-grid">' +
      "<div><p>" + esc(S.about) + "</p>" + (S.sunday ? "<p>" + a(S.sunday.url, esc(S.sunday.text) + " ↗", "sunday") + "</p>" : "") + "</div>" +
      "<div><h4>The portal</h4><ul>" + (ONE ? "" : '<li><a href="index.html">Home</a></li>') + pages + "</ul></div>" +
      "<div><h4>Quick links</h4><ul>" + quick + "</ul></div>" +
      "<div><h4>Follow</h4><ul>" + socials + "</ul></div></div>" +
      '<div class="foot-bottom"><span>' + esc(S.privateNote) + '</span><a href="#main">Back to top ↑</a></div>' +
      "</div></footer>";
  }

  function overlayHTML() {
    return '<div class="overlay" id="search-overlay" role="dialog" aria-modal="true" aria-label="Search the portal" hidden>' +
      '<div class="overlay-card"><div class="overlay-top">' + ICON.search +
      '<input id="ov-input" type="search" placeholder="' + esc(H.searchPlaceholder) + '" aria-label="Search the portal" autocomplete="off" spellcheck="false" ' +
      'role="combobox" aria-expanded="false" aria-controls="ov-input-results" aria-autocomplete="list">' +
      '<button type="button" class="x" data-close-search aria-label="Close search">' + ICON.close + "</button></div>" +
      '<ul class="results" id="ov-input-results" role="listbox" hidden></ul>' +
      '<p class="hint">People, guides, teams and links · <kbd>↑</kbd><kbd>↓</kbd> move · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close</p>' +
      "</div></div>" +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>';
  }

  /* ---------------- Pages ---------------- */
  function pageHero(key, extra) {
    var p = PG[key], i = ORDER.indexOf(key);
    return '<section class="hero ' + esc(p.color || "teal") + '"><div class="wrap">' +
      '<p class="eyebrow crumb"><a href="index.html">' + esc(S.portalName) + "</a><span>" + pad(i + 1) + " / " + pad(ORDER.length) + "</span>" +
      (p.sticker ? '<span class="tag">' + esc(p.sticker) + "</span>" : "") + "</p>" +
      '<h1 class="display sm">' + esc(p.title) + '</h1><p class="lead">' + esc(p.intro) + "</p>" + (extra || "") +
      "</div></section>";
  }

  function morePages(current) {
    var list = ORDER.filter(function (k) { return k !== current; });
    return '<section class="sec paper"><div class="wrap">' + headHTML("Elsewhere in the portal") +
      '<ul class="rows rv">' + list.map(function (k) {
        return rowHTML(k + ".html", pad(ORDER.indexOf(k) + 1), PG[k].nav, PG[k].tile);
      }).join("") + "</ul></div></section>";
  }

  function renderHome() {
    MAIN.innerHTML =
      '<section class="hero home" id="top"><div class="wrap">' +
      '<p class="eyebrow">' + esc(H.eyebrow) + "</p>" +
      '<h1 class="display">' + esc(H.title) + "</h1>" +
      '<p class="lead">' + esc(H.intro) + "</p>" + searchBoxHTML("home-search") +
      '<p class="topics">Try: ' + (H.searchExamples || []).map(function (x) {
        return '<button type="button" data-try="' + esc(x) + '">' + esc(x) + "</button>";
      }).join(" · ") + "</p></div></section>" +
      noticesHTML() +
      '<section class="sec paper"><div class="wrap">' + headHTML(H.quickEyebrow, H.quickTitle) +
      '<ul class="rows rv">' + P.quickActions.map(function (q, i) { return rowHTML(q.url, pad(i + 1), q.label, q.desc); }).join("") + "</ul></div></section>" +
      '<section class="sec"><div class="wrap">' + headHTML(H.tilesEyebrow, H.tilesTitle, H.tilesIntro) +
      '<div class="cells c3 rv">' + ORDER.map(function (k, i) {
        var p = PG[k];
        return a(k + ".html", '<span class="num">' + sq(p.color) + pad(i + 1) + "</span><h3>" + esc(p.nav) + "</h3><p>" + esc(p.tile) +
          '</p><span class="go">Open →</span>', "cell");
      }).join("") + "</div></div></section>";
  }

  function renderDirectory() {
    var d = PG.directory;
    MAIN.innerHTML = pageHero("directory") +
      '<section class="sec"><div class="wrap">' +
      '<div class="note rv"><b>' + esc(d.privacy.title) + "</b><p>" + esc(d.privacy.text) + "</p></div>" +
      chipsHTML("people", unique(d.people.map(function (p) { return p.team; })), "Filter by team") +
      '<div class="cells c3 rv" id="people">' + d.people.map(personCell).join("") + "</div></div></section>" +
      '<section class="sec paper" id="ask"><div class="wrap">' + headHTML(d.ask.eyebrow, d.ask.title, d.ask.intro) +
      askRows(d.ask.items) + "</div></section>" + morePages("directory");
  }

  function renderPrayer() {
    var p = PG.prayer, m = p.meeting;
    MAIN.innerHTML = pageHero("prayer") +
      '<section class="sec dark" id="meeting"><div class="wrap split rv">' +
      '<div><p class="eyebrow">Rise &amp; Shine</p><h2 class="big">' + esc(m.title) + "</h2></div>" +
      '<div><dl class="meta">' + m.details.map(function (x) { return "<div><dt>" + esc(x.label) + "</dt><dd>" + esc(x.text) + "</dd></div>"; }).join("") + "</dl>" +
      a(m.url, esc(m.button) + " " + arrow(m.url), "btn light") + "</div></div></section>" +
      '<section class="sec"><div class="wrap"><div class="cells c2 rv">' +
      '<article class="cell" id="folder"><span class="num">' + sq("teal") + 'Notes</span><h3>' + esc(p.folder.title) + "</h3><p>" + esc(p.folder.text) + "</p>" +
      '<p class="small muted">' + esc(p.folder.lockNote) + '</p><div class="acts">' + a(p.folder.url, esc(p.folder.button) + " " + arrow(p.folder.url), "btn sm") + "</div></article>" +
      '<article class="cell" id="request"><span class="num">' + sq("energy") + 'Requests</span><h3>' + esc(p.request.title) + "</h3><p>" + esc(p.request.text) + "</p>" +
      '<div class="acts">' + a(p.request.url, esc(p.request.button) + " " + arrow(p.request.url), "btn sm") + "</div></article>" +
      "</div></div></section>" +
      '<section class="sec paper" id="notes"><div class="wrap">' + headHTML(p.notesEyebrow, p.notesTitle) + noteRows(p.notes, p.folder.url) + "</div></section>" +
      '<section class="sec grad center"><div class="wrap rv"><p class="eyebrow">' + esc(p.focus.label) + '</p><p class="verse">“' + esc(p.focus.verse) +
      '”</p><p class="eyebrow">' + esc(p.focus.ref) + "</p></div></section>" + morePages("prayer");
  }

  function renderGuides() {
    var g = PG.guides;
    MAIN.innerHTML = pageHero("guides") +
      '<section class="sec"><div class="wrap">' +
      chipsHTML("guide-list", unique(g.items.map(function (x) { return x.category; })), "Filter by category") +
      '<div class="accs rv" id="guide-list">' + g.items.map(guideAcc).join("") + "</div>" +
      '<div class="note mt rv"><b>' + esc(g.missing.title) + "</b><p>" + esc(g.missing.text) + "</p>" +
      a(g.missing.url, esc(g.missing.button) + " " + arrow(g.missing.url), "link") + "</div>" +
      "</div></section>" + morePages("guides");
  }

  function renderServe() {
    var s = PG.serve;
    MAIN.innerHTML = pageHero("serve", '<div class="btns">' + a(s.formUrl, "Sign up to serve " + arrow(s.formUrl), "btn") + "</div>") +
      '<section class="sec"><div class="wrap">' + headHTML(s.howTitle) + stepCells(s.steps) + "</div></section>" +
      '<section class="sec paper" id="teams"><div class="wrap">' + headHTML(s.teamsEyebrow, s.teamsTitle) +
      '<div class="cells c2 rv">' + s.teams.map(function (t, i) { return teamCell(t, i, s.formUrl); }).join("") + "</div></div></section>" +
      '<section class="sec dark"><div class="wrap split rv"><div><p class="eyebrow">Still deciding?</p><h2 class="big">' + esc(s.notSure.title) + "</h2></div>" +
      '<div><p class="lead">' + esc(s.notSure.text) + "</p>" + a(s.notSure.url, esc(s.notSure.button) + " " + arrow(s.notSure.url), "btn light") + "</div></div></section>" +
      morePages("serve");
  }

  function renderBook() {
    var b = PG.book;
    MAIN.innerHTML = pageHero("book") +
      '<section class="sec"><div class="wrap">' + headHTML("How it works") + stepCells(b.steps) + "</div></section>" +
      '<section class="sec paper" id="options"><div class="wrap">' + headHTML(b.optionsEyebrow, b.optionsTitle) +
      '<div class="cells c2 rv">' + b.options.map(optionCell).join("") + "</div></div></section>" +
      '<section class="sec" id="faqs"><div class="wrap">' + headHTML("Questions", b.faqTitle) + faqAccs(b.faqs) + "</div></section>" +
      '<section class="sec dark"><div class="wrap split rv"><div><p class="eyebrow">Urgent</p><h2 class="big">' + esc(b.urgent.text) + "</h2></div>" +
      "<div>" + a(b.urgent.url, esc(b.urgent.button) + " " + arrow(b.urgent.url), "btn energy") + "</div></div></section>" +
      morePages("book");
  }

  function renderSafeguarding() {
    var s = PG.safeguarding;
    MAIN.innerHTML = pageHero("safeguarding", alertHTML()) +
      '<section class="sec" id="leads"><div class="wrap">' + headHTML("Who to tell", s.leadsTitle) + leadCells(s.leads) + "</div></section>" +
      '<section class="sec paper"><div class="wrap">' + headHTML("Forms & policy", "Report, read, train.") + actionCells(s.actions) + "</div></section>" +
      '<section class="sec dark"><div class="wrap">' + headHTML(s.stepsEyebrow, s.stepsTitle) + rCells(s.steps) +
      '<p class="small muted mt">' + esc(s.stepsNote) + "</p></div></section>" +
      '<section class="sec" id="dbs"><div class="wrap split rv"><div><p class="eyebrow">Checks</p><h2 class="big">' + esc(s.dbs.title) + "</h2></div>" +
      "<div><p>" + esc(s.dbs.intro) + '</p><ul class="ticks">' + s.dbs.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      "<p>" + esc(s.dbs.text) + "</p>" + a(s.dbs.url, esc(s.dbs.button) + " " + arrow(s.dbs.url), "btn") + "</div></div></section>" +
      '<section class="sec paper" id="helplines"><div class="wrap">' + headHTML("Phone numbers", s.helplinesTitle) + helplineRows(s.helplines) + "</div></section>" +
      morePages("safeguarding");
  }

  /* ---------------- One-page site ---------------- */
  function renderOnePage() {
    body.classList.add("one");
    var d = PG.directory, pr = PG.prayer, g = PG.guides, sv = PG.serve, bk = PG.book, sg = PG.safeguarding;
    function secHead(key, extra) {
      var p = PG[key];
      return '<div class="head rv"><p class="eyebrow">' + sq(p.color) + pad(ORDER.indexOf(key) + 1) + " — " + esc(p.nav) + "</p>" +
        '<h2 class="big">' + esc(p.title) + '</h2><p class="lead">' + esc(p.intro) + "</p>" + (extra || "") + "</div>";
    }
    MAIN.innerHTML =
      // Hero
      '<section class="hero home"><div class="wrap">' +
      '<p class="eyebrow">' + esc(H.eyebrow) + '</p><h1 class="display">' + esc(H.title) + "</h1>" +
      '<p class="lead">' + esc(H.intro) + "</p>" + searchBoxHTML("home-search") +
      '<div class="btns">' + P.quickActions.map(function (q) { return a(q.url, esc(q.label) + " " + arrow(q.url), "btn ghost sm"); }).join("") + "</div>" +
      "</div></section>" + noticesHTML() +

      // Directory
      '<section class="sec paper" id="directory"><div class="wrap">' + secHead("directory") +
      '<div class="cells c3 tight rv">' + d.people.map(personCell).join("") + "</div>" +
      '<p class="small muted mt">' + esc(d.privacy.text) + "</p>" +
      '<div class="sub" id="ask"><h3 class="sub-t">' + esc(d.ask.title) + "</h3>" + askRows(d.ask.items) + "</div>" +
      "</div></section>" +

      // Prayer
      '<section class="sec dark" id="prayer"><div class="wrap">' + secHead("prayer") +
      '<div class="rv" id="meeting"><dl class="meta">' + pr.meeting.details.map(function (x) { return "<div><dt>" + esc(x.label) + "</dt><dd>" + esc(x.text) + "</dd></div>"; }).join("") + "</dl>" +
      '<div class="btns">' + a(pr.meeting.url, esc(pr.meeting.button) + " " + arrow(pr.meeting.url), "btn light") +
      a(pr.folder.url, esc(pr.folder.button) + " " + arrow(pr.folder.url), "btn ghost", ' id="folder"') +
      a(pr.request.url, esc(pr.request.button) + " " + arrow(pr.request.url), "btn ghost", ' id="request"') + "</div>" +
      '<p class="small muted mt">' + esc(pr.folder.lockNote) + "</p></div>" +
      '<div class="sub" id="notes"><h3 class="sub-t">' + esc(pr.notesTitle) + "</h3>" + noteRows(pr.notes, pr.folder.url) + "</div>" +
      '<p class="verse-sm rv">“' + esc(pr.focus.verse) + "”<span>" + esc(pr.focus.ref) + "</span></p>" +
      "</div></section>" +

      // Guides
      '<section class="sec" id="guides"><div class="wrap">' + secHead("guides") +
      '<div class="accs rv">' + g.items.map(guideAcc).join("") + "</div>" +
      '<p class="small muted mt">' + esc(g.missing.title) + " " + a(g.missing.url, esc(g.missing.button) + " " + arrow(g.missing.url), "link") + "</p>" +
      "</div></section>" +

      // Serve
      '<section class="sec paper" id="serve"><div class="wrap">' +
      secHead("serve", '<ol class="inline-steps">' + sv.steps.map(function (s) { return "<li><b>" + esc(s.title) + ".</b> " + esc(s.text) + "</li>"; }).join("") + "</ol>") +
      '<ul class="rows sm rv">' + sv.teams.map(function (t, i) {
        var url = t.url || sv.formUrl;
        var meta = [t.when, t.commitment, "Lead: " + t.lead].concat(t.dbs ? ["DBS check needed"] : []).join(" · ");
        return '<li id="team-' + esc(t.id) + '">' + a(url, '<span class="n">' + pad(i + 1) + '</span><span class="t">' + esc(t.name) +
          '<span class="d">' + esc(t.text) + "<br>" + esc(meta) + '</span></span><span class="arrow" aria-hidden="true">' + arrow(url) + "</span>", "row") + "</li>";
      }).join("") + "</ul>" +
      '<div class="btns mt">' + a(sv.formUrl, "Sign up to serve " + arrow(sv.formUrl), "btn") +
      a(sv.notSure.url, esc(sv.notSure.button) + " " + arrow(sv.notSure.url), "btn ghost") + "</div>" +
      "</div></section>" +

      // Book
      '<section class="sec" id="book"><div class="wrap">' + secHead("book") +
      '<div class="cells c2 tight rv">' + bk.options.map(optionCell).join("") + "</div>" +
      '<div class="sub" id="faqs"><h3 class="sub-t">' + esc(bk.faqTitle) + "</h3>" + faqAccs(bk.faqs) + "</div>" +
      "</div></section>" +

      // Safeguarding
      '<section class="sec dark" id="safeguarding"><div class="wrap">' + secHead("safeguarding") + alertHTML() +
      '<div class="sub" id="leads"><h3 class="sub-t">' + esc(sg.leadsTitle) + "</h3>" + leadCells(sg.leads) + "</div>" +
      '<div class="sub">' + actionCells(sg.actions) + "</div>" +
      '<div class="sub"><h3 class="sub-t">' + esc(sg.stepsTitle) + "</h3>" + rCells(sg.steps) + '<p class="small muted mt">' + esc(sg.stepsNote) + "</p></div>" +
      '<div class="sub rv" id="dbs"><h3 class="sub-t">' + esc(sg.dbs.title) + "</h3><p>" + esc(sg.dbs.intro) + " " +
      esc(sg.dbs.items.join(", ").toLowerCase()) + ". " + esc(sg.dbs.text) + "</p>" + a(sg.dbs.url, esc(sg.dbs.button) + " " + arrow(sg.dbs.url), "link") + "</div>" +
      '<div class="sub" id="helplines"><h3 class="sub-t">' + esc(sg.helplinesTitle) + "</h3>" + helplineRows(sg.helplines) + "</div>" +
      "</div></section>";
  }

  /* ---------------- Search ---------------- */
  var INDEX = null;
  function buildIndex() {
    var idx = [];
    function add(type, title, text, url, kw) {
      var k = (kw || []).filter(Boolean).join(" ");
      idx.push({ type: type, title: title, text: text || "", url: url, t: norm(title), all: norm(title + " " + (text || "") + " " + k) });
    }
    ORDER.forEach(function (k) { add("Page", PG[k].nav, PG[k].tile, k + ".html", PG[k].keywords); });
    (P.quickActions || []).forEach(function (q) { add("Quick link", q.label, q.desc, q.url, q.keywords); });
    var d = PG.directory, pr = PG.prayer, sv = PG.serve, bk = PG.book, sg = PG.safeguarding;
    d.people.forEach(function (p) { add("Person", p.name + ", " + p.role, p.about, "directory.html#person-" + slug(p.name), [p.team]); });
    d.ask.items.forEach(function (x) { add("Who to ask", x.question, x.who, x.url || "directory.html#ask"); });
    add("Prayer", "Join Rise & Shine", pr.meeting.details.map(function (x) { return x.text; }).join(" · "), "prayer.html#meeting", ["zoom", "call", "meeting"]);
    add("Prayer", pr.folder.title, pr.folder.text, pr.folder.url || "prayer.html#folder", ["drive", "google", "folder"]);
    add("Prayer", pr.request.title, pr.request.text, "prayer.html#request", ["prayer request"]);
    pr.notes.forEach(function (n) { add("Prayer notes", n.title, dateParts(n.date).full + " · " + n.summary, n.url || "prayer.html#notes"); });
    PG.guides.items.forEach(function (x) { add("Guide", x.title, x.summary, "guides.html#" + x.id, [x.category, x.owner].concat(x.steps || [])); });
    sv.teams.forEach(function (t) { add("Serve team", t.name, t.text, "serve.html#team-" + t.id, [t.lead, t.when, t.dbs ? "dbs check" : ""]); });
    bk.options.forEach(function (o) { add("Book a 1:1", o.title, o.with + " · " + o.length, "book.html#" + o.id, [o.text, o.where]); });
    bk.faqs.forEach(function (f) { add("Question", f.q, f.a, "book.html#faqs"); });
    sg.actions.forEach(function (x) { add("Safeguarding", x.label, x.text, "safeguarding.html#" + x.id, ["safeguarding"]); });
    add("Safeguarding", sg.dbs.title, sg.dbs.text, "safeguarding.html#dbs", ["dbs check disclosure barring"].concat(sg.dbs.items));
    sg.leads.forEach(function (l) { add("Safeguarding", l.name + ", " + l.role, "Who to tell about a concern", "safeguarding.html#leads", ["lead", "concern"]); });
    sg.helplines.forEach(function (h) { add("Helpline", h.name, h.text + " · " + h.phone, "tel:" + String(h.phone).replace(/\s+/g, ""), ["phone", "call", "helpline"]); });
    return idx;
  }
  function search(q) {
    INDEX = INDEX || buildIndex();
    var words = norm(q).split(" ").filter(Boolean);
    if (!words.length) return [];
    return INDEX.map(function (it) {
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (it.all.indexOf(w) === -1) return null;
        if (it.t.indexOf(w) === 0) score += 4;
        else if (new RegExp("\\b" + w).test(it.t)) score += 3;
        else if (it.t.indexOf(w) > -1) score += 2;
        else if (new RegExp("\\b" + w).test(it.all)) score += 1.5;
        else score += 1;
      }
      if (it.type === "Page") score += .5;
      return { it: it, score: score };
    }).filter(Boolean).sort(function (x, y) { return y.score - x.score; }).slice(0, 8).map(function (r) { return r.it; });
  }

  function attachSearch(input, list, onEscape) {
    var sel = -1, items = [];
    function mark() {
      var lis = list.querySelectorAll(".result");
      lis.forEach(function (li, i) { li.setAttribute("aria-selected", String(i === sel)); });
      if (sel > -1 && lis[sel]) {
        input.setAttribute("aria-activedescendant", lis[sel].id);
        lis[sel].scrollIntoView({ block: "nearest" });
      } else input.removeAttribute("aria-activedescendant");
    }
    function render() {
      var q = input.value.trim();
      sel = -1;
      if (!q) { list.hidden = true; list.innerHTML = ""; input.setAttribute("aria-expanded", "false"); return; }
      items = search(q);
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      list.innerHTML = items.length ? items.map(function (r, i) {
        return '<li class="result" role="option" id="' + list.id + "-" + i + '" aria-selected="false">' +
          a(r.url, '<span class="t">' + esc(r.title) + '</span><span class="k">' + esc(r.type) + '</span><span class="d">' + esc(r.text) + "</span>", "", ' tabindex="-1"') + "</li>";
      }).join("") : '<li class="noresult">Nothing found for “' + esc(q) + "”. Try another word, or look in the Directory.</li>";
      mark();
    }
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!items.length || list.hidden) return;
        e.preventDefault();
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        mark();
      } else if (e.key === "Enter") {
        var links = list.querySelectorAll(".result a");
        var target = links[sel < 0 ? 0 : sel];
        if (target) { e.preventDefault(); target.click(); }
      } else if (e.key === "Escape") {
        if (onEscape) onEscape();
        else if (input.value) { input.value = ""; render(); }
      }
    });
    document.addEventListener("click", function (e) {
      if (!onEscape && !e.target.closest(".searchbox, [data-try]")) { list.hidden = true; input.setAttribute("aria-expanded", "false"); }
    });
    input.addEventListener("focus", function () { if (input.value.trim()) render(); });
    return { render: render };
  }

  var lastFocus = null;
  function openOverlay() {
    var ov = document.getElementById("search-overlay");
    if (!ov.hidden) return;
    closeMenu();
    lastFocus = document.activeElement;
    ov.hidden = false;
    document.documentElement.classList.add("lock");
    var input = document.getElementById("ov-input");
    input.focus();
    input.select();
  }
  function closeOverlay() {
    var ov = document.getElementById("search-overlay");
    if (!ov || ov.hidden) return;
    ov.hidden = true;
    document.documentElement.classList.remove("lock");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ---------------- Menu ---------------- */
  function toggleMenu(open) {
    var m = document.getElementById("menu"), b = document.querySelector(".menu-btn");
    if (!m || !b) return;
    if (open) {
      var nav = document.getElementById("site-header");
      m.style.setProperty("--menu-top", Math.max(0, nav.getBoundingClientRect().bottom) + "px");
    }
    m.hidden = !open;
    b.setAttribute("aria-expanded", String(open));
    b.innerHTML = open ? ICON.close : ICON.menu;
    document.documentElement.classList.toggle("lock", open);
  }
  function closeMenu() { var m = document.getElementById("menu"); if (m && !m.hidden) toggleMenu(false); }

  /* ---------------- Toast ---------------- */
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2800);
  }

  /* ---------------- Links, deep links & filters ---------------- */
  function currentFile() { return location.pathname.split("/").pop() || "index.html"; }

  function openTarget(el, smooth) {
    if (!el) return;
    // Show it if a filter is hiding it
    if (el.hidden) {
      var holder = el.parentElement && el.parentElement.id;
      var group = holder && document.querySelector('[data-filter="' + holder + '"]');
      if (group) group.querySelector('.chip[data-f=""]').click();
    }
    if (el.tagName === "DETAILS") el.open = true;
    var parent = el.parentElement && el.parentElement.closest("details");
    if (parent) parent.open = true;
    var n = el;
    while (n && n !== MAIN) { if (n.classList && n.classList.contains("rv")) n.classList.add("in"); n = n.parentElement; }
    el.querySelectorAll && el.querySelectorAll(".rv").forEach(function (x) { x.classList.add("in"); });
    el.scrollIntoView({ behavior: smooth && !reduced ? "smooth" : "auto", block: "start" });
    if (el !== MAIN && !/^(directory|prayer|guides|serve|book|safeguarding)$/.test(el.id)) {
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
    }
  }

  function setupLinks() {
    document.addEventListener("click", function (e) {
      var el = e.target.closest("a");
      if (!el) return;
      if (el.hasAttribute("data-missing")) {
        e.preventDefault();
        toast("This link hasn’t been added yet.");
        return;
      }
      var href = el.getAttribute("href") || "";
      var hash = null;
      if (href.charAt(0) === "#") hash = href.slice(1);
      else {
        var m = href.match(/^([\w-]+\.html)#(.+)$/);
        if (m && m[1] === currentFile()) hash = m[2];
      }
      closeOverlay();
      closeMenu();
      if (hash === null) return;
      e.preventDefault();
      if (hash === "" || hash === "main" || hash === "top") {
        history.replaceState(null, "", location.pathname + location.search);
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        MAIN.focus({ preventScroll: true });
        return;
      }
      var target = document.getElementById(decodeURIComponent(hash));
      if (!target) return;
      history.pushState(null, "", "#" + hash);
      openTarget(target, true);
    });
    window.addEventListener("popstate", function () {
      var id = decodeURIComponent(location.hash.slice(1));
      if (id) openTarget(document.getElementById(id), true);
    });
  }

  function setupFilters() {
    document.querySelectorAll("[data-filter]").forEach(function (group) {
      var target = document.getElementById(group.getAttribute("data-filter"));
      if (!target) return;
      group.addEventListener("click", function (e) {
        var b = e.target.closest(".chip");
        if (!b) return;
        group.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); });
        var f = b.getAttribute("data-f");
        target.querySelectorAll("[data-cat]").forEach(function (it) { it.hidden = !!f && it.getAttribute("data-cat") !== f; });
      });
    });
  }

  /* ---------------- Reveal on scroll ---------------- */
  function setupReveal() {
    var els = MAIN.querySelectorAll(".rv");
    if (reduced || !("IntersectionObserver" in window)) { els.forEach(function (x) { x.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (x) { io.observe(x); });
  }

  /* ---------------- One-page: highlight the section you're in ---------------- */
  function setupScrollSpy() {
    if (!ONE || !("IntersectionObserver" in window)) return;
    var links = document.querySelectorAll(".links a[data-key]");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) {
          if (l.getAttribute("data-key") === en.target.id) l.setAttribute("aria-current", "true");
          else l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ORDER.forEach(function (k) { var s = document.getElementById(k); if (s) io.observe(s); });
  }

  /* ---------------- Start ---------------- */
  var RENDER = {
    home: renderHome, directory: renderDirectory, prayer: renderPrayer, guides: renderGuides,
    serve: renderServe, book: renderBook, safeguarding: renderSafeguarding, "one-page": renderOnePage
  };

  function init() {
    // outerHTML (not innerHTML) so the sticky header sits directly in <body>
    document.getElementById("site-header").outerHTML = headerHTML();
    document.getElementById("site-footer").outerHTML = footerHTML();
    body.insertAdjacentHTML("beforeend", overlayHTML());

    (RENDER[PAGE] || renderHome)();
    MAIN.insertAdjacentHTML("beforeend", newsletterHTML());

    // Logo fallback: if logo.png is missing, show a letter instead
    var logo = document.querySelector(".brand img");
    function swap() { logo.outerHTML = '<span class="mark" aria-hidden="true">' + esc((S.name || "N").replace(/^A\s+/i, "").charAt(0)) + "</span>"; }
    if (logo) { if (logo.complete && !logo.naturalWidth) swap(); else logo.addEventListener("error", swap); }

    // Search
    var home = document.getElementById("home-search");
    if (home) {
      var hs = attachSearch(home, document.getElementById("home-search-results"));
      document.querySelectorAll("[data-try]").forEach(function (b) {
        b.addEventListener("click", function () { home.value = b.getAttribute("data-try"); hs.render(); home.focus(); });
      });
    }
    attachSearch(document.getElementById("ov-input"), document.getElementById("ov-input-results"), closeOverlay);
    document.querySelectorAll("[data-open-search]").forEach(function (b) { b.addEventListener("click", openOverlay); });
    document.querySelector("[data-close-search]").addEventListener("click", closeOverlay);
    document.getElementById("search-overlay").addEventListener("click", function (e) { if (e.target === this) closeOverlay(); });
    document.addEventListener("keydown", function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openOverlay(); }
      else if (e.key === "/" && !typing) { e.preventDefault(); openOverlay(); }
      else if (e.key === "Escape") { closeOverlay(); closeMenu(); }
    });

    // Menu
    var mb = document.querySelector(".menu-btn");
    mb.addEventListener("click", function () { toggleMenu(mb.getAttribute("aria-expanded") !== "true"); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1060) closeMenu(); });

    setupLinks();
    setupFilters();
    setupReveal();
    setupScrollSpy();

    if (location.hash.length > 1) {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) setTimeout(function () { openTarget(t, false); }, 60);
    }
  }

  init();
})();
