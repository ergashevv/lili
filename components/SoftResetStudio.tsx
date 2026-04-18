"use client";

import { FormEvent, useState } from "react";
import type { ResetPayload } from "../lib/resetPayload";

const presetSituations = [
  {
    label: "Overwhelmed spiral",
    prompt:
      "I have too many things to do, I keep switching tabs instead of starting, and now the whole day feels heavier than it should."
  },
  {
    label: "Quiet heartbreak",
    prompt:
      "Someone's energy changed with me and I keep replaying tiny details instead of focusing on my own evening."
  },
  {
    label: "Work dread",
    prompt:
      "I know exactly what task matters most, but I keep postponing it because I am scared it won't be good enough."
  },
  {
    label: "Social static",
    prompt:
      "I said something awkward earlier and my brain is acting like the entire city is still discussing it."
  }
] as const;

type ResetResponse = {
  ok: boolean;
  live: boolean;
  result: ResetPayload;
};

const initialPrompt: string = presetSituations[0].prompt;

export function SoftResetStudio() {
  const [situation, setSituation] = useState<string>(initialPrompt);
  const [result, setResult] = useState<ResetPayload | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function submitSituation(nextSituation: string) {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          situation: nextSituation
        })
      });

      const payload = (await response.json()) as ResetResponse | { error?: string };

      if (!response.ok || !("result" in payload)) {
        const message =
          "error" in payload && payload.error
            ? payload.error
            : "The reset studio could not reach Azure just now.";

        throw new Error(message);
      }

      setResult(payload.result);
      setIsLive(payload.live);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "The reset studio could not reach Azure just now.";

      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitSituation(situation);
  }

  function handlePresetClick(prompt: string) {
    setSituation(prompt);
    void submitSituation(prompt);
  }

  return (
    <main className="shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">A beautiful place to get unstuck</span>
          <h1>When your head is loud, make the next step feel gentle.</h1>
          <p className="hero-lede">
            Afterglow takes messy thoughts and turns them into something useful:
            a kinder frame, a tiny plan, a simple message to send, and a brief ritual
            that helps the day feel possible again.
          </p>

          <div className="hero-meta">
            <span className="mood-chip">Practical, not preachy</span>
            <span className="mood-chip">Aesthetic enough to linger in</span>
            <span className="mood-chip">Powered by your Azure model</span>
          </div>
        </div>

        <div className="hero-card">
          <div className="constellation">
            <article className="floating-note note-one">
              <strong>For overthinking</strong>
              Turns mental static into one clear next move.
            </article>

            <article className="floating-note note-two">
              <strong>For avoidance</strong>
              Makes progress small enough that your nervous system stops fighting it.
            </article>

            <article className="floating-note note-three">
              <strong>For feelings</strong>
              Gives emotion somewhere useful to land.
            </article>

            <div className="center-orb" aria-hidden="true">
              <div>
                <p>AI can be tender and useful.</p>
                <strong>Less panic. More traction.</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="composer">
        <div className="section-heading">
          <div>
            <span className="mini-label">The reset composer</span>
            <h2>Drop the messy version.</h2>
          </div>
          <span className="mini-label">The AI will shape it into something usable</span>
        </div>

        <div className="composer-grid">
          <form className="input-card" onSubmit={handleSubmit}>
            <textarea
              className="prompt-area"
              name="situation"
              value={situation}
              onChange={(event) => setSituation(event.target.value)}
              placeholder="I know what I should do, but I keep avoiding it and now the guilt is becoming its own hobby..."
            />

            <div className="input-footer">
              <p className="helper-copy">
                Write like a real person. Fragments, drama, confusion, too much detail, all welcome.
              </p>

              <div className="action-row">
                <button
                  className="ghost-action"
                  type="button"
                  disabled={isLoading}
                  onClick={() => setSituation(initialPrompt)}
                >
                  Reset example
                </button>
                <button className="primary-action" type="submit" disabled={isLoading}>
                  {isLoading ? "Thinking gently..." : "Build my reset"}
                </button>
              </div>
            </div>
          </form>

          <aside className="preset-card">
            <div className="preset-stack">
              {presetSituations.map((preset) => (
                <button
                  className="preset-button"
                  key={preset.label}
                  type="button"
                  onClick={() => handlePresetClick(preset.prompt)}
                >
                  <strong>{preset.label}</strong>
                  <span>{preset.prompt}</span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="result-section">
        {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

        {result ? (
          <div className="result-panel">
            <div className="result-hero">
              <div>
                <span className="mini-label">Your reset</span>
                <h2>{result.title}</h2>
                <p>{result.mirror}</p>
              </div>

              <span className="status-pill" data-live={isLive}>
                {isLive ? "Azure response live" : "Offline or fallback mode"}
              </span>
            </div>

            <div className="result-grid">
              <article className="plan-card">
                <span className="mini-label">Reframe</span>
                <p className="result-copy">{result.reframe}</p>

                <span className="mini-label" style={{ marginTop: 18 }}>Tiny plan</span>
                <ol className="step-list">
                  {result.tinySteps.map((step, index) => (
                    <li key={step}>
                      <span>{index + 1}</span>
                      <div>{step}</div>
                    </li>
                  ))}
                </ol>
              </article>

              <div>
                <article className="ritual-card">
                  <span className="mini-label">Two-minute ritual</span>
                  <h3>{result.ritual.name}</h3>
                  <div className="ritual-meta">
                    <span className="mood-chip">{result.ritual.duration}</span>
                    <span className="mood-chip">{result.vibe}</span>
                    <span className="mood-chip">{result.color}</span>
                  </div>
                  <ol className="ritual-list">
                    {result.ritual.steps.map((step, index) => (
                      <li key={step}>
                        <span>{index + 1}</span>
                        <div>{step}</div>
                      </li>
                    ))}
                  </ol>
                </article>

                <div className="mini-grid">
                  <article className="text-card">
                    <span className="mini-label">Permission slip</span>
                    <div className="message-box">{result.permissionSlip}</div>
                  </article>

                  <article className="text-card">
                    <span className="mini-label">Soundtrack line</span>
                    <div className="message-box">{result.soundtrack}</div>
                  </article>
                </div>
              </div>
            </div>

            <div className="mini-grid">
              <article className="text-card">
                <span className="mini-label">Message to send</span>
                <div className="message-box">{result.messageToSend}</div>
              </article>

              <article className="text-card">
                <span className="mini-label">Journal prompt</span>
                <div className="journal-box">{result.journalPrompt}</div>
              </article>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-card">
              <span className="mini-label">What appears here</span>
              <p>
                A response that feels like a graceful friend with excellent taste:
                honest emotional mirroring, a small plan you can actually do,
                and one thoughtful line that makes you feel less alone inside your own head.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="footnote">
        <p>
          Useful does not have to look clinical. Pretty does not have to be empty. This is meant to feel like both:
          a small, calm corner of the internet that leaves people better than it found them.
        </p>
      </section>
    </main>
  );
}
