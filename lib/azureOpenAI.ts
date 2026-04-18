import { parseResetPayload, type ResetPayload } from "./resetPayload";

type AzureMessage = {
  content?: string;
};

type AzureChoice = {
  message?: AzureMessage;
};

type AzureChatCompletionResponse = {
  choices?: AzureChoice[];
};

const systemPrompt = `
You are Afterglow, an emotionally intelligent and aesthetically minded AI reset companion.
Your job is to transform a user's messy emotional situation into something calming, practical, and beautiful.
Respond with JSON only. No markdown. No extra prose.

Return an object with exactly these keys:
- title: short, warm title, 2 to 5 words
- mirror: 1 or 2 sentences that make the user feel understood without sounding clinical
- reframe: 1 or 2 sentences that turn the situation into a gentler perspective
- permissionSlip: a single compassionate sentence
- tinySteps: array of exactly 3 short practical actions
- ritual: object with name, duration, steps
- messageToSend: one message the user could realistically send to another person
- journalPrompt: one thought-provoking question
- soundtrack: one lyrical sentence that captures the emotional mood
- vibe: one or two words
- color: a poetic color description

The response must stay grounded in the user's situation.
Do not mention therapy, diagnoses, or crisis language.
Keep it human, modern, and useful.
`;

export async function requestResetFromAzure(situation: string): Promise<ResetPayload> {
  const endpoint = readEnv("AZURE_OPENAI_ENDPOINT");
  const apiKey = readEnv("AZURE_OPENAI_API_KEY");
  const deployment = readEnv("AZURE_OPENAI_DEPLOYMENT");
  const apiVersion = readEnv("AZURE_OPENAI_API_VERSION");

  const response = await fetch(
    `${endpoint.replace(/\/$/, "")}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey
      },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: situation
          }
        ],
        temperature: 1,
        max_tokens: 700,
        response_format: {
          type: "json_object"
        }
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    const shortError = errorText.slice(0, 300);

    throw new Error(`Azure OpenAI request failed with status ${response.status}: ${shortError}`);
  }

  const payload = (await response.json()) as AzureChatCompletionResponse;
  const content = payload.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Azure OpenAI returned no message content.");
  }

  return parseResetPayload(content);
}

function readEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing.`);
  }

  return value;
}
