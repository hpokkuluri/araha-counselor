import { session, update, usesCloud } from "./session.js";
import { pushActivity, isAdult } from "./data.js";
import { geminiText } from "./cloud.js";
import { PLAN_VERSION, promptFor, readiness } from "./views/collegeplan.js";
import { profileSignature } from "./plansig.js";

let running = null;
const failedAt = new Map();
const listeners = new Set();

export function onAutoPlan(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const emit = (state) => listeners.forEach((fn) => fn(state));
export const autoPlanRunning = () => Boolean(running);

/** Build the plan automatically once the profile passes the readiness check. Sequential; cloud.js retries busy errors. */
export function maybeAutoPlan() {
  if (running) return running;
  if (!session.data || !usesCloud()) return null;
  const plan = session.data.collegePlan;
  const adult = isAdult(session.data.profile);
  const hasPlan = plan && plan.v === PLAN_VERSION && Boolean(plan.adult) === adult && plan.mode !== "starter";
  if (hasPlan || !readiness(session.data, {}).ready) return null;
  const key = profileSignature(session.data, {});
  if (failedAt.has(key) && Date.now() - failedAt.get(key) < 10 * 60 * 1000) return null;
  emit("start");
  running = (async () => {
    try {
      const inputs = { dream: "", major: "", budget: "", location: "" };
      const raw = await geminiText({
        system: promptFor(session.data, inputs, "full"),
        messages: [{ role: "user", content: "Build my college plan as JSON." }],
        data: session.data,
      });
      if (!raw) throw new Error("empty");
      update((data) => {
        data.collegePlan = { v: PLAN_VERSION, adult, mode: "full", at: new Date().toISOString(), raw, done: [], ...inputs, sig: profileSignature(data, inputs), auto: true };
        pushActivity(data, "college", "Built a college plan automatically");
      });
      emit("done");
    } catch {
      failedAt.set(key, Date.now());
      emit("error");
    } finally {
      running = null;
    }
  })();
  return running;
}
