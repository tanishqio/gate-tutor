// Keeps a call going when the phone is locked or another app is open, and shows the notification.
// Browsers do not need this, so background.web.ts does nothing.
import { AppRegistry, PermissionsAndroid, Platform } from 'react-native';

import TutorCall, { CALL_TASK, type CallNotification } from '../../modules/tutor-call';

let finishTask: (() => void) | null = null;

// Android pauses the app's timers in the background unless a task is running. This one runs until
// the call is fully closed.
AppRegistry.registerHeadlessTask(CALL_TASK, () => () => {
  finishTask?.();
  return new Promise<void>((resolve) => {
    finishTask = resolve;
  });
});

/** The call still works if the student says no. They only lose the notification or the earphones. */
export async function askForCallExtras() {
  const { PERMISSIONS, request } = PermissionsAndroid;
  if (Number(Platform.Version) >= 33) await request(PERMISSIONS.POST_NOTIFICATIONS);
  if (Number(Platform.Version) >= 31 && TutorCall.hasBluetoothAudio()) {
    await request(PERMISSIONS.BLUETOOTH_CONNECT);
  }
}

export function startBackgroundCall(notification: CallNotification) {
  TutorCall.start(notification).catch((error) => {
    console.warn('This call will stop when the phone is locked.', error);
  });
}

export function updateCallNotification(notification: CallNotification) {
  TutorCall.update(notification).catch((error) => {
    console.warn('The call notification could not be updated.', error);
  });
}

export function hideCallNotification() {
  TutorCall.stop().catch((error) => {
    console.warn('The call notification could not be closed.', error);
  });
}

/** Call this last, when nothing is left to close. */
export function finishBackgroundCall() {
  finishTask?.();
  finishTask = null;
}

export function onNotificationButton(buttons: { hangUp: () => void; toggleMute: () => void }) {
  TutorCall.addListener('onHangUp', buttons.hangUp);
  TutorCall.addListener('onToggleMute', buttons.toggleMute);
}
