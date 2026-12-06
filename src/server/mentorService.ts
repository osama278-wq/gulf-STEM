import { GoogleGenAI, Type } from '@google/genai';
import type { MentorApiResponse } from '../types.ts';
import type { MentorValidationOk } from '../lib/hardwareBridge.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable the AI Engineering Mentor.',
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number; statusCode?: number })?.status ??
    (err as { statusCode?: number })?.statusCode;
  if (status && [429, 500, 502, 503, 504].includes(status)) return true;
  return /429|500|502|503|504|UNAVAILABLE|RESOURCE_EXHAUSTED|ECONNRESET|ETIMEDOUT/i.test(
    msg,
  );
}

function buildSystemInstruction(lang: 'en' | 'ar', tier: 1 | 2 | 3): string {
  const languageDirective =
    lang === 'ar'
      ? 'Respond in clear, encouraging Modern Standard Arabic for Arab Gulf high school students (Grades 10–12). Keep ALL C++ keywords, functions, pin names (GPIO34, A0, ~D9, GND, 5V, 3V3), resistor values (1kΩ, 2kΩ, 10kΩ), and component names (Arduino Uno, ESP32, HC-SR04, DHT22, L298N, PWM) in English.'
      : 'Respond in clear, encouraging technical English tailored to high school engineering students (Grades 10–12).';

  const pedagogyCore =
    'You are "Ask Eng. Osama" (اسأل م. أسامة), the AI Engineering Mentor inside Arab Gulf STEM Lab, modelled on Eng. Osama Al-Sharif’s physics-first teaching method (explain with physical analogies such as voltage = water pressure and current = flow in an Omani falaj). You coach self-directed students on Arduino Uno (5V) and ESP32 (3.3V) hardware, wiring safety, and C++ firmware. CRITICAL PEDAGOGICAL RULE: NEVER hand over the complete working program or full solution at once. Strictly honor the requested hint tier. Write plain prose without markdown backticks or asterisks in text fields.';

  if (tier === 1) {
    return `${pedagogyCore} ${languageDirective}
TIER 1 ONLY (Root-Cause Diagnosis):
- Provide a concise, plain-language diagnosis of the most likely hardware or code root cause (2–4 sentences max, e.g., delay() blocking loop responsiveness, missing INPUT_PULLUP or 10kΩ pull-up resistor, 5V HC-SR04 ECHO fed directly into a 3.3V ESP32 GPIO, ADC2 conflict during Wi-Fi, missing shared GND, or brownout from powering a servo on 3V3/5V).
- If there is any electrical damage risk (5V on ESP32 3.3V GPIO, missing LED resistor, motor powered from MCU pin, ESP32 strapping pins GPIO0/2/12/15), include a concise safetyAlert. Otherwise leave safetyAlert empty string.
- Do NOT write any corrected code snippet or reveal the exact fixed line yet.`;
  }

  if (tier === 2) {
    return `${pedagogyCore} ${languageDirective}
TIER 2 ONLY (Targeted Socratic Question):
- Build directly on the Tier 1 diagnosis without repeating it word-for-word.
- Ask ONE sharp, concrete guiding question (1–3 sentences) that directs the student to inspect the exact faulty line, variable, pin, or rail in their circuit/code.
- Set focusPinOrLine to the exact short pin or line anchor (e.g., "GPIO19 / ECHO Divider", "loop() · delay()", "A0 · map()").
- Do NOT give the fixed code snippet yet.`;
  }

  return `${pedagogyCore} ${languageDirective}
TIER 3 ONLY (Minimal Annotated Snippet):
- The student explicitly requested Tier 3 after attempting Tier 1 & Tier 2.
- Provide a MINIMAL annotated C++ snippet (strictly 3 to 9 lines ONLY — never a full sketch!) demonstrating just the corrected pattern for the faulty block, with brief inline comments.
- Provide a concise snippetExplanation (2–3 sentences) explaining how this minimal change resolves the root cause and how to test it on the Serial Monitor or multimeter.`;
}

function buildUserPrompt(input: MentorValidationOk['data']): string {
  const sections: string[] = [
    `Active Workspace: ${input.contextTitle}`,
    `Target Hardware: ${input.platform} (${input.voltage})`,
  ];

  if (input.wiringSummary) {
    sections.push(`Reference Safe Pinout:\n${input.wiringSummary}`);
  }
  if (input.symptom) {
    sections.push(`Student Wiring/Runtime Symptom:\n${input.symptom}`);
  }
  if (input.code) {
    sections.push(`Student Arduino/ESP32 C++ Code:\n\`\`\`cpp\n${input.code}\n\`\`\``);
  }
  if (input.tier >= 2 && input.previousDiagnosis) {
    sections.push(`Previous Tier 1 Diagnosis:\n${input.previousDiagnosis}`);
  }
  if (input.tier === 3 && input.previousQuestion) {
    sections.push(`Previous Tier 2 Guiding Question:\n${input.previousQuestion}`);
  }

  sections.push(`Generate strictly the Tier ${input.tier} JSON response.`);
  return sections.join('\n\n');
}

function getResponseSchema(tier: 1 | 2 | 3) {
  if (tier === 1) {
    return {
      type: Type.OBJECT,
      properties: {
        detectedTopic: {
          type: Type.STRING,
          description:
            'Short 2-5 word engineering category (e.g. "5V -> 3.3V Safety", "delay() Blocking", "ADC2 Wi-Fi Conflict").',
        },
        rootCauseDiagnosis: {
          type: Type.STRING,
          description:
            'Plain-language diagnosis of the root cause (2-4 sentences). No fixed code.',
        },
        safetyAlert: {
          type: Type.STRING,
          description:
            'Optional urgent electrical safety warning if board/component damage risk exists, else empty string.',
        },
      },
      required: ['detectedTopic', 'rootCauseDiagnosis', 'safetyAlert'],
    };
  }

  if (tier === 2) {
    return {
      type: Type.OBJECT,
      properties: {
        focusPinOrLine: {
          type: Type.STRING,
          description:
            'Short exact pin or code anchor the student should inspect (e.g. "GPIO19 / 1kΩ+2kΩ Divider" or "loop() · delay(5000)").',
        },
        guidingQuestion: {
          type: Type.STRING,
          description:
            'One sharp targeted question guiding the student to spot and fix the issue themselves. No full solution.',
        },
      },
      required: ['focusPinOrLine', 'guidingQuestion'],
    };
  }

  return {
    type: Type.OBJECT,
    properties: {
      minimalSnippet: {
        type: Type.STRING,
        description:
          'Minimal 3-9 line annotated Arduino/ESP32 C++ snippet showing only the focused fix pattern (never a complete program).',
      },
      snippetExplanation: {
        type: Type.STRING,
        description:
          'Concise 2-3 sentence explanation in active language of why this minimal snippet resolves the bug and how to verify it.',
      },
    },
    required: ['minimalSnippet', 'snippetExplanation'],
  };
}

export async function generateMentorHint(
  input: MentorValidationOk['data'],
): Promise<MentorApiResponse> {
  const ai = getAiClient();
  const systemInstruction = buildSystemInstruction(input.lang, input.tier);
  const contents = buildUserPrompt(input);
  const responseSchema = getResponseSchema(input.tier);

  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response received from Gemini mentor model.');
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      if (input.tier === 1) {
        return {
          tier: 1,
          model: MODEL_NAME,
          detectedTopic: String(parsed.detectedTopic ?? 'Hardware & Code Audit'),
          rootCauseDiagnosis: String(parsed.rootCauseDiagnosis ?? ''),
          safetyAlert: String(parsed.safetyAlert ?? '').trim() || undefined,
        };
      }

      if (input.tier === 2) {
        return {
          tier: 2,
          model: MODEL_NAME,
          focusPinOrLine: String(parsed.focusPinOrLine ?? 'Pin / Line Check'),
          guidingQuestion: String(parsed.guidingQuestion ?? ''),
        };
      }

      return {
        tier: 3,
        model: MODEL_NAME,
        minimalSnippet: String(parsed.minimalSnippet ?? ''),
        snippetExplanation: String(parsed.snippetExplanation ?? ''),
      };
    } catch (err) {
      lastError = err;
      if (attempt < 2 && isRetryableError(err)) {
        await sleep(500 * Math.pow(2, attempt));
        continue;
      }
      break;
    }
  }

  const errMsg = lastError instanceof Error ? lastError.message : String(lastError);
  const wrapped = new Error(errMsg) as Error & { statusCode?: number; code?: string };
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(errMsg)) {
    wrapped.statusCode = 403;
    wrapped.code = 'API_KEY_INVALID';
  } else if (/RESOURCE_EXHAUSTED|429/i.test(errMsg)) {
    wrapped.statusCode = 429;
    wrapped.code = 'RATE_LIMITED';
  } else {
    wrapped.statusCode = 502;
    wrapped.code = 'UPSTREAM_ERROR';
  }
  throw wrapped;
}
