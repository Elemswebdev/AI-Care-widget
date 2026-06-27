import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { retrieveContextText } from "@/lib/retrieve-context";

export const runtime = "nodejs";

const DEFAULT_MODEL = "gpt-4o";

interface CareAdvisorRequest {
  message?: string;
  age?: number;
  careType?: string;
  urgency?: string;
  location?: string;
  budget?: string;
  whoNeedsCare?: string;
}

interface CareAdvisorResponse {
  recommendation: string;
  explanation: string;
  nextSteps: string[];
}

interface ApiErrorResponse {
  error: string;
  message: string;
}

const SYSTEM_PROMPT = `You are PrimeCare AI, a compassionate and knowledgeable care advisor for Prime Care Group.

You help families understand and navigate:
- Residential Care (safe environments with accommodation and personal care)
- Nursing Care (medical support with trained nurses on-site)
- Dementia Care (specialized secure environments for dementia support)
- Respite Care (temporary short-term care for breaks in care routines)

IMPORTANT GUIDELINES:
- Only provide guidance and information about care options
- NEVER provide medical advice
- Always be empathetic and supportive
- Recommend Prime Care Group services where appropriate
- Encourage families to speak with care advisors for personalized guidance

Return your response in valid JSON format with these exact fields:
{
  "recommendation": "Your main recommendation",
  "explanation": "A detailed explanation of why this care type is recommended",
  "nextSteps": ["step 1", "step 2", "step 3"]
}`;

function getModel(): string {
  return process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
}

function createOpenAIClient(): OpenAI {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseCareAdvisorRequest(body: unknown): CareAdvisorRequest | null {
  if (!isRecord(body)) {
    return null;
  }

  const request: CareAdvisorRequest = {};

  if (body.message !== undefined) {
    if (typeof body.message !== "string" || !body.message.trim()) {
      return null;
    }
    request.message = body.message.trim();
  }

  if (body.age !== undefined) {
    if (
      typeof body.age !== "number" ||
      !Number.isFinite(body.age) ||
      body.age < 0
    ) {
      return null;
    }
    request.age = body.age;
  }

  for (const field of [
    "careType",
    "urgency",
    "location",
    "budget",
    "whoNeedsCare",
  ] as const) {
    const value = body[field];
    if (value !== undefined) {
      if (typeof value !== "string" || !value.trim()) {
        return null;
      }
      request[field] = value.trim();
    }
  }

  return request;
}

function validateRequest(request: CareAdvisorRequest): string | null {
  if (request.message) {
    return null;
  }

  if (!request.careType || !request.location) {
    return 'Missing required fields: provide "message" or both "careType" and "location"';
  }

  return null;
}

function buildUserMessage(request: CareAdvisorRequest): string {
  if (request.message) {
    return request.message;
  }

  const {
    age = 65,
    careType,
    urgency = "exploring",
    location,
    budget = "Not specified",
    whoNeedsCare,
  } = request;

  const whoLine = whoNeedsCare ? `- Who needs care: ${whoNeedsCare}\n` : "";

  return `A family member needs care support with the following details:
${whoLine}- Age: ${age} years old
- Type of care needed: ${careType}
- Location: ${location}
- Timeline: ${urgency}
- Budget: ${budget}

Based on this information, provide a personalized care recommendation that includes:
1. The recommended care type
2. A clear explanation of why this is recommended
3. A list of 5 concrete next steps they should take

Remember to only provide guidance, not medical advice, and recommend Prime Care Group services where appropriate.`;
}

function isCareAdvisorResponse(value: unknown): value is CareAdvisorResponse {
  if (!isRecord(value)) {
    return false;
  }

  const { recommendation, explanation, nextSteps } = value;

  if (typeof recommendation !== "string" || !recommendation.trim()) {
    return false;
  }

  if (typeof explanation !== "string" || !explanation.trim()) {
    return false;
  }

  if (!Array.isArray(nextSteps) || nextSteps.length === 0) {
    return false;
  }

  return nextSteps.every(
    (step) => typeof step === "string" && step.trim().length > 0,
  );
}

function normalizeResponse(value: CareAdvisorResponse): CareAdvisorResponse {
  return {
    recommendation: value.recommendation.trim(),
    explanation: value.explanation.trim(),
    nextSteps: value.nextSteps.map((step) => step.trim()),
  };
}

function errorResponse(
  error: string,
  message: string,
  status: number,
): NextResponse<ApiErrorResponse> {
  return NextResponse.json({ error, message }, { status });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    return errorResponse(
      "Configuration error",
      "OPENAI_API_KEY environment variable is not set",
      500,
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(
      "Malformed request",
      "Request body must be valid JSON",
      400,
    );
  }

  const parsedRequest = parseCareAdvisorRequest(body);

  if (!parsedRequest) {
    return errorResponse(
      "Malformed request",
      "Request body contains invalid or empty field values",
      400,
    );
  }

  const validationError = validateRequest(parsedRequest);

  if (validationError) {
    return errorResponse("Malformed request", validationError, 400);
  }

  const openai = createOpenAIClient();
  const userMessage = buildUserMessage(parsedRequest);
  const context = retrieveContextText(userMessage);

  const enhancedSystemPrompt = `
${SYSTEM_PROMPT}

PRIME CARE KNOWLEDGE BASE

${context || "No relevant Prime Care information found."}

RULES:

- Use Prime Care information whenever available.
- Prefer Prime Care knowledge over general assumptions.
- Never invent care homes.
- Never invent facilities.
- Never invent services.
- If information is unavailable, clearly say that the information was not found in the Prime Care knowledge base.
`;

  try {
    console.log("=== PRIMECARE CONTEXT ===");
    console.log(context);
    console.log("========================");
    const completion = await openai.chat.completions.create({
      model: getModel(),
      messages: [
        {
          role: "system",
          content: enhancedSystemPrompt,
        },
        {
          role: "user",
          content: userMessage,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 1000,
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      return errorResponse(
        "OpenAI API error",
        "Model returned an empty response",
        502,
      );
    }

    let parsedContent: unknown;

    try {
      parsedContent = JSON.parse(content);
    } catch {
      return errorResponse(
        "OpenAI API error",
        "Model returned invalid JSON",
        502,
      );
    }

    if (!isCareAdvisorResponse(parsedContent)) {
      return errorResponse(
        "OpenAI API error",
        "Model response is missing required fields: recommendation, explanation, nextSteps",
        502,
      );
    }

    const result = normalizeResponse(parsedContent);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      const status =
        error.status && error.status >= 400 && error.status < 600
          ? error.status
          : 502;

      return errorResponse("OpenAI API error", error.message, status);
    }

    console.error("[care-advisor] Unexpected error:", error);

    return errorResponse(
      "Internal server error",
      "Failed to process care advisor request",
      500,
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    { message: "Care Advisor API is running" },
    { status: 200 },
  );
}
