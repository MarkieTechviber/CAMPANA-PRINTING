import { AppState } from "./types";
import { createInitialState } from "./data";

const STORAGE_KEY = "campanas-printing-portal-state";

export function loadState(): AppState {
  const saved = window.localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return createInitialState();
  }

  try {
    return JSON.parse(saved) as AppState;
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  window.localStorage.removeItem(STORAGE_KEY);
}
