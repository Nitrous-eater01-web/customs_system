//// START FALLBACK app.js ////

// Emergency fallback app.js — minimal runtime shim
// Purpose: restore panel wiring and prevent ReferenceErrors while real app.js is fixed.
// This file is intentionally small and safe. Restore original from ui/app.js.bak when ready.

(function () {
  // ui/app.js (module)

  // Core panel switching
  export function showPanel(id) {
    const panels = document.querySelectorAll(".cc-panel");
    panels.forEach((p) => {
      p.classList.add("cc-panel--hidden");
      p.classList.remove("cc-panel--active");
    });

    const target = document.getElementById(id);
    if (target) {
      target.classList.remove("cc-panel--hidden");
      target.classList.add("cc-panel--active");
    }

    // update nav active state
    document.querySelectorAll(".cc-nav-item").forEach((btn) => {
      btn.classList.toggle("cc-nav-item--active", btn.dataset.panel === id);
    });
  }

  // Agent stubs (safe defaults)
  export function startAgentStatusStream() {
    const log = document.getElementById("agent-status-log");
    if (log) {
      log.textContent += "\n[stub] startAgentStatusStream called";
    }
    console.log("[stub] startAgentStatusStream called");
  }

  export function stopAgentStatusStream() {
    const log = document.getElementById("agent-status-log");
    if (log) {
      log.textContent += "\n[stub] stopAgentStatusStream called";
    }
    console.log("[stub] stopAgentStatusStream called");
  }

  export function clearAgentStatusLog() {
    const log = document.getElementById("agent-status-log");
    if (log) {
      log.textContent = "";
    }
    console.log("[stub] clearAgentStatusLog called");
  }

  // Wiring
  function attachWiring() {
    // nav items
    document.querySelectorAll(".cc-nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.panel;
        if (id) showPanel(id);
      });
    });

    // dashboard cards
    document.querySelectorAll(".cc-card[data-panel]").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.dataset.panel;
        if (id) showPanel(id);
      });
    });

    // initial state
    showPanel("home-panel");
  }

  // expose globally for inline testing if needed
  window.showPanel = showPanel;
  window.startAgentStatusStream = startAgentStatusStream;
  window.stopAgentStatusStream = stopAgentStatusStream;
  window.clearAgentStatusLog = clearAgentStatusLog;

  document.addEventListener("DOMContentLoaded", attachCardWiring);
