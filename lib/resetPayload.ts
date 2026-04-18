export type ResetPayload = {
  title: string;
  mirror: string;
  reframe: string;
  permissionSlip: string;
  tinySteps: string[];
  ritual: {
    name: string;
    duration: string;
    steps: string[];
  };
  messageToSend: string;
  journalPrompt: string;
  soundtrack: string;
  vibe: string;
  color: string;
};

type RawRecord = Record<string, unknown>;

export function parseResetPayload(content: string): ResetPayload {
  const trimmedContent = content.trim();
  const objectStart = trimmedContent.indexOf("{");
  const objectEnd = trimmedContent.lastIndexOf("}");

  if (objectStart < 0 || objectEnd <= objectStart) {
    throw new Error("The AI response did not contain a JSON object.");
  }

  const jsonContent = trimmedContent.slice(objectStart, objectEnd + 1);
  const parsedValue = JSON.parse(jsonContent) as unknown;

  return sanitizeResetPayload(parsedValue);
}

export function sanitizeResetPayload(input: unknown): ResetPayload {
  const candidate = asRecord(input);
  const ritualCandidate = asRecord(candidate.ritual);

  const title = readText(candidate.title, "Soft reset for right now");
  const mirror = readText(
    candidate.mirror,
    "You are not failing. Your mind is carrying too much at the same time."
  );
  const reframe = readText(
    candidate.reframe,
    "This moment does not need a perfect version of you. It only needs a smaller next move."
  );
  const permissionSlip = readText(
    candidate.permissionSlip,
    "You are allowed to do this in a simpler, less impressive way."
  );
  const tinySteps = readTextList(candidate.tinySteps, [
    "Close the least useful tab.",
    "Set a timer for five focused minutes.",
    "Start with the version that would feel almost too easy."
  ]);
  const ritualName = readText(ritualCandidate.name, "Three-breath reset");
  const ritualDuration = readText(ritualCandidate.duration, "2 minutes");
  const ritualSteps = readTextList(ritualCandidate.steps, [
    "Unclench your jaw and lower your shoulders.",
    "Take three slow breaths without trying to fix everything.",
    "Touch the first task for only two minutes."
  ]);

  return {
    title,
    mirror,
    reframe,
    permissionSlip,
    tinySteps,
    ritual: {
      name: ritualName,
      duration: ritualDuration,
      steps: ritualSteps
    },
    messageToSend: readText(
      candidate.messageToSend,
      "I am a little overloaded today, so I may respond slowly, but I have not disappeared."
    ),
    journalPrompt: readText(
      candidate.journalPrompt,
      "If this feeling was trying to protect me, what would it be afraid might happen?"
    ),
    soundtrack: readText(
      candidate.soundtrack,
      "Soft focus, brave little steps, and a tiny bit of grace."
    ),
    vibe: readText(candidate.vibe, "steadying"),
    color: readText(candidate.color, "soft amber")
  };
}

function asRecord(input: unknown): RawRecord {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return {};
  }

  return input as RawRecord;
}

function readText(input: unknown, fallback: string): string {
  if (typeof input !== "string") {
    return fallback;
  }

  const normalizedText = input.trim().replace(/\s+/g, " ");

  return normalizedText.length > 0 ? normalizedText : fallback;
}

function readTextList(input: unknown, fallback: string[]): string[] {
  if (!Array.isArray(input)) {
    return fallback;
  }

  const normalizedItems = input
    .map((item) => readText(item, ""))
    .filter((item) => item.length > 0)
    .slice(0, 3);

  return normalizedItems.length > 0 ? normalizedItems : fallback;
}
