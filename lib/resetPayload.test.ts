import assert from "node:assert/strict";
import test from "node:test";
import { parseResetPayload, sanitizeResetPayload } from "./resetPayload";

test("when the model wraps the JSON in extra text, extracts the object", () => {
  const payload = parseResetPayload(`
    Here you go:
    {
      "title": "Gentle restart",
      "mirror": "Your brain is carrying too many tabs.",
      "reframe": "Small is smart today.",
      "permissionSlip": "You are allowed to do less, better.",
      "tinySteps": ["Close one tab.", "Open the real task.", "Work for five minutes."],
      "ritual": {
        "name": "Desk exhale",
        "duration": "2 minutes",
        "steps": ["Put both feet down.", "Exhale longer than you inhale.", "Begin badly."]
      },
      "messageToSend": "I am catching up slowly today.",
      "journalPrompt": "What would make this feel 10% lighter?",
      "soundtrack": "Warm light, one thing at a time.",
      "vibe": "clear-headed",
      "color": "apricot"
    }
  `);

  assert.equal(payload.title, "Gentle restart");
  assert.deepEqual(payload.tinySteps, [
    "Close one tab.",
    "Open the real task.",
    "Work for five minutes."
  ]);
  assert.equal(payload.ritual.name, "Desk exhale");
});

test("when the AI response is incomplete, fills missing fields with safe defaults", () => {
  const payload = sanitizeResetPayload({
    title: "Tiny comeback",
    ritual: {
      name: "Shoulder drop"
    }
  });

  assert.equal(payload.title, "Tiny comeback");
  assert.equal(payload.ritual.name, "Shoulder drop");
  assert.equal(payload.ritual.duration, "2 minutes");
  assert.equal(payload.tinySteps.length, 3);
  assert.equal(payload.messageToSend.includes("slowly"), true);
});
