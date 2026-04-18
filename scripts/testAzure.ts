import { requestResetFromAzure } from "../lib/azureOpenAI";

async function main() {
  const result = await requestResetFromAzure(
    "I have an important task, I keep avoiding it, and now I feel guilty enough that even opening it feels dramatic."
  );

  console.log("Azure AI is responding.");
  console.log(`Title: ${result.title}`);
  console.log(`First step: ${result.tinySteps[0]}`);
  console.log(`Ritual: ${result.ritual.name} (${result.ritual.duration})`);
}

void main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : "Unknown Azure AI test failure.";

  console.error(message);
  process.exitCode = 1;
});
