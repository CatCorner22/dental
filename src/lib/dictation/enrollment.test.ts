import { describe, expect, it } from "vitest";
import {
  canCompleteEnrollment,
  completeEnrollment,
  DICTATION_ENROLLMENT_VERSION,
  ENROLLMENT_MIN_MS,
  ENROLLMENT_MIN_PROMPTS,
  ENROLLMENT_MIN_UTTERANCES,
  enrollmentRemainingMs
} from "./enrollment";

describe("dictation enrollment gate", () => {
  it("pins the unlock contract (drift guard)", () => {
    // 2.0.0: the session went from three minutes to ninety seconds and the
    // record moved from a browser's localStorage onto the user row. The
    // version is bumped WITH the thresholds on purpose — a stored 1.0.0
    // record proves a session that met the old rule on one browser, and the
    // thing being asserted now is a fact about a person.
    expect(DICTATION_ENROLLMENT_VERSION).toBe("2.0.0");
    expect(ENROLLMENT_MIN_MS).toBe(90_000);
    expect(ENROLLMENT_MIN_UTTERANCES).toBe(8);
    expect(ENROLLMENT_MIN_PROMPTS).toBe(6);
  });

  it("refuses unlock until time, utterances, and prompts are met", () => {
    expect(
      canCompleteEnrollment({
        listenedMs: ENROLLMENT_MIN_MS - 1,
        utterances: 20,
        promptsCompleted: 10,
        region: "general"
      })
    ).toBe(false);
    expect(
      canCompleteEnrollment({
        listenedMs: ENROLLMENT_MIN_MS,
        utterances: ENROLLMENT_MIN_UTTERANCES - 1,
        promptsCompleted: 10,
        region: "south"
      })
    ).toBe(false);
    expect(
      canCompleteEnrollment({
        listenedMs: ENROLLMENT_MIN_MS,
        utterances: ENROLLMENT_MIN_UTTERANCES,
        promptsCompleted: ENROLLMENT_MIN_PROMPTS,
        region: "midwest"
      })
    ).toBe(true);
  });

  it("builds a completed enrollment record", () => {
    const record = completeEnrollment(
      "alice",
      {
        listenedMs: ENROLLMENT_MIN_MS,
        utterances: ENROLLMENT_MIN_UTTERANCES,
        promptsCompleted: ENROLLMENT_MIN_PROMPTS,
        region: "west"
      },
      new Date("2026-08-05T12:00:00.000Z")
    );
    expect(record?.region).toBe("west");
    expect(record?.version).toBe(DICTATION_ENROLLMENT_VERSION);
  });

  it("reports remaining time until unlock eligibility", () => {
    expect(enrollmentRemainingMs(0)).toBe(ENROLLMENT_MIN_MS);
    expect(enrollmentRemainingMs(ENROLLMENT_MIN_MS)).toBe(0);
  });
});
