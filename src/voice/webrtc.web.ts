// The browser version of webrtc.ts. It exists so a call can be tested on a computer.
import type { MicrophoneAccess } from './webrtc';

let speaker: HTMLAudioElement | null = null;

export async function askForMicrophone(): Promise<MicrophoneAccess> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return 'allowed';
  } catch {
    return 'denied';
  }
}

export function openMicrophone() {
  return navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
}

export function createConnection() {
  const connection = new RTCPeerConnection();
  connection.addEventListener('track', ({ track }) => {
    if (speaker) speaker.srcObject = new MediaStream([track]);
  });
  return connection;
}

export function startCallAudio() {
  speaker = new Audio();
  speaker.autoplay = true;
}

export function stopCallAudio() {
  if (speaker) speaker.srcObject = null;
  speaker = null;
}
