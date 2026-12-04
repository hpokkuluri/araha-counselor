import { isAdult } from "./data.js";

/** A short fingerprint of the profile facts a college/career plan depends on. */
export function profileSignature(data, inputs = {}) {
  const p = data.profile || {};
  const parts = isAdult(p)
    ? [p.kind, p.education, p.field, p.job, p.experience, p.skills, p.adultGoal, p.goals, p.workPref, p.budgetTime, p.interests]
    : [
      p.grade, p.gpa, p.gpaScale, p.gpaWeighted,
      (p.classes || []).map((c) => `${c.name}:${c.level}:${c.grade}`).join(","),
      (p.tests || []).map((t) => `${t.name}:${t.score}`).join(","),
      p.activities, p.sports, p.awards, p.interests, p.goals, p.goalChoice,
      ["9", "10", "11", "12"].map((y) => (data.plan?.[y] || []).map((c) => c.name).join(",")).join("|"),
      (data.testAttempts || []).slice(0, 5).map((a) => `${a.exam}:${a.correct}/${a.total}`).join(","),
    ];
  parts.push(inputs.dream || "", inputs.major || "", inputs.budget || "", inputs.location || "");
  const text = parts.map((v) => String(v || "").trim().toLowerCase()).join("¦");
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}

export function planIsStale(data) {
  const plan = data?.collegePlan;
  if (!plan || !plan.sig) return false;
  return plan.sig !== profileSignature(data, plan);
}
