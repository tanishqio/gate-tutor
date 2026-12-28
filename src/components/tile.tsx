import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/app-text';
import { tileColors, type TileColor } from '@/theme/colors';
import { useTheme } from '@/theme/theme-provider';

/** A plain card that follows light and dark mode. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.box, { backgroundColor: colors.card }, style]}>{children}</View>;
}

type StatTileProps = {
  color: TileColor;
  value: string;
  label: string;
  /** A small chart shown on the right side. */
  chart?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** A bright tile with one big number and a short label. */
export function StatTile({ color, value, label, chart, style }: StatTileProps) {
  const tile = tileColors[color];
  return (
    <View style={[styles.box, styles.stat, { backgroundColor: tile.background }, style]}>
      <View accessible accessibilityLabel={`${value} ${label}`} style={styles.statText}>
        <AppText size="huge" color={tile.text} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </AppText>
        <AppText color={tile.muted}>{label}</AppText>
      </View>
      {chart}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 18, padding: 20 },
  stat: { alignItems: 'center', flexDirection: 'row', gap: 16, justifyContent: 'space-between' },
  statText: { flexShrink: 1 },
});
