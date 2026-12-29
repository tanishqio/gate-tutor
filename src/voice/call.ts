// One live voice call with the tutor. It lives outside the screens, which only show its state.
import type { VoicePass, VoiceSessionProblem } from '@/server/voice-session';

import {
  askForCallExtras,
  finishBackgroundCall,
  hideCallNotification,
  onNotificationButton,
  startBackgroundCall,
  updateCallNotification,
} from './background';
import {
  askForMicrophone,
  createConnection,
  openMicrophone,
  startCallAudio,
  stopCallAudio,
} from './webrtc';

export type CallProblem =
  | VoiceSessionProblem
  | 'mic_denied'
  | 'mic_blocked'
  | 'mic_failed'
  | 'server_unreachable'
  | 'no_answer'
  | 'lost';

export type CallState = {
  phase: 'idle' | 'connecting' | 'live' | 'ended';
  activity: 'listening' | 'speaking' | 'reconnecting';
  muted: boolean;
  startedAt: number | null;
  endedAt: number | null;
  problem: CallProblem | null;
};

const SESSIONS = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const ANSWER_TIMEOUT_MS = 30_000;
const RECONNECT_TIMEOUT_MS = 20_000;
/** Lets the goodbye message leave the phone before the connection closes. */
const GOODBYE_MS = 500;
const GREETING =
  'The call has just connected. Greet the student in one short line and ask what they want to study today.';

const newCall: CallState = {
  phase: 'idle',
  activity: 'listening',
  muted: false,
  startedAt: null,
  endedAt: null,
  problem: null,
};

type Connection = ReturnType<typeof createConnection>;
type EventsChannel = ReturnType<Connection['createDataChannel']>;

/** Everything one call holds open. hangUp() lets go of all of it. */
type Line = {
  open: boolean;
  requests: AbortController;
  timer?: ReturnType<typeof setTimeout>;
  microphone?: Awaited<ReturnType<typeof openMicrophone>>;
  pass?: VoicePass;
  connection?: Connection;
  events?: EventsChannel;
};

class CallError extends Error {
  constructor(readonly problem: CallProblem) {
    super(problem);
  }
}

let state = newCall;
let line: Line | null = null;
const listeners = new Set<() => void>();

export function getCallState() {
  return state;
}

export function onCallChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function startCall() {
  if (line) return;
  const call: Line = { open: true, requests: new AbortController() };
  line = call;
  state = newCall;
  update({ phase: 'connecting' });

  try {
    const access = await askForMicrophone();
    if (!call.open) return;
    if (access !== 'allowed') {
      throw new CallError(access === 'blocked' ? 'mic_blocked' : 'mic_denied');
    }

    await askForCallExtras();
    if (!call.open) return;

    hangUpAfter(call, ANSWER_TIMEOUT_MS, 'no_answer');
    startBackgroundCall(notificationFor(state));
    startCallAudio();
    const microphone = await openMicrophone().catch(() => {
      throw new CallError('mic_failed');
    });
    if (!call.open) {
      microphone.getTracks().forEach((track) => track.stop());
      return;
    }
    call.microphone = microphone;
    // The student may have tapped Mute while the call was still connecting.
    setMuted(state.muted);

    call.pass = await fetchPass(call.requests.signal);
    if (call.open) await connect(call);
  } catch (error) {
    hangUp(call, error instanceof CallError ? error.problem : 'lost');
  }
}

export function endCall() {
  if (line) hangUp(line, null);
}

/** Ends any running call and forgets it, so the call screen opens fresh next time. */
export function leaveCall() {
  endCall();
  update(newCall);
}

export function setMuted(muted: boolean) {
  if (!line) return;
  line.microphone?.getAudioTracks().forEach((track) => {
    track.enabled = !muted;
  });
  update({ muted });
  updateCallNotification(notificationFor(state));
}

async function fetchPass(signal: AbortSignal): Promise<VoicePass> {
  const response = await fetch('/api/call', { method: 'POST', signal }).catch(() => {
    throw new CallError('server_unreachable');
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new CallError(body?.problem ?? 'unavailable');
  return body;
}

/** Joins the session. Used for the first connection and again if the connection drops. */
async function connect(call: Line) {
  const { microphone, pass } = call;
  if (!microphone || !pass) return;

  const connection = createConnection();
  call.connection = connection;
  const isCurrent = () => call.open && call.connection === connection;

  const listen = (events: EventsChannel) => {
    call.events = events;
    events.addEventListener('message', (message) => {
      if (isCurrent()) handleEvent(call, readEvent(message.data));
    });
    events.addEventListener('close', () => {
      if (isCurrent() && call.events === events) reconnect(call);
    });
  };
  // The offer must already hold an "events" channel. The voice service then opens its own channel
  // with the same name, and that is the one it talks on.
  listen(connection.createDataChannel('events'));
  connection.addEventListener('datachannel', ({ channel }) => listen(channel));
  connection.addEventListener('connectionstatechange', () => {
    if (!isCurrent()) return;
    if (connection.connectionState === 'failed') reconnect(call);
    // "disconnected" often repairs itself within a few seconds, so only show it.
    if (connection.connectionState === 'disconnected') update({ activity: 'reconnecting' });
    if (connection.connectionState === 'connected' && state.activity === 'reconnecting') {
      update({ activity: 'listening' });
    }
  });

  microphone.getTracks().forEach((track) => connection.addTrack(track, microphone));
  const offer = await connection.createOffer();
  await connection.setLocalDescription(offer);

  const response = await fetch(
    `${SESSIONS}/${pass.interactionId}:webrtc?auth_token=${encodeURIComponent(pass.authToken)}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ offer_sdp: connection.localDescription?.sdp ?? offer.sdp }),
      signal: call.requests.signal,
    }
  );
  if (!response.ok) throw new CallError(response.status === 429 ? 'limit_reached' : 'unavailable');
  const { answer_sdp: sdp } = await response.json();
  if (isCurrent()) await connection.setRemoteDescription({ type: 'answer', sdp });
}

/** The session stays alive on the server, so the tutor still remembers the conversation. */
function reconnect(call: Line) {
  if (state.phase !== 'live') {
    hangUp(call, 'lost');
    return;
  }
  call.connection?.close();
  update({ activity: 'reconnecting' });
  hangUpAfter(call, RECONNECT_TIMEOUT_MS, 'lost');
  connect(call).catch(() => hangUp(call, 'lost'));
}

function handleEvent(call: Line, event: ServerEvent) {
  switch (event.event_type) {
    case 'interaction.connected':
      clearTimeout(call.timer);
      if (state.phase === 'connecting') {
        update({ phase: 'live', startedAt: Date.now() });
        updateCallNotification(notificationFor(state));
        send(call, { event_type: 'input', content: [{ type: 'text', text: GREETING }] });
      }
      update({ activity: 'listening' });
      break;
    case 'output.audio.start':
      update({ activity: 'speaking' });
      break;
    case 'output.interrupted':
      update({ activity: 'listening' });
      break;
    case 'interaction.status_update':
      if (event.status === 'idle') update({ activity: 'listening' });
      break;
    case 'interaction.requires_reconnection':
      reconnect(call);
      break;
    case 'interaction.completed':
    case 'interaction.cancelled':
      hangUp(call, null);
      break;
    case 'error':
      console.warn('The voice service reported a problem.', event.error);
      break;
  }
}

function hangUp(call: Line, problem: CallProblem | null) {
  if (!call.open) return;
  call.open = false;
  line = null;
  clearTimeout(call.timer);
  call.requests.abort();
  call.microphone?.getTracks().forEach((track) => track.stop());
  call.connection?.getReceivers().forEach(({ track }) => {
    if (track) track.enabled = false;
  });
  send(call, { event_type: 'interaction.complete' });
  setTimeout(() => {
    call.connection?.close();
    // A new call may already have started, and it still needs the background task.
    if (!line) finishBackgroundCall();
  }, GOODBYE_MS);
  hideCallNotification();
  stopCallAudio();
  update({ phase: 'ended', endedAt: Date.now(), problem });
}

function hangUpAfter(call: Line, delay: number, problem: CallProblem) {
  clearTimeout(call.timer);
  call.timer = setTimeout(() => hangUp(call, problem), delay);
}

function notificationFor({ phase, muted, startedAt }: CallState) {
  const text = phase === 'connecting' ? 'Connecting…' : muted ? 'You are muted' : 'Voice call';
  return { title: 'Your tutor', text, muted, muteLabel: muted ? 'Unmute' : 'Mute', startedAt };
}

onNotificationButton({ hangUp: endCall, toggleMute: () => setMuted(!state.muted) });

type ServerEvent = { event_type?: string; status?: string; error?: unknown };

function readEvent(data: unknown): ServerEvent {
  const text = typeof data === 'string' ? data : new TextDecoder().decode(data as ArrayBuffer);
  return JSON.parse(text);
}

function send(call: Line, event: object) {
  if (call.events?.readyState === 'open') call.events.send(JSON.stringify(event));
}

function update(change: Partial<CallState>) {
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}
