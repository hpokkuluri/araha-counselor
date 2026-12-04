import { ITERATIONS } from "./crypto.js";

export const LEVELS = ["Regular", "Honors", "AP", "IB", "Dual enrollment"];
export const AREAS = ["English", "Math", "Science", "Social studies", "World language", "Arts", "PE", "Elective", "Other"];
export const COURSE_STATUS = [["planned", "Planned"], ["current", "In progress"], ["done", "Completed"]];
export const COLLEGE_STATUS = [
  ["researching", "Researching"],
  ["visiting", "Planning to visit"],
  ["applying", "Applying"],
  ["applied", "Applied"],
  ["decided", "Decided"],
];
export const SCHOLARSHIP_STATUS = [
  ["interested", "Interested"],
  ["drafting", "Drafting"],
  ["submitted", "Submitted"],
  ["awarded", "Awarded"],
  ["closed", "Closed"],
];
export const DEADLINE_CATS = ["Test", "Application", "School event", "Scholarship", "Other"];
export const ESSAY_KINDS = [
  ["school", "School"],
  ["college", "College application"],
  ["scholarship", "Scholarship"],
  ["other", "Other"],
];
export const ADULT_GOALS = [
  ["", "Select a goal"],
  ["career-change", "Career change"],
  ["education", "Further education"],
  ["job-search", "Job search"],
  ["promotion", "Promotion"],
  ["other", "Other"],
];
export const EDUCATION_LEVELS = [
  ["", "Select"],
  ["high-school", "High school / GED"],
  ["some-college", "Some college"],
  ["associate", "Associate degree"],
  ["bachelor", "Bachelor's degree"],
  ["master", "Master's degree"],
  ["doctorate", "Doctorate / professional"],
];

export function isAdult(profile) {
  if (profile?.kind === "adult") return true;
  const year = Number(profile?.birthYear);
  return Boolean(year > 1900 && new Date().getFullYear() - year >= 18);
}

export const GOAL_CHOICES = [
  ["", "Select a direction"],
  ["undecided", "Undecided"],
  ["medicine", "Medicine"],
  ["engineering", "Engineering"],
  ["computing", "Computing"],
  ["business", "Business"],
  ["law", "Law"],
  ["arts", "Arts and design"],
  ["education", "Education"],
  ["science", "Science"],
  ["trades", "Trades and technical"],
  ["other", "Something else"],
];
export const GPA_SCALES = [["", "Scale not set"], ["4", "4.0"], ["5", "5.0"], ["100", "100-point"], ["other", "Other"]];
export const GPA_WEIGHT = [["", "Not set"], ["unweighted", "Unweighted"], ["weighted", "Weighted"]];
export const COLLEGE_BANDS = [
  ["unsure", "Not sure — my label"],
  ["reach", "Reach — my label"],
  ["target", "Target — my label"],
  ["likely", "Likely — my label"],
];
export const REC_STATUS = [["considering", "Might ask"], ["asked", "Asked"], ["confirmed", "They agreed"], ["sent", "They sent it"]];
export const RECOMMENDED_MODEL = "";

const LIMITS = { short: 160, mid: 400, long: 8000, list: 80, messages: 80 };

export function uid() {
  return crypto.randomUUID();
}

export function emptyData() {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: emptyProfile(),
    plan: { "9": [], "10": [], "11": [], "12": [] },
    colleges: [],
    careers: [],
    scholarships: [],
    deadlines: [],
    essays: [],
    subjects: [],
    counselorMessages: [],
    activity: [],
    checkins: [],
    recommendations: [],
    offerings: [],
    milestones: [],
    roadmap: "",
    summerPlan: "",
    testPlan: "",
    studyPlan: [],
    testAttempts: [],
    collegePlan: null,
    shareNote: "",
    parentPin: null,
    settings: { wifiOnly: true, modelId: "", modelPick: "auto", preferLocal: false },
    consent: null,
    createdAt: now,
    updatedAt: now,
  };
}

function emptyProfile() {
  return {
    name: "",
    kind: "student",
    birthYear: "",
    education: "",
    field: "",
    job: "",
    experience: "",
    skills: "",
    adultGoal: "",
    workPref: "",
    budgetTime: "",
    grade: "",
    school: "",
    town: "",
    region: "",
    zip: "",
    gpa: "",
    gpaScale: "",
    gpaWeighted: "",
    goalChoice: "",
    intakeDone: false,
    classes: [],
    tests: [],
    activities: "",
    sports: "",
    awards: "",
    interests: "",
    goals: "",
    counselorSummary: "",
    parent1Name: "",
    parent1Email: "",
    parent2Name: "",
    parent2Email: "",
  };
}

function str(value, max) {
  return String(value ?? "").slice(0, max);
}

function oneOf(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function list(value, map, max = LIMITS.list) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, max).map(map).filter(Boolean);
}

export function normalizeData(raw) {
  const base = emptyData();
  const d = raw && typeof raw === "object" ? raw : {};
  const profile = d.profile && typeof d.profile === "object" ? d.profile : {};
  const plan = d.plan && typeof d.plan === "object" ? d.plan : {};
  const settings = d.settings && typeof d.settings === "object" ? d.settings : {};
  const pin = d.parentPin && typeof d.parentPin === "object" ? d.parentPin : null;
  return {
    version: 1,
    profile: {
      name: str(profile.name, LIMITS.short),
      kind: profile.kind === "adult" ? "adult" : "student",
      birthYear: str(profile.birthYear, 4),
      education: str(profile.education, LIMITS.mid),
      field: str(profile.field, LIMITS.mid),
      job: str(profile.job, LIMITS.mid),
      experience: str(profile.experience, LIMITS.long),
      skills: str(profile.skills, LIMITS.long),
      adultGoal: str(profile.adultGoal, LIMITS.mid),
      workPref: str(profile.workPref, LIMITS.mid),
      budgetTime: str(profile.budgetTime, LIMITS.mid),

      grade: oneOf(String(profile.grade || ""), ["9", "10", "11", "12"], ""),
      school: str(profile.school, LIMITS.short),
      town: str(profile.town, LIMITS.short),
      region: str(profile.region, 40),
      zip: str(profile.zip, 10),
      gpa: str(profile.gpa, 40),
      gpaScale: oneOf(String(profile.gpaScale || ""), GPA_SCALES.map(([id]) => id), ""),
      gpaWeighted: oneOf(String(profile.gpaWeighted || ""), GPA_WEIGHT.map(([id]) => id), ""),
      goalChoice: oneOf(String(profile.goalChoice || ""), GOAL_CHOICES.map(([id]) => id), ""),
      intakeDone: Boolean(profile.intakeDone),
      classes: list(profile.classes, (row) => row && ({
        id: str(row.id, 80) || uid(),
        name: str(row.name, LIMITS.short),
        level: oneOf(row.level, LEVELS, "Regular"),
        grade: str(row.grade, 20),
      })),
      tests: list(profile.tests, (row) => row && ({
        id: str(row.id, 80) || uid(),
        name: str(row.name, LIMITS.short),
        score: str(row.score, 40),
        sections: str(row.sections, LIMITS.mid),
        date: str(row.date, 20),
      })),
      activities: str(profile.activities, LIMITS.long),
      sports: str(profile.sports, LIMITS.long),
      awards: str(profile.awards, LIMITS.long),
      interests: str(profile.interests, LIMITS.long),
      goals: str(profile.goals, LIMITS.long),
      counselorSummary: str(profile.counselorSummary, LIMITS.long),
      parent1Name: str(profile.parent1Name, LIMITS.short),
      parent1Email: str(profile.parent1Email, LIMITS.short),
      parent2Name: str(profile.parent2Name, LIMITS.short),
      parent2Email: str(profile.parent2Email, LIMITS.short),
    },
    plan: {
      "9": list(plan["9"], course),
      "10": list(plan["10"], course),
      "11": list(plan["11"], course),
      "12": list(plan["12"], course),
    },
    colleges: list(d.colleges, (row) => row && ({
      id: str(row.id, 80) || uid(),
      name: str(row.name, LIMITS.short),
      location: str(row.location, LIMITS.short),
      majors: str(row.majors, LIMITS.mid),
      status: oneOf(row.status, COLLEGE_STATUS.map(([id]) => id), "researching"),
      band: oneOf(row.band, COLLEGE_BANDS.map(([id]) => id), "unsure"),
      requirements: str(row.requirements, LIMITS.long),
      testPolicy: str(row.testPolicy, LIMITS.mid),
      deadline: str(row.deadline, 20),
      source: str(row.source, LIMITS.mid),
      lastChecked: str(row.lastChecked, 20),
      notes: str(row.notes, LIMITS.long),
    })),
    careers: list(d.careers, (row) => row && ({
      id: str(row.id, 80) || uid(),
      title: str(row.title, LIMITS.short),
      fit: str(row.fit, LIMITS.long),
      notes: str(row.notes, LIMITS.long),
    })),
    scholarships: list(d.scholarships, (row) => row && ({
      id: str(row.id, 80) || uid(),
      name: str(row.name, LIMITS.short),
      amount: str(row.amount, 40),
      deadline: str(row.deadline, 20),
      status: oneOf(row.status, SCHOLARSHIP_STATUS.map(([id]) => id), "interested"),
      notes: str(row.notes, LIMITS.long),
    })),
    deadlines: list(d.deadlines, (row) => row && ({
      id: str(row.id, 80) || uid(),
      title: str(row.title, LIMITS.short),
      date: str(row.date, 20),
      category: oneOf(row.category, DEADLINE_CATS, "Other"),
      notes: str(row.notes, LIMITS.long),
      done: Boolean(row.done),
      verified: Boolean(row.verified),
      source: str(row.source, LIMITS.mid),
    })),
    essays: list(d.essays, (row) => row && ({
      id: str(row.id, 80) || uid(),
      title: str(row.title, LIMITS.short),
      kind: oneOf(row.kind, ESSAY_KINDS.map(([id]) => id), "college"),
      prompt: str(row.prompt, LIMITS.long),
      brainstorm: str(row.brainstorm, LIMITS.long),
      outline: str(row.outline, LIMITS.long),
      draft: str(row.draft, 20000),
      feedback: str(row.feedback, 20000),
      interest: str(row.interest, 40),
      topic: str(row.topic, LIMITS.mid),
      answers: list(row.answers, (answer) => str(answer, LIMITS.long), 8),
      suggestion: str(row.suggestion, 4000),
      collegeName: str(row.collegeName, LIMITS.short),
      essayDeadline: str(row.essayDeadline, 20),
      versions: list(row.versions, (version) => version && ({
        id: str(version.id, 80) || uid(),
        at: str(version.at, 40),
        draft: str(version.draft, 20000),
        note: str(version.note, LIMITS.short),
      }), 12),
      updatedAt: str(row.updatedAt, 40),
    })),
    subjects: list(d.subjects, (row) => row && ({
      id: str(row.id, 80) || uid(),
      name: str(row.name, LIMITS.short),
      notes: str(row.notes, LIMITS.long),
      messages: list(row.messages, message, LIMITS.messages),
      cards: list(row.cards, (card) => card && ({
        id: str(card.id, 80) || uid(),
        front: str(card.front, LIMITS.mid),
        back: str(card.back, LIMITS.long),
      }), 80),
      quizzes: list(row.quizzes, (quiz) => quiz && quiz.prompt && ({
        id: str(quiz.id, 80) || uid(),
        topic: str(quiz.topic, LIMITS.short),
        prompt: str(quiz.prompt, 500),
        choices: list(quiz.choices, (choice) => str(choice, 300), 4),
        answer: Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < 4 ? quiz.answer : 0,
        explain: str(quiz.explain, LIMITS.long),
      }), 30),
      createdAt: str(row.createdAt, 40),
    })),
    counselorMessages: list(d.counselorMessages, message, LIMITS.messages),
    checkins: list(d.checkins, (row) => row && ({
      id: str(row.id, 80) || uid(),
      at: str(row.at, 40),
      note: str(row.note, LIMITS.long),
    }), 52),
    recommendations: list(d.recommendations, (row) => row && ({
      id: str(row.id, 80) || uid(),
      name: str(row.name, LIMITS.short),
      role: str(row.role, LIMITS.short),
      status: oneOf(row.status, REC_STATUS.map(([id]) => id), "considering"),
      notes: str(row.notes, LIMITS.long),
    })),
    offerings: list(d.offerings, (row) => row && ({
      id: str(row.id, 80) || uid(),
      name: str(row.name, LIMITS.short),
      level: oneOf(row.level, LEVELS, "Regular"),
      grades: str(row.grades, 40),
      notes: str(row.notes, LIMITS.mid),
    })),
    roadmap: str(d.roadmap, LIMITS.long),
    summerPlan: str(d.summerPlan, LIMITS.long),
    testPlan: str(d.testPlan, LIMITS.long),
    studyPlan: list(d.studyPlan, (item) => str(item, 200), 40),
    testAttempts: list(d.testAttempts, (row) => row && ({
      id: str(row.id, 80) || uid(),
      exam: str(row.exam, 40),
      at: str(row.at, 40),
      correct: Number(row.correct) || 0,
      total: Number(row.total) || 0,
      weak: list(row.weak, (item) => str(item, 80), 12),
    }), 40),
    milestones: list(d.milestones, (row) => row && ({
      id: str(row.id, 80) || uid(),
      title: str(row.title, LIMITS.mid),
      detail: str(row.detail, LIMITS.long),
      done: Boolean(row.done),
    }), 40),
    activity: list(d.activity, (row) => row && row.kind && ({
      id: str(row.id, 80) || uid(),
      at: str(row.at, 40),
      kind: str(row.kind, 40),
      label: str(row.label, 200),
    }), 300),
    collegePlan: d.collegePlan && typeof d.collegePlan === "object" && d.collegePlan.raw ? {
      v: Number(d.collegePlan.v) || 1,
      adult: Boolean(d.collegePlan.adult),
      mode: d.collegePlan.mode === "starter" ? "starter" : "full",
      sig: str(d.collegePlan.sig, 20),
      at: str(d.collegePlan.at, 40),
      raw: str(d.collegePlan.raw, 40000),
      dream: str(d.collegePlan.dream, LIMITS.short),
      budget: str(d.collegePlan.budget, LIMITS.short),
      location: str(d.collegePlan.location, LIMITS.short),
      major: str(d.collegePlan.major, LIMITS.short),
      done: list(d.collegePlan.done, (item) => str(item, 300), 200),
    } : null,
    shareNote: str(d.shareNote, 2000),
    parentPin: pin && pin.salt && pin.verifier ? {
      salt: str(pin.salt, 80),
      verifier: str(pin.verifier, 80),
      iterations: Number(pin.iterations) || 80000,
    } : null,
    settings: {
      wifiOnly: settings.wifiOnly !== false,
      modelId: str(settings.modelId, 120),
      modelPick: settings.modelPick === "user" ? "user" : "auto",
      preferLocal: settings.preferLocal === true,
    },
    consent: d.consent && typeof d.consent === "object" && d.consent.version ? {
      version: str(d.consent.version, 20),
      terms: Boolean(d.consent.terms),
      privacy: Boolean(d.consent.privacy),
      honesty: Boolean(d.consent.honesty),
      parent: Boolean(d.consent.parent),
      ageGroup: oneOf(String(d.consent.ageGroup || ""), ["13-17", "18+"], ""),
      at: str(d.consent.at, 40),
    } : null,
    createdAt: str(d.createdAt, 40) || base.createdAt,
    updatedAt: str(d.updatedAt, 40) || base.updatedAt,
  };
}

function course(row) {
  if (!row || typeof row !== "object") return null;
  return {
    id: str(row.id, 80) || uid(),
    name: str(row.name, LIMITS.short),
    level: oneOf(row.level, LEVELS, "Regular"),
    area: oneOf(row.area, AREAS, "Other"),
    status: oneOf(row.status, COURSE_STATUS.map(([id]) => id), "planned"),
    credit: str(row.credit, 10),
    notes: str(row.notes, LIMITS.mid),
  };
}

function message(row) {
  if (!row || (row.role !== "user" && row.role !== "assistant")) return null;
  return {
    id: str(row.id, 80) || uid(),
    role: row.role,
    content: str(row.content, LIMITS.long),
    at: str(row.at, 40),
  };
}

export function pushActivity(data, kind, label) {
  data.activity.unshift({ id: uid(), at: new Date().toISOString(), kind, label: String(label || "").slice(0, 200) });
  if (data.activity.length > 300) data.activity.length = 300;
}

export function exportPayload(username, data) {
  return {
    app: "araha-counselor",
    format: 1,
    exportedAt: new Date().toISOString(),
    username: String(username || ""),
    kdf: "not-included",
    note: "Readable backup. Keep this file private. It is not encrypted.",
    data: normalizeData(data),
  };
}

export function parseBackup(text) {
  let value;
  try { value = JSON.parse(text); } catch { throw new Error("That file isn't valid JSON."); }
  if (!value || value.app !== "araha-counselor" || value.format !== 1 || !value.data) {
    throw new Error("That file isn't an ARAHA Counselor backup.");
  }
  return { username: String(value.username || "").trim(), data: normalizeData(value.data) };
}

export { ITERATIONS };
