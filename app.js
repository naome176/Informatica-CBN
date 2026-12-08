// Kloop Coffee: taal (ID/EN), munteenheid (Rp/€), menu en header.
// Werkt samen met translations.js en menu-data.js.

(function () {
  var LANG_KEY = "kloop-lang";
  var CUR_KEY = "kloop-currency";
  var state = { lang: "id", currency: "idr" };

  /* ---------- opslag (mag mislukken) ---------- */
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* niets doen */ }
  }

  /* ---------- hulpfuncties ---------- */
  function esc(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function tr(key) {
    var dict = translations[state.lang];
    return dict[key] !== undefined ? dict[key] : key;
  }

  function dots(n) {
    // 25000 -> "25.000" (Indonesisch) of "25,000" (Engels)
    var sep = state.lang === "id" ? "." : ",";
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  }

  function formatPrice(idr) {
    if (idr === null || idr === undefined) { return ""; }
    if (state.currency === "eur") {
      var euro = (idr / IDR_PER_EUR).toFixed(2);
      if (state.lang === "id") { euro = euro.replace(".", ","); }
      return "€ " + euro;
    }
    return "Rp " + dots(idr);
  }

  /* ---------- menu en uitgelichte items ---------- */
  function renderMenu() {
    var root = document.getElementById("menu-root");
    var tabs = document.getElementById("menu-tabs-inner");
    if (!root) { return; }

    var tabHtml = "";
    var html = "";
    for (var c = 0; c < MENU_CATEGORIES.length; c++) {
      var cat = MENU_CATEGORIES[c];
      var cards = "";
      var rows = "";
      for (var i = 0; i < MENU_ITEMS.length; i++) {
        var item = MENU_ITEMS[i];
        if (item.cat !== cat.id) { continue; }
        var price = formatPrice(item.price);
        var desc = item.desc[state.lang];
        var descHtml = desc ? "<p>" + esc(desc) + "</p>" : "";
        if (item.img) {
          cards +=
            '<li class="menu-card"><img src="' + esc(item.img) + '" alt="' + esc(item.name) + '" loading="lazy">' +
            '<div class="menu-card-body"><h3>' + esc(item.name) + "</h3>" + descHtml +
            (price ? '<p class="price">' + esc(price) + "</p>" : "") + "</div></li>";
        } else {
          rows +=
            '<li class="menu-row"><div class="row-text"><div class="row-title"><h3>' + esc(item.name) + "</h3></div>" +
            descHtml + "</div>" +
            (price ? '<div class="row-price">' + esc(price) + "</div>" : "") + "</li>";
        }
      }
      if (!cards && !rows) { continue; }
      tabHtml += '<a class="chip" href="#cat-' + esc(cat.id) + '">' + esc(cat.name[state.lang]) + "</a>";
      html += '<section class="menu-cat" id="cat-' + esc(cat.id) + '"><h2>' + esc(cat.name[state.lang]) + "</h2>" +
        (cards ? '<ul class="menu-cards">' + cards + "</ul>" : "") +
        (rows ? '<ul class="menu-list">' + rows + "</ul>" : "") + "</section>";
    }
    root.innerHTML = html;
    if (tabs) { tabs.innerHTML = tabHtml; }
  }

  function renderFeatured() {
    var root = document.getElementById("featured-root");
    if (!root) { return; }
    var html = "";
    for (var i = 0; i < MENU_ITEMS.length; i++) {
      var item = MENU_ITEMS[i];
      if (!item.featured) { continue; }
      var shape = item.shape === "round" ? "round" : "arch";
      var tag = "";
      var price = formatPrice(item.price);
      html +=
        '<article class="card"><a href="menu.html" aria-label="' + esc(item.name) + '">' +
        '<img class="' + shape + '" src="' + esc(item.img) + '" alt="' + esc(item.name) + '"></a>' +
        '<div class="card-body"><div class="card-title-row"><h3>' + esc(item.name) + "</h3>" + tag + "</div>" +
        "<p>" + esc(item.desc[state.lang]) + "</p>" +
        (price ? '<p class="price">' + esc(price) + "</p>" : "") +
        "</div></article>";
    }
    root.innerHTML = html;
  }

  /* ---------- teksten, knoppen, titel ---------- */
  function applyTexts() {
    var elements = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < elements.length; i++) {
      var key = elements[i].getAttribute("data-i18n");
      var text = translations[state.lang][key];
      if (text !== undefined) { elements[i].textContent = text; }
    }

    var langButtons = document.querySelectorAll("[data-lang]");
    for (var j = 0; j < langButtons.length; j++) {
      langButtons[j].setAttribute("aria-pressed", langButtons[j].getAttribute("data-lang") === state.lang ? "true" : "false");
    }
    var curButtons = document.querySelectorAll("[data-currency]");
    for (var k = 0; k < curButtons.length; k++) {
      curButtons[k].setAttribute("aria-pressed", curButtons[k].getAttribute("data-currency") === state.currency ? "true" : "false");
    }

    var note = document.getElementById("rate-note");
    if (note) {
      note.textContent = state.currency === "eur" ? tr("rateNote").replace("{rate}", dots(IDR_PER_EUR)) : "";
    }

    document.documentElement.lang = state.lang;
    var titleKey = document.body.getAttribute("data-title-key");
    document.title = titleKey ? tr(titleKey) + " | Kloop Coffee" : "Kloop Coffee";
  }

  function refresh() {
    applyTexts();
    renderMenu();
    renderFeatured();
    measureHeader();
  }

  /* ---------- hoogte van de vaste header (voor de menu-tabs) ---------- */
  function measureHeader() {
    var header = document.getElementById("site-header");
    if (header) {
      document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
    }
    var tabs = document.getElementById("menu-tabs");
    if (tabs) {
      document.documentElement.style.setProperty("--tabs-h", tabs.offsetHeight + "px");
    }
  }

  /* ---------- start ---------- */
  function init() {
    var savedLang = read(LANG_KEY);
    var savedCur = read(CUR_KEY);
    if (savedLang && translations[savedLang]) { state.lang = savedLang; }
    if (savedCur === "eur" || savedCur === "idr") { state.currency = savedCur; }

    var langButtons = document.querySelectorAll("[data-lang]");
    for (var i = 0; i < langButtons.length; i++) {
      langButtons[i].addEventListener("click", function (event) {
        state.lang = event.currentTarget.getAttribute("data-lang");
        write(LANG_KEY, state.lang);
        refresh();
      });
    }
    var curButtons = document.querySelectorAll("[data-currency]");
    for (var j = 0; j < curButtons.length; j++) {
      curButtons[j].addEventListener("click", function (event) {
        state.currency = event.currentTarget.getAttribute("data-currency");
        write(CUR_KEY, state.currency);
        refresh();
      });
    }

    window.addEventListener("resize", measureHeader);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(measureHeader); }
    window.addEventListener("load", measureHeader);

    refresh();
  }

  init();
})();
