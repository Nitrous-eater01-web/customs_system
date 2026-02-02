import { loadLayoutState, saveLayoutState } from "./state_persistence.js";

let dragPanel = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

export function initLayoutSystem() {
  const panels = document.querySelectorAll(".panel");
  const saved = loadLayoutState() || {};

  panels.forEach((p, idx) => {
    const id = p.id || `panel-${idx}`;
    p.id = id;
    p.style.position = "relative";

    const header = p.querySelector("h2");
    if (header) {
      header.style.cursor = "move";
      header.addEventListener("mousedown", (e) => startDrag(e, p));
    }

    const handle = document.createElement("div");
    handle.className = "resize-handle";
    handle.addEventListener("mousedown", (e) => startResize(e, p));
    p.appendChild(handle);

    if (saved[id]) {
      const s = saved[id];
      if (s.left !== null) p.style.left = s.left;
      if (s.top !== null) p.style.top = s.top;
      if (s.width !== null) p.style.width = s.width;
      if (s.height !== null) p.style.height = s.height;
      p.style.position = "absolute";
    }
  });

  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mouseup", onMouseUp);
}

function startDrag(e, panel) {
  dragPanel = { el: panel, mode: "move" };
  const rect = panel.getBoundingClientRect();
  dragOffsetX = e.clientX - rect.left;
  dragOffsetY = e.clientY - rect.top;
  panel.style.position = "absolute";
}

function startResize(e, panel) {
  dragPanel = {
    el: panel,
    mode: "resize",
    startX: e.clientX,
    startY: e.clientY,
    startW: panel.offsetWidth,
    startH: panel.offsetHeight,
  };
  e.stopPropagation();
}

function onMouseMove(e) {
  if (!dragPanel) return;
  const p = dragPanel.el;

  if (dragPanel.mode === "move") {
    p.style.left = `${e.clientX - dragOffsetX}px`;
    p.style.top = `${e.clientY - dragOffsetY}px`;
  } else if (dragPanel.mode === "resize") {
    const dx = e.clientX - dragPanel.startX;
    const dy = e.clientY - dragPanel.startY;
    p.style.width = `${dragPanel.startW + dx}px`;
    p.style.height = `${dragPanel.startH + dy}px`;
  }
}

function onMouseUp() {
  if (!dragPanel) return;
  persistLayout();
  dragPanel = null;
}

function persistLayout() {
  const panels = document.querySelectorAll(".panel");
  const state = {};

  panels.forEach((p) => {
    state[p.id] = {
      left: p.style.left || null,
      top: p.style.top || null,
      width: p.style.width || null,
      height: p.style.height || null,
    };
  });

  saveLayoutState(state);
}
