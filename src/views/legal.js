import { h } from "../dom.js";
import { shell } from "../shell.js";
import { PRIVACY, TERMS, LEGAL_UPDATED } from "../legal.js";

export function mountLegal(root, kind, { back = "/settings" } = {}) {
  const privacy = kind === "privacy";
  const view = shell(root, { title: privacy ? "Privacy Policy" : "Terms of Use", tab: "more", back });
  const sections = privacy ? PRIVACY : TERMS;
  view.content.append(
    h("article", { class: "legal-doc stack", "data-testid": privacy ? "privacy-doc" : "terms-doc" }, [
      h("h1", { class: "display small" }, privacy ? ["Privacy ", h("em", {}, "Policy")] : ["Terms of ", h("em", {}, "Use")]),
      h("p", { class: "hint" }, `ARAHA Counselor by Arahasoft · Last updated ${LEGAL_UPDATED}`),
      ...sections.flatMap(([title, paragraphs], index) => [
        h("h2", {}, `${index + 1}. ${title}`),
        ...paragraphs.map((text) => h("p", {}, text)),
      ]),
    ]),
  );
  return { unmount: view.destroy };
}
