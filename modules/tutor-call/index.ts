import { NativeModule, requireNativeModule } from 'expo';

/** What the call notification shows. */
export type CallNotification = {
  title: string;
  text: string;
  muted: boolean;
  /** The word on the mute button. */
  muteLabel: string;
  /** When the call was answered, for the timer. Null while it is still connecting. */
  startedAt: number | null;
};

type Events = {
  onHangUp: () => void;
  onToggleMute: () => void;
};

declare class TutorCallModule extends NativeModule<Events> {
  /**
   * Shows the notification and lets the microphone, voice and app code keep working when the phone
   * is locked. Android only allows this while the app is on screen.
   */
  start(notification: CallNotification): Promise<void>;
  update(notification: CallNotification): Promise<void>;
  stop(): Promise<void>;
  hasBluetoothAudio(): boolean;
}

/** The name of the background task that `start` runs. See src/voice/background.ts. */
export const CALL_TASK = 'TutorCall';

export default requireNativeModule<TutorCallModule>('TutorCall');
