/* =========================================================
   MORISHU — site behavior
   - Language selector EN / VI / FR / ZH / AR / KO / JA (persisted)
   - mobile nav
   - one orchestrated hero reveal + on-scroll reveal
   ========================================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "morishu-lang";
  var html = document.documentElement;

  var LANGS = [
    { code: "en", short: "EN", name: "English" },
    { code: "vi", short: "VI", name: "Tiếng Việt" },
    { code: "fr", short: "FR", name: "Français" },
    { code: "zh", short: "ZH", name: "中文" },
    { code: "ar", short: "AR", name: "العربية" },
    { code: "ko", short: "KO", name: "한국어" },
    { code: "ja", short: "JA", name: "日本語" }
  ];
  var SENT = {
    en: "Sent — thank you!", vi: "Đã gửi — cảm ơn bạn!", fr: "Envoyé — merci !",
    zh: "已发送，谢谢！", ar: "تم الإرسال — شكرًا لك!", ko: "전송되었습니다. 감사합니다!", ja: "送信しました。ありがとうございます！"
  };
  var SWITCH_LABEL = {
    en: "Language", vi: "Ngôn ngữ", fr: "Langue", zh: "语言", ar: "اللغة", ko: "언어", ja: "言語"
  };

  function validLang(l) {
    return LANGS.some(function (x) { return x.code === l; });
  }

  function getLang() {
    var l = "en";
    try { l = localStorage.getItem(STORAGE_KEY) || "en"; } catch (e) {}
    return validLang(l) ? l : "en";
  }

  function pick(el, lang, attr, base) {
    var v = el.getAttribute(attr + "-" + lang);
    if (lang === "en") return el.getAttribute(attr);
    if (v !== null) return v;
    if (lang === "vi") return el.getAttribute(attr);
    var dict = window.MORISHU_I18N && window.MORISHU_I18N[lang];
    var en = el.getAttribute(base);
    if (dict && en !== null && Object.prototype.hasOwnProperty.call(dict, en)) return dict[en];
    return en;
  }

  function applyLang(lang) {
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.querySelectorAll("[data-en]").forEach(function (el) {
      var val = lang === "vi" ? el.getAttribute("data-vi") : pick(el, lang, "data", "data-en");
      if (lang !== "vi" && lang !== "en") {
        var own = el.getAttribute("data-" + lang);
        val = own !== null ? own : pick(el, lang, "data", "data-en");
      }
      if (lang === "en") val = el.getAttribute("data-en");
      if (val !== null) el.innerHTML = val;
    });
    document.querySelectorAll("[data-en-ph]").forEach(function (el) {
      var val;
      if (lang === "en") val = el.getAttribute("data-en-ph");
      else if (lang === "vi") val = el.getAttribute("data-vi-ph");
      else {
        var dict = window.MORISHU_I18N && window.MORISHU_I18N[lang];
        var en = el.getAttribute("data-en-ph");
        val = dict && dict[en] ? dict[en] : en;
      }
      if (val !== null) el.setAttribute("placeholder", val);
    });
    var cur = LANGS.filter(function (x) { return x.code === lang; })[0];
    document.querySelectorAll(".lang-switch .lang-current").forEach(function (el) {
      el.textContent = cur.short;
    });
    document.querySelectorAll(".lang-switch").forEach(function (btn) {
      btn.setAttribute("aria-label", SWITCH_LABEL[lang] || "Language");
    });
    document.querySelectorAll(".lang-menu button").forEach(function (b) {
      b.setAttribute("aria-current", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
  }

  function setLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    applyLang(lang);
  }

  function closeMenus() {
    document.querySelectorAll(".lang-dd.open").forEach(function (d) {
      d.classList.remove("open");
      var b = d.querySelector(".lang-switch");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  }

  function initLang() {
    document.querySelectorAll(".lang-switch").forEach(function (btn) {
      var wrap = document.createElement("div");
      wrap.className = "lang-dd";
      btn.parentNode.insertBefore(wrap, btn);
      wrap.appendChild(btn);
      btn.setAttribute("aria-haspopup", "true");
      btn.setAttribute("aria-expanded", "false");
      var menu = document.createElement("ul");
      menu.className = "lang-menu";
      LANGS.forEach(function (l) {
        var li = document.createElement("li");
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-lang", l.code);
        b.setAttribute("lang", l.code);
        b.textContent = l.name;
        b.addEventListener("click", function () {
          setLang(l.code);
          closeMenus();
        });
        li.appendChild(b);
        menu.appendChild(li);
      });
      wrap.appendChild(menu);
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !wrap.classList.contains("open");
        closeMenus();
        if (open) {
          wrap.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
    document.addEventListener("click", closeMenus);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenus(); });
    applyLang(getLang());
  }

  window.MorishuLang = { get: getLang, apply: function () { applyLang(getLang()); } };

  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".main-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (t) { t.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    targets.forEach(function (t) { io.observe(t); });
  }

  function initForm() {
    var form = document.querySelector(".form-card form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector("button[type='submit']");
      var lang = getLang();
      if (btn) {
        btn.textContent = SENT[lang] || SENT.en;
        btn.disabled = true;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initLang();
    initNav();
    initReveal();
    initForm();
  });
})();
