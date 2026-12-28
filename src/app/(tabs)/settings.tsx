import Constants from 'expo-constants';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { Card } from '@/components/tile';
import { useTheme, type ThemeChoice } from '@/theme/theme-provider';

const themeChoices: { value: ThemeChoice; label: string }[] = [
  { value: 'phone', label: 'Phone' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { colors, choice, setChoice } = useTheme();

  return (
    <Screen title="Settings">
      <Card>
        <AppText size="title">Appearance</AppText>
        <AppText color={colors.muted}>&quot;Phone&quot; follows your phone&apos;s own setting.</AppText>
        <View accessibilityRole="radiogroup" style={[styles.choices, { backgroundColor: colors.background }]}>
          {themeChoices.map(({ value, label }) => {
            const selected = value === choice;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setChoice(value)}
                style={[styles.choice, selected && { backgroundColor: colors.accent }]}>
                <AppText color={selected ? colors.background : colors.muted}>{label}</AppText>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card>
        <Row label="Tutor language" value="Coming soon" />
        <Row label="Account" value="Coming soon" line />
        <Row label="Privacy" value="Coming soon" line />
        <Row label="App version" value={Constants.expoConfig?.version ?? 'Unknown'} line />
      </Card>
    </Screen>
  );
}

function Row({ label, value, line }: { label: string; value: string; line?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, line && { borderTopWidth: 1, borderTopColor: colors.border }]}>
      <AppText style={styles.rowLabel}>{label}</AppText>
      <AppText color={colors.muted}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  choices: { borderRadius: 14, flexDirection: 'row', marginTop: 16, padding: 4 },
  choice: {
    alignItems: 'center',
    borderRadius: 11,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 4,
  },
  row: { flexDirection: 'row', gap: 12, justifyContent: 'space-between', paddingVertical: 14 },
  rowLabel: { flexShrink: 1 },
});
