// The phone's side of a call: microphone, loudspeaker and the live connection.
// webrtc.web.ts does the same job in a browser, so a call can be tested on a computer.
import { PermissionsAndroid } from 'react-native';
import InCallManager from 'react-native-incall-manager';
import { mediaDevices, RTCPeerConnection } from 'react-native-webrtc';

/** 'blocked' means Android will not ask again, so the student must allow it in phone settings. */
export type MicrophoneAccess = 'allowed' | 'denied' | 'blocked';

export async function askForMicrophone(): Promise<MicrophoneAccess> {
  const { RESULTS, PERMISSIONS, request } = PermissionsAndroid;
  const answer = await request(PERMISSIONS.RECORD_AUDIO);
  if (answer === RESULTS.GRANTED) return 'allowed';
  return answer === RESULTS.NEVER_ASK_AGAIN ? 'blocked' : 'denied';
}

export function openMicrophone() {
  // On Android, echo cancelling and noise removal are on by default. Without them the tutor would
  // hear its own voice from the loudspeaker.
  return mediaDevices.getUserMedia({ audio: true });
}

/** The tutor's voice plays by itself as soon as it arrives on this connection. */
export function createConnection() {
  return new RTCPeerConnection();
}

/** Uses the loudspeaker (or a wired headset) and keeps the screen on until the call ends. */
export function startCallAudio() {
  // 'video' only means "loudspeaker first". 'audio' would use the small ear speaker.
  InCallManager.start({ media: 'video' });
}

export function stopCallAudio() {
  InCallManager.stop();
}
