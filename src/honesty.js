import { h } from "./dom.js";

export function honestyBanner() {
  return h("section", { class: "card honesty", role: "note", "data-testid": "honesty-banner" }, [
    h("b", {}, "📚 Academic honesty"),
    h("span", {}, "ARAHA is for learning and practice. Never use it to cheat or copy during exams, tests, quizzes, or graded work. ARAHA will teach you the method rather than give answers to graded work."),
  ]);
}
