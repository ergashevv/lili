import { NextResponse } from "next/server";
import { requestResetFromAzure } from "../../../lib/azureOpenAI";

type ResetRequestBody = {
  situation?: unknown;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ResetRequestBody;
    const situation = typeof body.situation === "string" ? body.situation.trim() : "";

    if (situation.length < 12) {
      return NextResponse.json(
        {
          error: "Write a little more so the AI has something real to work with."
        },
        {
          status: 400
        }
      );
    }

    const result = await requestResetFromAzure(situation);

    return NextResponse.json({
      ok: true,
      live: true,
      result
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Azure did not return a usable response.";

    return NextResponse.json(
      {
        error: message
      },
      {
        status: 502
      }
    );
  }
}
