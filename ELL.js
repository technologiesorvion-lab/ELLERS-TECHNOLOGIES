/* ==========================================================================
   ELLERS TECHNOLOGIES — Shared Application Script
   File: script.js
   Notes: Vanilla ES2015+. Zero dependencies. Fully guarded so it can be
          included on every page without throwing if elements are absent.
   ========================================================================== */

(function () {
  "use strict";

  /* Mark the document so progressive-enhancement CSS (reveal animations)
     can safely apply. All feature blocks below are individually guarded. */
  document.documentElement.classList.add("js");

  /* ========================================================================
     1. MOBILE NAVIGATION — bulletproof hamburger
     ======================================================================== */
  var header = document.querySelector(".site-header");
  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("nav-menu");

  if (navToggle && navMenu) {
    var openMenu = function () {
      navToggle.classList.add("active");
      navMenu.classList.add("active");
      navToggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    };

    var closeMenu = function () {
      navToggle.classList.remove("active");
      navMenu.classList.remove("active");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    navToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      if (navMenu.classList.contains("active")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    /* (a) Close when any navigation link is activated */
    var menuLinks = navMenu.querySelectorAll("a");
    for (var i = 0; i < menuLinks.length; i++) {
      menuLinks[i].addEventListener("click", closeMenu);
    }

    /* (b) Close when clicking outside the header */
    document.addEventListener("click", function (event) {
      if (!navMenu.classList.contains("active")) {
        return;
      }
      if (header && header.contains(event.target)) {
        return;
      }
      closeMenu();
    });

    /* (c) Close when resizing above the 860px breakpoint */
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (resizeTimer) {
        clearTimeout(resizeTimer);
      }
      resizeTimer = setTimeout(function () {
        if (window.innerWidth > 860) {
          closeMenu();
        }
      }, 120);
    });

    /* Bonus: Escape key closes the drawer */
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navMenu.classList.contains("active")) {
        closeMenu();
      }
    });
  }

  /* ========================================================================
     2. AUTOMATIC ACTIVE PAGE INDICATOR
     ======================================================================== */
  (function highlightActivePage() {
    var currentPage = window.location.pathname.split("/").pop();
    if (!currentPage) {
      currentPage = "index.html";
    }
    currentPage = currentPage.toLowerCase();

    var links = document.querySelectorAll(".nav-link");
    for (var i = 0; i < links.length; i++) {
      var rawHref = links[i].getAttribute("href") || "";
      var href = rawHref.split("?")[0].split("#")[0].split("/").pop().toLowerCase();
      if (!href) {
        continue;
      }
      if (href === currentPage) {
        links[i].classList.add("active");
        links[i].setAttribute("aria-current", "page");
      }
    }
  })();

  /* ========================================================================
     3. STICKY HEADER SHADOW ON SCROLL
     ======================================================================== */
  if (header) {
    var applyScrollState = function () {
      if (window.scrollY > 8) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    };
    applyScrollState();
    window.addEventListener("scroll", applyScrollState, { passive: true });
  }

  /* ========================================================================
     4. EXAM INTEGRITY SIMULATOR (products.html)
     ======================================================================== */
  var simulator = document.getElementById("examSimulator");

  if (simulator) {
    var timerEl = document.getElementById("simTimer");
    var stateEl = document.getElementById("simState");
    var switchEl = document.getElementById("simSwitches");
    var integrityEl = document.getElementById("simIntegrity");
    var logEl = document.getElementById("simLog");
    var startBtn = document.getElementById("simStart");
    var resetBtn = document.getElementById("simReset");
    var optionsEl = document.getElementById("simOptions");

    var TOTAL_SECONDS = 300; /* 5 minutes */
    var remaining = TOTAL_SECONDS;
    var intervalId = null;
    var isRunning = false;
    var isFinished = false;
    var tabSwitches = 0;
    var integrityScore = 100;
    var wasHidden = false;

    var pad = function (num) {
      return num < 10 ? "0" + num : String(num);
    };

    var formatTime = function (totalSeconds) {
      var safe = Math.max(0, totalSeconds);
      return pad(Math.floor(safe / 60)) + ":" + pad(safe % 60);
    };

    var paintSimulator = function () {
      if (timerEl) {
        timerEl.textContent = formatTime(remaining);
        if (remaining <= 60 && remaining > 0 && isRunning) {
          timerEl.classList.add("warning");
        } else {
          timerEl.classList.remove("warning");
        }
      }
      if (switchEl) {
        switchEl.textContent = String(tabSwitches);
      }
      if (integrityEl) {
        integrityEl.textContent = integrityScore + "%";
      }
      if (stateEl) {
        if (isFinished) {
          stateEl.textContent = "Submitted";
        } else if (isRunning) {
          stateEl.textContent = "Live";
        } else if (remaining < TOTAL_SECONDS) {
          stateEl.textContent = "Paused";
        } else {
          stateEl.textContent = "Idle";
        }
      }
    };

    var writeLog = function (message, kind) {
      if (!logEl) {
        return;
      }
      var entry = document.createElement("div");
      entry.className = "log-item" + (kind ? " " + kind : "");

      var stamp = new Date().toLocaleTimeString([], { hour12: false });
      entry.textContent = "[" + stamp + "] " + message;

      logEl.appendChild(entry);

      /* Keep the audit trail readable — retain the latest 14 entries */
      var entries = logEl.querySelectorAll(".log-item");
      if (entries.length > 14) {
        logEl.removeChild(entries[0]);
      }

      logEl.scrollTop = logEl.scrollHeight;
    };

    var stopClock = function () {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      isRunning = false;
    };

    var handleTick = function () {
      remaining -= 1;

      if (remaining <= 0) {
        remaining = 0;
        stopClock();
        isFinished = true;
        writeLog("Time expired — answer sheet auto-submitted securely.", "warn");
        if (startBtn) {
          startBtn.textContent = "Test Submitted";
          startBtn.disabled = true;
        }
      }

      paintSimulator();
    };

    var startClock = function () {
      if (isRunning || isFinished) {
        return;
      }
      isRunning = true;
      intervalId = setInterval(handleTick, 1000);
      writeLog("Secure session started. Browser lockdown engaged.", "ok");
      if (startBtn) {
        startBtn.textContent = "Pause Test";
      }
      paintSimulator();
    };

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (isFinished) {
          return;
        }
        if (isRunning) {
          stopClock();
          writeLog("Session paused by candidate.", "");
          startBtn.textContent = "Resume Test";
          paintSimulator();
        } else {
          startClock();
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        stopClock();
        remaining = TOTAL_SECONDS;
        tabSwitches = 0;
        integrityScore = 100;
        isFinished = false;
        wasHidden = false;

        if (logEl) {
          var oldEntries = logEl.querySelectorAll(".log-item");
          for (var j = 0; j < oldEntries.length; j++) {
            logEl.removeChild(oldEntries[j]);
          }
        }

        if (optionsEl) {
          var opts = optionsEl.querySelectorAll(".sim-option");
          for (var k = 0; k < opts.length; k++) {
            opts[k].classList.remove("selected");
          }
        }

        if (startBtn) {
          startBtn.textContent = "Start Test";
          startBtn.disabled = false;
        }

        paintSimulator();
        writeLog("Simulator reset. Ready for a fresh attempt.", "");
      });
    }

    /* Real browser tab-switch detection */
    document.addEventListener("visibilitychange", function () {
      if (isFinished) {
        return;
      }

      if (document.visibilityState === "hidden") {
        wasHidden = true;
        if (isRunning) {
          tabSwitches += 1;
          integrityScore = Math.max(0, integrityScore - 15);
          writeLog("Tab switch detected — malpractice flag recorded.", "warn");
          paintSimulator();
        }
      } else if (wasHidden) {
        wasHidden = false;
        if (isRunning) {
          writeLog("Candidate returned to the exam window.", "");
          paintSimulator();
        }
      }
    });

    /* Answer selection (auto-save feedback) */
    if (optionsEl) {
      optionsEl.addEventListener("click", function (event) {
        var target = event.target;
        while (target && target !== optionsEl) {
          if (target.classList && target.classList.contains("sim-option")) {
            break;
          }
          target = target.parentNode;
        }
        if (!target || target === optionsEl) {
          return;
        }

        var allOptions = optionsEl.querySelectorAll(".sim-option");
        for (var m = 0; m < allOptions.length; m++) {
          allOptions[m].classList.remove("selected");
        }
        target.classList.add("selected");

        var label = target.getAttribute("data-option") || "";
        writeLog("Option " + label + " recorded & auto-saved to server.", "ok");
      });
    }

    paintSimulator();
    writeLog("Integrity engine armed. Start the test to begin monitoring.", "ok");
  }

  /* ========================================================================
     5. PLAN PRE-SELECTION (services.html -> contact.html?plan=...)
     ======================================================================== */
  var planSelect = document.getElementById("interestedService");

  if (planSelect) {
    (function applyPlanFromQuery() {
      var params;
      try {
        params = new URLSearchParams(window.location.search);
      } catch (err) {
        return;
      }

      var rawPlan = params.get("plan");
      if (!rawPlan) {
        return;
      }

      var target = rawPlan.replace(/\+/g, " ").trim().toLowerCase();
      if (!target) {
        return;
      }

      var optionList = Array.prototype.slice.call(planSelect.options);
      var exactMatch = null;
      var looseMatch = null;

      for (var i = 0; i < optionList.length; i++) {
        var opt = optionList[i];
        var value = (opt.value || "").trim().toLowerCase();
        var text = (opt.textContent || "").trim().toLowerCase();
        if (!value) {
          continue;
        }
        if (value === target || text === target) {
          exactMatch = opt;
          break;
        }
        if (!looseMatch && (value.indexOf(target) !== -1 || target.indexOf(value) !== -1)) {
          looseMatch = opt;
        }
      }

      var chosen = exactMatch || looseMatch;
      if (chosen) {
        planSelect.value = chosen.value;
        planSelect.setAttribute("data-prefilled", "true");
      }
    })();
  }

  /* ========================================================================
     6. FORMSPREE AJAX SUBMISSION (contact.html)
     ======================================================================== */
  var contactForm = document.getElementById("contactForm");

  if (contactForm) {
    var formStatus = document.getElementById("formStatus");

    var showFormStatus = function (message, type) {
      if (!formStatus) {
        return;
      }
      /* XSS-safe: textContent only, never innerHTML */
      formStatus.textContent = message;
      formStatus.className = "form-status " + type;
      if (typeof formStatus.scrollIntoView === "function") {
        formStatus.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    };

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var submitBtn = contactForm.querySelector('[type="submit"]');
      var originalLabel = submitBtn ? submitBtn.textContent : "";

      if (formStatus) {
        formStatus.className = "form-status";
        formStatus.textContent = "";
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending…";
      }

      fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          return response
            .json()
            .catch(function () {
              return null;
            })
            .then(function (data) {
              return { ok: response.ok, data: data };
            });
        })
        .then(function (result) {
          if (result.ok) {
            contactForm.reset();
            if (planSelect) {
              planSelect.value = "";
            }
            showFormStatus(
              "Thank you! Your enquiry has reached ELLERS TECHNOLOGIES. Our team will respond within 24 hours.",
              "success"
            );
          } else {
            var detail =
              result.data &&
              result.data.errors &&
              result.data.errors.length
                ? result.data.errors
                    .map(function (item) {
                      return item.message;
                    })
                    .join(" ")
                : "Submission failed. Please email us at technologiesorvion@gmail.com or message us on WhatsApp.";
            showFormStatus(detail, "error");
          }
        })
        .catch(function () {
          showFormStatus(
            "Network error. Please check your connection, or reach us directly on WhatsApp at +91 9550163488.",
            "error"
          );
        })
        .then(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalLabel || "Send Message";
          }
        });
    });
  }

  /* ========================================================================
     7. POLICY MODALS (footer)
     ======================================================================== */
  var modalOverlays = document.querySelectorAll(".modal-overlay");

  var openModal = function (overlay) {
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    var closeBtn = overlay.querySelector(".modal-close");
    if (closeBtn && typeof closeBtn.focus === "function") {
      closeBtn.focus();
    }
  };

  var closeModal = function (overlay) {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  };

  if (modalOverlays.length) {
    var modalTriggers = document.querySelectorAll("[data-modal]");
    for (var t = 0; t < modalTriggers.length; t++) {
      modalTriggers[t].addEventListener("click", function (event) {
        event.preventDefault();
        var targetId = this.getAttribute("data-modal");
        var overlay = targetId ? document.getElementById(targetId) : null;
        if (overlay) {
          openModal(overlay);
        }
      });
    }

    for (var o = 0; o < modalOverlays.length; o++) {
      modalOverlays[o].addEventListener("click", function (event) {
        var clickedBackdrop = event.target === this;
        var clickedClose =
          event.target.closest && event.target.closest("[data-close-modal]");
        if (clickedBackdrop || clickedClose) {
          closeModal(this);
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") {
        return;
      }
      var openOverlays = document.querySelectorAll(".modal-overlay.open");
      for (var p = 0; p < openOverlays.length; p++) {
        closeModal(openOverlays[p]);
      }
    });
  }

  /* ========================================================================
     8. SCROLL REVEAL ANIMATIONS (progressive enhancement)
     ======================================================================== */
  var revealElements = document.querySelectorAll(".reveal");

  if (revealElements.length) {
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
      );

      for (var r = 0; r < revealElements.length; r++) {
        observer.observe(revealElements[r]);
      }
    } else {
      for (var s = 0; s < revealElements.length; s++) {
        revealElements[s].classList.add("is-visible");
      }
    }
  }
})();
document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("nav-menu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.toggle("active");
      navToggle.classList.toggle("active", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    // Close menu when any link inside nav-menu is clicked
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("active");
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });

    // Close menu if user taps outside
    document.addEventListener("click", (e) => {
      if (
        navMenu.classList.contains("active") &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        navMenu.classList.remove("active");
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    });

    // Reset if resized back to desktop
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && navMenu.classList.contains("active")) {
        navMenu.classList.remove("active");
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    });
  }
});
