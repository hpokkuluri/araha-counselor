import { h } from "./dom.js";
import { navigate } from "./nav.js";
import { newTag } from "./newtag.js";

/** Newest first. id is compared with the last-seen release saved on this device. */
export const RELEASES = [
  {
    id: "2026-12-04",
    title: "Safety, consent, and Terms",
    items: [
      { text: "Crisis help now appears in chat only when a message sounds like distress, with 988 and 911 options.", href: "/chat" },
      { text: "Academic honesty reminders on Study, Test prep, and Photo, and the AI refuses live-exam help.", href: "/study" },
      { text: "Sign-up asks for age and agreement to the Terms, Privacy Policy, and academic honesty promise.", href: "/terms" },
      { text: "Full Terms of Use and Privacy Policy pages, also linked from More.", href: "/privacy", tag: "terms" },
      { text: "Automatic plan: once your profile has enough details, your college or career plan builds itself. If your profile changes, you'll be asked whether to refresh it.", href: "/college-plan", tag: "auto-plan" },
      { text: "Adult polish: quick setup asks Student or Adult first, tabs and menu use adult labels, and the application preview becomes a résumé-style preview.", href: "/profile", tag: "adult-polish" },
    ],
  },
  {
    id: "2026-11-23",
    title: "Smarter retry when Google's AI is busy",
    items: [
      { text: "Test prep retries automatically and switches to a backup model when Google's AI is busy.", href: "/tests" },
    ],
  },
  {
    id: "2026-11-14",
    title: "College plan, application preview, adult mode",
    items: [
      { text: "Your college plan: strengths, growth areas, a suggested college list, and a semester plan.", href: "/college-plan", tag: "college-plan" },
      { text: "Preview my application: see your application as a finished page.", href: "/application", tag: "app-preview" },
      { text: "Adult counselor mode: pick Student or Adult (18+) on My Profile.", href: "/profile", tag: "adult-mode" },
    ],
  },
];

const KEY = "araha-last-seen-release";
export const CURRENT_RELEASE = RELEASES[0].id;

function lastSeen() {
  try { return localStorage.getItem(KEY) || ""; } catch { return ""; }
}
export function markReleaseSeen() {
  try { localStorage.setItem(KEY, CURRENT_RELEASE); } catch { /* private mode */ }
}

export function unseenReleases() {
  const seen = lastSeen();
  if (seen === CURRENT_RELEASE) return [];
  const index = RELEASES.findIndex((r) => r.id === seen);
  // Unknown or never seen: show only the newest release so long-time users aren't flooded.
  return index === -1 ? RELEASES.slice(0, 1) : RELEASES.slice(0, index);
}

function releaseBlock(release, onJump) {
  return h("div", { class: "stack", style: "gap:8px" }, [
    h("h3", { style: "margin:6px 0 0" }, [`${release.title} `, h("small", { class: "hint" }, release.id)]),
    ...release.items.map((item) => h("div", { style: "display:flex;justify-content:space-between;gap:10px;align-items:center" }, [
      h("span", {}, [item.text, item.tag ? newTag(item.tag) : null]),
      item.href ? h("button", { type: "button", class: "btn ghost", style: "flex:none;padding:6px 10px", onClick: () => { onJump?.(); navigate(item.href); } }, "Open") : null,
    ])),
  ]);
}

export function whatsNewCard() {
  const releases = unseenReleases();
  if (!releases.length) return null;
  const card = h("section", { class: "card stack", "data-testid": "whats-new", style: { borderLeft: "4px solid var(--gold)" } }, [
    h("h2", {}, ["✨ What's new", newTag("whats-new")]),
    ...releases.map((r) => releaseBlock(r, markReleaseSeen)),
    h("button", { type: "button", class: "btn primary", "data-testid": "whats-new-dismiss", onClick: () => { markReleaseSeen(); card.remove(); } }, "Got it"),
  ]);
  return card;
}

export function whatsNewHistory() {
  return h("section", { class: "card stack", "data-testid": "whats-new-history" }, [
    h("h2", {}, "What's new history"),
    ...RELEASES.map((r) => releaseBlock(r)),
  ]);
}
