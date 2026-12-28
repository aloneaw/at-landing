/* =========================================================================
   Атомная среда — СФТИ НИЯУ МИФИ
   Прогрессивное улучшение: страница полностью работает без этого файла.
   ========================================================================= */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     Единственная настройка, которую нужно менять при запуске регистрации.
     'soon' — форма ещё не принимает ответы, кнопки заблокированы.
     'open' — регистрация открыта, кнопки ведут на Яндекс.Форму.
     --------------------------------------------------------------------- */
  var REGISTRATION = "soon";

  var landing = document.querySelector(".atom-landing");
  if (!landing) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mobileQuery = window.matchMedia("(max-width: 768px)");
  var menuQuery = window.matchMedia("(max-width: 1024px)");

  /* ------------------------------ регистрация ------------------------------ */

  var ctaNodes = landing.querySelectorAll('[data-atom-cta="march"]');
  var statusNodes = landing.querySelectorAll('[data-atom-status="march"]');
  var positionNodes = landing.querySelectorAll("[data-atom-position]");

  function applyRegistration(mode) {
    var open = mode === "open";
    landing.setAttribute("data-atom-registration", open ? "open" : "soon");

    Array.prototype.forEach.call(ctaNodes, function (node) {
      if (open) {
        node.classList.remove("is-disabled");
        node.removeAttribute("aria-disabled");
        node.removeAttribute("tabindex");
      } else {
        node.classList.add("is-disabled");
        node.setAttribute("aria-disabled", "true");
        node.setAttribute("tabindex", "-1");
      }
    });

    Array.prototype.forEach.call(statusNodes, function (node) {
      node.textContent = open ? "Регистрация открыта" : "Регистрация скоро откроется";
    });

    Array.prototype.forEach.call(positionNodes, function (node) {
      if (open) {
        node.removeAttribute("hidden");
      } else {
        node.setAttribute("hidden", "");
      }
    });
  }

  applyRegistration(REGISTRATION);

  document.addEventListener(
    "click",
    function (event) {
      if (REGISTRATION === "open") return;
      var target = event.target;
      if (!target || !target.closest) return;
      var cta = target.closest('[data-atom-cta="march"]');
      if (cta) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );

  /* --------------------------------- бургер -------------------------------- */

  var burger = landing.querySelector("[data-atom-burger]");
  var panel = landing.querySelector("[data-atom-menu]");
  var header = landing.querySelector("[data-atom-header]");

  function setMenu(open) {
    if (!burger || !panel) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    panel.classList.toggle("is-open", open);
  }

  function closeMenu() {
    if (!panel || !panel.classList.contains("is-open")) return;
    setMenu(false);
  }

  if (burger && panel) {
    burger.addEventListener("click", function () {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });

    panel.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link) closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (!panel.classList.contains("is-open")) return;
      if (panel.contains(event.target) || burger.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (!panel.classList.contains("is-open")) return;
      closeMenu();
      burger.focus();
    });

    var onMenuBreakpoint = function () {
      if (!menuQuery.matches) closeMenu();
    };
    if (menuQuery.addEventListener) {
      menuQuery.addEventListener("change", onMenuBreakpoint);
    } else if (menuQuery.addListener) {
      menuQuery.addListener(onMenuBreakpoint);
    }
  }

  /* ------------------------------- аккордеоны ------------------------------ */

  var detailsList = landing.querySelectorAll("details.atom-acc");
  var supportsName = "name" in document.createElement("details");

  if (!supportsName) {
    Array.prototype.forEach.call(detailsList, function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        var group = item.getAttribute("name");
        if (!group) return;
        Array.prototype.forEach.call(detailsList, function (other) {
          if (other !== item && other.getAttribute("name") === group) {
            other.open = false;
          }
        });
      });
    });
  }

  /* -------------------------------- шапка --------------------------------- */

  var lastScrolled = null;

  function onHeaderScroll() {
    if (!header) return;
    var scrolled = window.pageYOffset > 8;
    if (scrolled === lastScrolled) return;
    lastScrolled = scrolled;
    header.classList.toggle("is-scrolled", scrolled);
  }

  /* ------------------------------- scroll spy ------------------------------ */

  var navLinks = landing.querySelectorAll(".atom-nav a[href^='#']");
  var spySections = [];

  Array.prototype.forEach.call(navLinks, function (link) {
    var id = link.getAttribute("href").slice(1);
    var section = document.getElementById(id);
    if (section) spySections.push({ link: link, section: section });
  });

  var activeLink = null;

  function onSpy() {
    if (!spySections.length) return;
    var offset = (header ? header.offsetHeight : 0) + 90;
    var current = null;

    for (var i = 0; i < spySections.length; i += 1) {
      var rect = spySections[i].section.getBoundingClientRect();
      if (rect.top <= offset && rect.bottom > offset) {
        current = spySections[i].link;
        break;
      }
    }

    if (current === activeLink) return;

    if (activeLink) {
      activeLink.classList.remove("is-active");
      activeLink.removeAttribute("aria-current");
    }
    activeLink = current;

    if (activeLink) {
      activeLink.classList.add("is-active");
      activeLink.setAttribute("aria-current", "location");
    }
  }

  /* ----------------------------- мобильный CTA ----------------------------- */

  var mobileCta = landing.querySelector("[data-atom-mobile-cta]");
  var mobileClose = landing.querySelector("[data-atom-mobile-close]");
  var hero = document.getElementById("atom-top");
  var finalSection = document.getElementById("atom-apply");
  var STORAGE_KEY = "atom-mobile-cta-dismissed";
  var ctaDismissed = false;

  try {
    ctaDismissed = window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch (error) {
    ctaDismissed = false;
  }

  function updateMobileCta() {
    if (!mobileCta || !hero) return;

    var show = false;
    if (mobileQuery.matches && !ctaDismissed) {
      var heroBottom = hero.getBoundingClientRect().bottom;
      var finalTop = finalSection ? finalSection.getBoundingClientRect().top : Infinity;
      show = heroBottom < 0 && finalTop > window.innerHeight * 0.35;
    }

    if (show) {
      mobileCta.removeAttribute("hidden");
    } else {
      mobileCta.setAttribute("hidden", "");
    }
  }

  if (mobileClose && mobileCta) {
    mobileClose.addEventListener("click", function () {
      ctaDismissed = true;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch (error) {
        /* приватный режим — просто скрываем панель до перезагрузки */
      }
      updateMobileCta();
    });
  }

  var onMobileBreakpoint = function () {
    updateMobileCta();
  };
  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", onMobileBreakpoint);
  } else if (mobileQuery.addListener) {
    mobileQuery.addListener(onMobileBreakpoint);
  }

  /* ------------------------------ плавный скролл --------------------------- */

  landing.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest("a[href^='#']") : null;
    if (!link) return;

    var hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    var target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();

    var headerOffset = (header ? header.offsetHeight : 0) + 12;
    var targetTop =
      target.getBoundingClientRect().top + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: targetTop > 0 ? targetTop : 0,
      behavior: reduceMotion.matches ? "auto" : "smooth"
    });

    if (window.history && window.history.pushState) {
      window.history.pushState(null, "", hash);
    }

    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus({ preventScroll: true });
  });

  /* --------------------------------- год ----------------------------------- */

  var yearNodes = landing.querySelectorAll("[data-atom-year]");
  var currentYear = String(new Date().getFullYear());
  Array.prototype.forEach.call(yearNodes, function (node) {
    node.textContent = currentYear;
  });

  /* ------------------------------- служебное ------------------------------- */

  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onHeaderScroll();
      onSpy();
      updateMobileCta();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  onHeaderScroll();
  onSpy();
  updateMobileCta();
})();
