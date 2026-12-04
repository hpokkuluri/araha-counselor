import { h } from "./dom.js";

const DISTRESS = [
  /\bsuicid/i,
  /\bkill(ing)?\s+myself\b/i,
  /\b(end|ending|take|taking)\s+(my|my own)\s+life\b/i,
  /\b(want|wanna|wish|wishing)\s+(to|i)\s+(die|be dead|disappear forever|not exist)\b/i,
  /\bi\s+(don'?t|do not)\s+want\s+to\s+(live|be alive|exist)\b/i,
  /\bself[\s-]?harm/i,
  /\b(hurt|harm|cut|cutting)\s+myself\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\bno reason to (live|go on)\b/i,
  /\bcan'?t go on\b/i,
  /\bhopeless\b/i,
  /\bgive up on (life|everything)\b/i,
  /\b(being|been|i'?m)\s+abused\b/i,
  /\bnot safe at home\b/i,
];

export function isDistress(text) {
  const value = String(text || "");
  return DISTRESS.some((re) => re.test(value));
}

export function crisisCard() {
  return h("section", { class: "card stack crisis-card", role: "status", "data-testid": "crisis-card" }, [
    h("h3", {}, "You matter. You don't have to handle this alone."),
    h("p", {}, "It sounds like things may be really hard right now. Please talk to someone you trust, like a parent, another trusted adult, or a school counselor. Trained people want to listen, any time of day."),
    h("div", { class: "composer-tools" }, [
      h("a", { class: "btn primary", href: "tel:988" }, "Call 988"),
      h("a", { class: "btn primary", href: "sms:988" }, "Text 988"),
      h("a", { class: "btn ghost", href: "tel:911" }, "Call 911 (emergency)"),
    ]),
    h("p", { class: "hint" }, "In the US, 988 is the Suicide & Crisis Lifeline, free and open 24/7. If you or someone else is in immediate danger, call 911."),
  ]);
}
