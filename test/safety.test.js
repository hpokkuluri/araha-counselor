import test from "node:test";
import assert from "node:assert/strict";
import { isDistress } from "../src/safety.js";
import { needsConsent, makeConsent } from "../src/consent.js";
import { profileSignature, planIsStale } from "../src/plansig.js";
import { emptyData } from "../src/data.js";

test("distress detection", () => {
  assert.equal(isDistress("I feel hopeless and I want to die"), true);
  assert.equal(isDistress("sometimes I think about suicide"), true);
  assert.equal(isDistress("I want to study computer science"), false);
  assert.equal(isDistress("this homework is killing me lol"), false);
});

test("consent gate needs current version", () => {
  assert.equal(needsConsent({}), true);
  assert.equal(needsConsent({ consent: makeConsent({ ageGroup: "18+" }) }), false);
  assert.equal(needsConsent({ consent: { ...makeConsent(), version: "2020-01-01" } }), true);
});

test("plan staleness follows profile changes", () => {
  const d = emptyData();
  d.profile.gpa = "3.5";
  d.collegePlan = { sig: profileSignature(d, {}) };
  assert.equal(planIsStale(d), false);
  d.profile.gpa = "3.9";
  assert.equal(planIsStale(d), true);
});
