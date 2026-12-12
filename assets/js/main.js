(function () {
  "use strict";

  var CONSENT_KEY = "kk-consent";
  var PHONE_FLAG = "kk-kartoitus-soitto";
  var MIN_FILL_MS = 2000;

  function readConsent() {
    try {
      var raw = localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data.analytics !== "boolean" || typeof data.marketing !== "boolean") {
        return null;
      }
      return data;
    } catch (err) {
      return null;
    }
  }

  function writeConsent(analytics, marketing) {
    var data = {
      essential: true,
      analytics: !!analytics,
      marketing: !!marketing,
      updated: new Date().toISOString()
    };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(data));
    } catch (err) {
      /* Private mode can block storage. The choice still applies for this page view. */
    }
    document.documentElement.setAttribute("data-analytics", data.analytics ? "on" : "off");
    document.documentElement.setAttribute("data-marketing", data.marketing ? "on" : "off");
    return data;
  }

  function track(name, params) {
    var consent = readConsent();
    if (!consent || (!consent.analytics && !consent.marketing)) return;
    var payload = {
      event: name,
      page: location.pathname,
      params: params || {}
    };
    window.kkEvents = window.kkEvents || [];
    window.kkEvents.push(payload);
    if (typeof window.gtag === "function") {
      window.gtag("event", name, payload.params);
    }
  }

  function setupNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("sivunavi");
    var backdrop = document.querySelector(".nav-backdrop");
    if (!toggle || !nav) return;

    var label = toggle.querySelector("[data-nav-label]");
    var mobileQuery = window.matchMedia("(max-width: 799px)");

    function setOpen(open) {
      var mobile = mobileQuery.matches;
      nav.classList.toggle("is-open", open && mobile);
      toggle.classList.toggle("is-active", open && mobile);
      toggle.setAttribute("aria-expanded", open && mobile ? "true" : "false");
      if (label) label.textContent = open && mobile ? "Sulje valikko" : "Avaa valikko";
      if (backdrop) backdrop.hidden = !(open && mobile);
      document.body.classList.toggle("nav-lock", open && mobile);
      if (mobile) nav.inert = !open;
      else nav.inert = false;
    }

    setOpen(false);

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        setOpen(false);
        toggle.focus();
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    mobileQuery.addEventListener("change", function () {
      setOpen(false);
    });
  }

  function setupConsent() {
    var banner = document.getElementById("cookie-banner");
    var dialog = document.getElementById("cookie-dialog");
    var analyticsBox = document.getElementById("consent-analytics");
    var marketingBox = document.getElementById("consent-marketing");
    var lastTrigger = null;

    function hideBanner() {
      if (banner) banner.hidden = true;
    }

    function showBanner() {
      if (banner) banner.hidden = false;
    }

    function openSettings(trigger) {
      lastTrigger = trigger || null;
      var consent = readConsent();
      if (analyticsBox) analyticsBox.checked = !!(consent && consent.analytics);
      if (marketingBox) marketingBox.checked = !!(consent && consent.marketing);
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
    }

    if (!readConsent()) showBanner();
    else writeConsent(readConsent().analytics, readConsent().marketing);

    document.addEventListener("click", function (event) {
      var choice = event.target.closest("[data-consent]");
      var settings = event.target.closest("[data-cookie-settings]");
      if (settings) {
        event.preventDefault();
        openSettings(settings);
        return;
      }
      if (!choice) return;
      var action = choice.getAttribute("data-consent");
      if (action === "all") {
        writeConsent(true, true);
        hideBanner();
      } else if (action === "essential") {
        writeConsent(false, false);
        hideBanner();
      } else if (action === "settings") {
        openSettings(choice);
      } else if (action === "save") {
        writeConsent(analyticsBox && analyticsBox.checked, marketingBox && marketingBox.checked);
        hideBanner();
        if (dialog) dialog.close();
      } else if (action === "close" && dialog) {
        dialog.close();
      }
    });

    if (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", function () {
        if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
      });
    }
  }

  function messageFor(input) {
    if (input.name === "nimi" && !input.value.trim()) return "Kerro nimesi.";
    if (input.name === "yritys" && !input.value.trim()) return "Kerro yrityksesi nimi.";
    if (input.name === "puhelin") {
      var raw = input.value.trim();
      var digits = raw.replace(/\D/g, "");
      if (!raw) return "Kerro puhelinnumerosi.";
      if (/[^0-9+\s().-]/.test(raw) || digits.length < 6 || digits.length > 15) return "Tarkista puhelinnumero.";
      return "";
    }
    if (input.name === "email" && (input.validity.valueMissing || input.validity.typeMismatch || !input.value.trim())) {
      return "Tarkista sähköpostiosoite.";
    }
    return "";
  }

  function showFieldError(input, message) {
    var field = input.closest(".field");
    if (!field) return;
    var error = field.querySelector(".field-error");
    if (message) {
      input.setAttribute("aria-invalid", "true");
      field.classList.add("is-invalid");
      if (error) {
        error.hidden = false;
        error.textContent = message;
      }
    } else {
      input.removeAttribute("aria-invalid");
      field.classList.remove("is-invalid");
      if (error) {
        error.hidden = true;
        error.textContent = "";
      }
    }
  }

  function showFormError(form, message) {
    var box = form.querySelector(".form-error");
    if (!box) return;
    if (message) {
      box.hidden = false;
      box.textContent = message;
    } else {
      box.hidden = true;
      box.textContent = "";
    }
  }

  function fillCampaignFields(form) {
    var consent = readConsent();
    var params = new URLSearchParams(location.search);
    function set(name, value) {
      var input = form.querySelector('[name="' + name + '"]');
      if (input) input.value = value || "";
    }
    ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "lahdesivu"].forEach(function (name) {
      set(name, "");
    });
    if (!consent) return;
    if (consent.marketing) {
      set("gclid", params.get("gclid"));
      set("gbraid", params.get("gbraid"));
      set("wbraid", params.get("wbraid"));
    }
    if (consent.analytics || consent.marketing) {
      set("utm_source", params.get("utm_source"));
      set("utm_medium", params.get("utm_medium"));
      set("utm_campaign", params.get("utm_campaign"));
      var page = location.pathname;
      if (consent.marketing && location.search) page += location.search;
      set("lahdesivu", page);
    }
  }

  function setupForm() {
    var form = document.querySelector('form[name="kartoitus"]');
    if (!form) return;
    var started = Date.now();
    var button = form.querySelector('[type="submit"]');
    var message = form.querySelector("[name=viesti]");
    var counter = document.getElementById("viesti-count");

    function refreshCount() {
      if (message && counter) counter.textContent = message.value.length + " / 500";
    }
    refreshCount();
    if (message) message.addEventListener("input", refreshCount);

    form.querySelectorAll("input, select, textarea").forEach(function (input) {
      input.addEventListener("input", function () {
        showFieldError(input, "");
        showFormError(form, "");
      });
    });

    if (button) {
      button.addEventListener("click", function () {
        delete form.dataset.focusedInvalid;
      });
    }

    form.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && event.target && event.target.tagName !== "TEXTAREA") {
        delete form.dataset.focusedInvalid;
      }
    });

    form.addEventListener("invalid", function (event) {
      var input = event.target;
      if (!input || !input.name) return;
      event.preventDefault();
      showFieldError(input, messageFor(input));
      if (!form.dataset.focusedInvalid) {
        form.dataset.focusedInvalid = "1";
        input.focus();
      }
    }, true);

    form.addEventListener("submit", function (event) {
      delete form.dataset.focusedInvalid;
      var fields = form.querySelectorAll("input, select, textarea");
      var invalid = false;
      fields.forEach(function (input) {
        if (!input.name || input.name === "bot-field" || input.type === "hidden") return;
        var msg = messageFor(input);
        if (msg) {
          showFieldError(input, msg);
          if (!invalid) {
            invalid = true;
            input.focus();
          }
        }
      });
      if (invalid || !form.checkValidity()) {
        event.preventDefault();
        return;
      }

      var bot = form.querySelector('[name="bot-field"]');
      if (bot && bot.value) {
        event.preventDefault();
        showFormError(form, "Lähetys ei onnistunut. Yritä uudelleen tai lähetä sähköposti: henri@katteenkasvattajat.fi");
        return;
      }
      if (Date.now() - started < MIN_FILL_MS) {
        event.preventDefault();
        showFormError(form, "Lähetys ei onnistunut. Odota hetki ja yritä uudelleen tai lähetä sähköposti: henri@katteenkasvattajat.fi");
        return;
      }

      showFormError(form, "");
      fillCampaignFields(form);

      var phone = form.querySelector('[name="puhelin"]');
      try {
        if (phone && phone.value.trim()) sessionStorage.setItem(PHONE_FLAG, "1");
        else sessionStorage.removeItem(PHONE_FLAG);
      } catch (err) {
        /* Ignore storage failures. The request can still be sent. */
      }

      if (button) {
        window.setTimeout(function () {
          button.disabled = true;
          button.textContent = "Lähetetään...";
        }, 0);
      }
    });
  }

  function setupThanks() {
    if (document.body.getAttribute("data-page") !== "kiitos") return;
    track("generate_lead", { method: "kartoitus" });
    var note = document.getElementById("kiitos-soitto");
    try {
      if (note && sessionStorage.getItem(PHONE_FLAG) === "1") {
        note.hidden = false;
        sessionStorage.removeItem(PHONE_FLAG);
      }
    } catch (err) {
      /* The thank-you page still confirms the request. */
    }
  }

  document.addEventListener("click", function (event) {
    var el = event.target.closest("[data-track]");
    if (!el) return;
    track(el.getAttribute("data-track"), {
      label: (el.textContent || "").replace(/\s+/g, " ").trim()
    });
  });

  function setupCalculator() {
    var root = document.getElementById("myyntilaskuri");
    if (!root) return;

    var fields = {
      tarjouksia: document.getElementById("tarjouksia"),
      arvo: document.getElementById("kaupan-arvo"),
      nykyinen: document.getElementById("kauppaprosentti"),
      parannus: document.getElementById("parannus"),
      kate: document.getElementById("myyntikate")
    };
    var outKk = document.getElementById("lisamyynti-kk");
    var outVuosi = document.getElementById("lisamyynti-vuosi");
    var outKate = document.getElementById("lisakate-vuosi");

    function num(input, max) {
      var raw = String(input.value).trim().replace(",", ".");
      var value = raw === "" ? 0 : Number(raw);
      if (!isFinite(value) || value < 0) value = 0;
      if (typeof max === "number") value = Math.min(value, max);
      return value;
    }

    function euro(amount) {
      var rounded = Math.round(amount);
      if (!isFinite(rounded) || rounded < 0) rounded = 0;
      var formatted = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 0 }).format(rounded);
      return formatted.replace(/[\u00A0\u202F]/g, " ") + " €";
    }

    function render() {
      var tarjouksia = num(fields.tarjouksia);
      var arvo = num(fields.arvo);
      var nykyinen = num(fields.nykyinen, 100);
      var parannus = num(fields.parannus, 100);
      var kate = num(fields.kate, 100);
      var room = Math.max(0, 100 - nykyinen);
      var effective = Math.min(parannus, room);
      var kk = tarjouksia * (effective / 100) * arvo;
      var vuosi = kk * 12;
      var kateVuosi = vuosi * (kate / 100);
      outKk.textContent = euro(kk) + " / kk";
      outVuosi.textContent = euro(vuosi) + " / vuosi";
      outKate.textContent = euro(kateVuosi) + " / vuosi";
    }

    root.addEventListener("input", render);
    root.addEventListener("change", render);
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupNav();
    setupConsent();
    setupForm();
    setupThanks();
    setupCalculator();
  });
})();
