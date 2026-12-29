import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { Card } from '@/components/tile';
import { sampleSubject } from '@/data/sample';
import { tileColors } from '@/theme/colors';
import { useTheme } from '@/theme/theme-provider';
import { useCall } from '@/voice/use-call';

export default function LearnScreen() {
  const { colors } = useTheme();
  const { blue } = tileColors;
  const { phase } = useCall();
  const inCall = phase === 'connecting' || phase === 'live';

  return (
    <Screen title="Learn">
      <Card>
        <AppText color={colors.muted}>Sample subject</AppText>
        <AppText size="big" color={colors.highlight} numberOfLines={1} adjustsFontSizeToFit>
          {sampleSubject.name}
        </AppText>
        <AppText>0 of {sampleSubject.topics.length} topics done</AppText>
      </Card>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/call')}
        style={({ pressed }) => pressed && styles.pressed}>
        <Card style={{ backgroundColor: blue.background }}>
          <AppText size="title" color={blue.text}>
            {inCall ? 'Return to your call' : 'Call your tutor'}
          </AppText>
          <AppText color={blue.muted}>
            {inCall
              ? 'Your tutor is still on the line.'
              : 'Talk to a live AI voice. It does not follow the topic list yet.'}
          </AppText>
        </Card>
      </Pressable>

      <Card>
        <AppText color={colors.muted}>Topics in order</AppText>
        {sampleSubject.topics.map((topic, index) => (
          <View
            key={topic}
            style={[styles.topic, index > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <AppText size="title" color={colors.highlight} style={styles.number}>
              {index + 1}
            </AppText>
            <AppText style={styles.topicName}>{topic}</AppText>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  topic: { alignItems: 'center', flexDirection: 'row', gap: 8, paddingVertical: 14 },
  number: { minWidth: 30 },
  topicName: { flex: 1 },
});
