import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { Card, StatTile } from '@/components/tile';
import { sampleSubject } from '@/data/sample';
import { tileColors } from '@/theme/colors';
import { useTheme } from '@/theme/theme-provider';

// Nothing is saved yet, so every number is a true zero, not an invented one.
// Real numbers will appear once lessons and saved progress are added.
export default function ProgressScreen() {
  const { colors } = useTheme();

  return (
    <Screen title="Progress">
      <Card>
        <AppText color={colors.muted}>Topics finished</AppText>
        <AppText size="huge" color={colors.highlight}>
          0 of {sampleSubject.topics.length}
        </AppText>
        <View style={styles.topicBars}>
          {sampleSubject.topics.map((topic) => (
            <View key={topic} style={[styles.topicBar, { backgroundColor: colors.border }]} />
          ))}
        </View>
      </Card>

      <StatTile color="lime" value="0 min" label="studied this week" chart={<WeekBars />} />

      <View style={styles.row}>
        <StatTile color="red" value="0" label="calls" style={styles.half} />
        <StatTile color="mint" value="0" label="doubts asked" style={styles.half} />
      </View>

      <StatTile color="cream" value="0" label="active days" chart={<DayGrid />} />

      <AppText size="small" color={colors.muted} style={styles.note}>
        Your numbers will appear here after lessons are added.
      </AppText>
    </Screen>
  );
}

function WeekBars() {
  return (
    <View style={styles.weekBars}>
      {Array.from({ length: 7 }, (_, day) => (
        <View key={day} style={[styles.weekBar, { backgroundColor: tileColors.lime.empty }]} />
      ))}
    </View>
  );
}

function DayGrid() {
  return (
    <View style={styles.dayGrid}>
      {Array.from({ length: 28 }, (_, day) => (
        <View key={day} style={[styles.day, { backgroundColor: tileColors.cream.empty }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topicBars: { flexDirection: 'row', gap: 6, marginTop: 14 },
  topicBar: { borderRadius: 5, flex: 1, height: 28 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  weekBars: { alignItems: 'flex-end', flexDirection: 'row', gap: 5, height: 56 },
  weekBar: { borderRadius: 4, height: 8, width: 12 },
  dayGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, width: 7 * 15 + 6 * 5 },
  day: { borderRadius: 4, height: 15, width: 15 },
  note: { paddingHorizontal: 6 },
});
