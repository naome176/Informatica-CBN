// Taalwissel / Dil değiştirme / Language switch (ID <-> EN)
// Werkt samen met js/translations.js en de data-i18n attributen in index.html.

(function () {
  var DEFAULT_LANG = "id";
  var STORAGE_KEY = "kloop-lang";

  function readSavedLang() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null; // opslag niet beschikbaar: geen probleem
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // niets doen
    }
  }

  function setLanguage(lang) {
    if (!translations[lang]) {
      lang = DEFAULT_LANG;
    }

    // 1. Alle teksten vervangen
    var elements = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < elements.length; i++) {
      var key = elements[i].getAttribute("data-i18n");
      var text = translations[lang][key];
      if (text !== undefined) {
        elements[i].textContent = text;
      }
    }

    // 2. De actieve knop markeren
    var buttons = document.querySelectorAll(".lang-btn");
    for (var j = 0; j < buttons.length; j++) {
      var isActive = buttons[j].getAttribute("data-lang") === lang;
      buttons[j].setAttribute("aria-pressed", isActive ? "true" : "false");
    }

    // 3. Taal van de pagina bijwerken (voor schermlezers) en onthouden
    document.documentElement.lang = lang;
    saveLang(lang);
  }

  function init() {
    var buttons = document.querySelectorAll(".lang-btn");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (event) {
        setLanguage(event.currentTarget.getAttribute("data-lang"));
      });
    }
    setLanguage(readSavedLang() || DEFAULT_LANG);
  }

  init();
})();
