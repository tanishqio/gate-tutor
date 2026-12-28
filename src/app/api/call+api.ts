import { createVoicePass, VoiceSessionError } from '@/server/voice-session';

const statusFor = { not_ready: 503, limit_reached: 429, unavailable: 502 } as const;

/** The app calls this when the student taps Start. It runs on the server, so the key stays there. */
export async function POST() {
  try {
    return Response.json(await createVoicePass(), { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    if (!(error instanceof VoiceSessionError)) throw error;
    console.error('Could not start a voice call.', error.message);
    return Response.json({ problem: error.problem }, { status: statusFor[error.problem] });
  }
}
