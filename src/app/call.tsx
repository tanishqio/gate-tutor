import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { VoiceBars } from '@/components/voice-bars';
import { tileColors } from '@/theme/colors';
import { useTheme } from '@/theme/theme-provider';
import {
  endCall,
  getCallState,
  leaveCall,
  onCallChange,
  setMuted,
  startCall,
  type CallProblem,
  type CallState,
} from '@/voice/call';

const problemText: Record<CallProblem, string> = {
  mic_denied: 'The tutor needs the microphone to hear you. Tap Start and allow it.',
  mic_blocked: 'The microphone is turned off for this app. Allow it in phone settings, then come back.',
  mic_failed: 'The microphone did not open. Another app may be using it.',
  server_unreachable: 'The app could not reach its server. Check your internet and try again.',
  not_ready: 'The server is not set up for calls yet.',
  limit_reached: 'Today’s free calls are used up. Try again tomorrow.',
  unavailable: 'The tutor’s voice is not available right now. Try again in a minute.',
  no_answer: 'The tutor did not answer. Check your internet and try again.',
  lost: 'The connection was lost. Start again to continue.',
};

const activityText = {
  listening: 'Listening. Just talk.',
  speaking: 'Tutor is speaking. You can interrupt.',
  reconnecting: 'Weak internet. Reconnecting…',
};

export default function CallScreen() {
  const { colors } = useTheme();
  const call = useSyncExternalStore(onCallChange, getCallState, getCallState);
  const { blue, lime, cream, red } = tileColors;
  const active = call.phase === 'connecting' || call.phase === 'live';

  // Closing this screen ends the call, so the microphone is never left on out of sight.
  useEffect(() => leaveCall, []);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Learn"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={styles.back}>
          <SymbolView name={icons.back} tintColor={colors.text} size={26} />
        </Pressable>
        <AppText size="title">Your tutor</AppText>
      </View>

      <View style={[styles.stage, { backgroundColor: blue.background }]}>
        <VoiceBars moving={call.phase === 'live' && call.activity === 'speaking'} color={blue.mark} />
        <CallTimer call={call} />
        <AppText accessibilityLiveRegion="polite" color={blue.muted} style={styles.status}>
          {statusText(call)}
        </AppText>
      </View>

      <View style={styles.buttons}>
        {active ? (
          <>
            <CallButton
              label={call.muted ? 'Unmute' : 'Mute'}
              icon={call.muted ? icons.micOff : icons.mic}
              tile={call.muted ? lime : cream}
              onPress={() => setMuted(!call.muted)}
            />
            <CallButton label="End" icon={icons.end} tile={red} onPress={endCall} />
          </>
        ) : (
          <>
            {call.problem === 'mic_blocked' && (
              <CallButton label="Settings" icon={icons.settings} tile={cream} onPress={Linking.openSettings} />
            )}
            <CallButton label="Start" icon={icons.call} tile={lime} onPress={startCall} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function statusText({ phase, activity, muted, problem }: CallState) {
  if (problem) return problemText[problem];
  if (phase === 'idle') return 'Tap Start and talk to your tutor in English, Hindi or Hinglish.';
  if (phase === 'connecting') return 'Connecting…';
  if (phase === 'ended') return 'Call ended.';
  if (muted && activity === 'listening') return 'You are muted. The tutor cannot hear you.';
  return activityText[activity];
}

function CallTimer({ call: { startedAt, endedAt } }: { call: CallState }) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (startedAt === null || endedAt !== null) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [startedAt, endedAt]);

  const seconds =
    startedAt === null ? 0 : Math.max(0, Math.floor(((endedAt ?? now) - startedAt) / 1000));
  const clock = `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
  return (
    <AppText
      size="huge"
      accessibilityLabel={`Call time ${clock}`}
      color={tileColors.blue.text}
      style={styles.timer}>
      {clock}
    </AppText>
  );
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}

type CallButtonProps = {
  label: string;
  icon: SymbolViewProps['name'];
  tile: { background: string; text: string };
  onPress: () => void;
};

function CallButton({ label, icon, tile, onPress }: CallButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: tile.background, opacity: pressed ? 0.8 : 1 },
      ]}>
      <SymbolView name={icon} tintColor={tile.text} size={28} />
      <AppText size="title" color={tile.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

const icons = {
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  call: { ios: 'phone.fill', android: 'call', web: 'call' },
  end: { ios: 'phone.down.fill', android: 'call_end', web: 'call_end' },
  mic: { ios: 'mic', android: 'mic', web: 'mic' },
  micOff: { ios: 'mic.slash', android: 'mic_off', web: 'mic_off' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
} satisfies Record<string, SymbolViewProps['name']>;

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 10, padding: 12 },
  header: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  back: { alignItems: 'center', height: 48, justifyContent: 'center', width: 48 },
  stage: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    gap: 20,
    justifyContent: 'center',
    padding: 24,
  },
  timer: { fontVariant: ['tabular-nums'] },
  status: { minHeight: 72, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: 10 },
  button: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    minHeight: 84,
    paddingHorizontal: 12,
  },
});
