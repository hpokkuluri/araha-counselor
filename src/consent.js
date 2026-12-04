import { LEGAL_VERSION } from "./legal.js";

export function needsConsent(data) {
  const c = data?.consent;
  return !(c && c.version === LEGAL_VERSION && c.terms && c.privacy && c.honesty);
}

export function makeConsent({ ageGroup = "", parent = false } = {}) {
  return { version: LEGAL_VERSION, terms: true, privacy: true, honesty: true, parent: Boolean(parent), ageGroup, at: new Date().toISOString() };
}

const PENDING = "araha-pending-consent";
export function rememberPending(consent) {
  try { sessionStorage.setItem(PENDING, JSON.stringify(consent)); localStorage.setItem(PENDING, JSON.stringify(consent)); } catch { /* ignore */ }
}
export function takePending() {
  try {
    const raw = sessionStorage.getItem(PENDING) || localStorage.getItem(PENDING);
    sessionStorage.removeItem(PENDING);
    localStorage.removeItem(PENDING);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
