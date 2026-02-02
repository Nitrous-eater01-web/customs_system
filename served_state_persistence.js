const KEY_FILTERS = "vince_filters_v1";
const KEY_LAYOUT = "vince_layout_v1";

export function saveFiltersState(state) {
  localStorage.setItem(KEY_FILTERS, JSON.stringify(state));
}

export function loadFiltersState() {
  try {
    return JSON.parse(localStorage.getItem(KEY_FILTERS) || "{}");
  } catch {
    return {};
  }
}

export function saveLayoutState(state) {
  localStorage.setItem(KEY_LAYOUT, JSON.stringify(state));
}

export function loadLayoutState() {
  try {
    return JSON.parse(localStorage.getItem(KEY_LAYOUT) || "{}");
  } catch {
    return {};
  }
}
