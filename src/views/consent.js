import { h, field, select, toast } from "../dom.js";
import { session, update, signOut } from "../session.js";
import { makeConsent } from "../consent.js";
import { navigate, refresh } from "../nav.js";
import { brandName, companyRow } from "../brand.js";

export function consentChecks({ ageGroup = "" } = {}) {
  const box = (testid, text) => {
    const input = h("input", { type: "checkbox", "data-testid": testid });
    return { input, node: h("label", { class: "consent-box" }, [input, h("span", {}, text)]) };
  };
  const link = (label, path) => h("a", { href: `#${path}`, target: "_blank", rel: "noreferrer" }, label);
  const terms = box("consent-terms", ["I have read and agree to the ", link("Terms of Use", "/terms"), "."]);
  const privacy = box("consent-privacy", ["I have read and agree to the ", link("Privacy Policy", "/privacy"), "."]);
  const honesty = box("consent-honesty", "Academic honesty: I will never use ARAHA to cheat or copy during exams, tests, quizzes, or graded work, and I will not submit AI-written work as my own.");
  const age = select([["", "Select"], ["under13", "Under 13"], ["13-17", "13–17"], ["18+", "18 or older"]], ageGroup, { "data-testid": "consent-age" });
  const parent = box("consent-parent", "I am 13–17, and my parent or legal guardian has agreed that I can use ARAHA Counselor.");
  parent.node.hidden = true;
  const note = h("p", { class: "hint", hidden: true });
  age.addEventListener("change", () => {
    parent.node.hidden = age.value !== "13-17";
    note.hidden = age.value !== "under13";
    note.textContent = "Sorry, ARAHA Counselor is for people 13 and older.";
  });
  const node = h("div", { class: "stack consent-group", "data-testid": "consent-group" }, [
    field("How old are you?", age),
    note,
    parent.node,
    terms.node,
    privacy.node,
    honesty.node,
  ]);
  const check = () => {
    if (!age.value) return "Please tell us your age group.";
    if (age.value === "under13") return "ARAHA Counselor is for people 13 and older.";
    if (age.value === "13-17" && !parent.input.checked) return "Please confirm your parent or guardian has agreed.";
    if (!terms.input.checked) return "Please agree to the Terms of Use.";
    if (!privacy.input.checked) return "Please agree to the Privacy Policy.";
    if (!honesty.input.checked) return "Please agree to the academic honesty promise.";
    return "";
  };
  return { node, check, value: () => ({ ageGroup: age.value, parent: parent.input.checked }) };
}

export function mountConsentGate(root) {
  const page = h("div", { class: "auth" });
  root.append(page);
  const checks = consentChecks();
  const error = h("p", { class: "form-error", hidden: true });
  const form = h("form", { class: "card auth-card", "data-testid": "consent-gate" }, [
    h("h2", {}, "Before you continue"),
    h("p", { class: "hint" }, "We updated our Terms of Use, Privacy Policy, and academic honesty promise. Please review and accept them once."),
    checks.node,
    error,
    h("button", { class: "btn gold wide", type: "submit", "data-testid": "consent-accept" }, "Accept and continue"),
    h("button", { type: "button", class: "btn ghost", onClick: async () => { await signOut(); navigate("/login"); } }, "Sign out"),
  ]);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const problem = checks.check();
    if (problem) { error.hidden = false; error.textContent = problem; return; }
    update((data) => { data.consent = makeConsent(checks.value()); });
    toast("Thanks! You're all set.");
    refresh();
  });
  page.append(
    h("section", { class: "auth-hero" }, [companyRow(), brandName("lg")]),
    h("div", { class: "auth-body" }, form),
  );
  void session;
  return { unmount() {} };
}
