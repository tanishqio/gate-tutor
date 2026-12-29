import { tutorPrompt } from './tutor-prompt';

const API = 'https://generativelanguage.googleapis.com/v1beta';
const TIMEOUT_MS = 10_000;
/** How long the pass can be used to join or rejoin the call. A call already running is not cut off. */
const PASS_MINUTES = 60;

/** What the phone needs to join one call. It never contains the secret key. */
export type VoicePass = { interactionId: string; authToken: string };

export type VoiceSessionProblem = 'not_ready' | 'limit_reached' | 'unavailable';

export class VoiceSessionError extends Error {
  constructor(
    readonly problem: VoiceSessionProblem,
    detail: string
  ) {
    super(detail);
  }
}

/** Opens a new voice session with the secret key and returns a short-lived pass for it. */
export async function createVoicePass(): Promise<VoicePass> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new VoiceSessionError('not_ready', 'GEMINI_API_KEY is not set on the server');

  const session = await post(apiKey, '/interactions', {
    model: 'gemini-live-1',
    store: false,
    system_instruction: tutorPrompt,
    generation_config: {
      thinking_level: 'low',
      speech_config: [{ voice: 'en-in-tutor-2', language: 'en-IN' }],
    },
  });
  const interactionId = readString(session, 'id');

  const expiresAt = new Date(Date.now() + PASS_MINUTES * 60_000).toISOString();
  const pass = await post(apiKey, `/interactions/${interactionId}/auth_tokens`, {
    expire_time: expiresAt,
  });
  return { interactionId, authToken: readString(pass, 'auth_token') };
}

async function post(apiKey: string, path: string, body: object): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(API + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new VoiceSessionError('unavailable', `The voice service did not answer: ${error}`);
  }
  if (!response.ok) {
    const detail = `The voice service answered ${response.status}: ${await response.text()}`;
    throw new VoiceSessionError(response.status === 429 ? 'limit_reached' : 'unavailable', detail);
  }
  return response.json();
}

function readString(value: unknown, key: string): string {
  const found = (value as Record<string, unknown> | null)?.[key];
  if (typeof found !== 'string' || !found) {
    throw new VoiceSessionError('unavailable', `The voice service sent no ${key}`);
  }
  return found;
}
