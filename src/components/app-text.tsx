import { StyleSheet, Text, type TextProps } from 'react-native';

import { useTheme } from '@/theme/theme-provider';

type Props = TextProps & {
  size?: keyof typeof sizes;
  color?: string;
};

export function AppText({ size = 'body', color, style, ...rest }: Props) {
  const { colors } = useTheme();
  return <Text style={[styles.font, sizes[size], { color: color ?? colors.text }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  font: { fontFamily: 'Inter' },
});

const sizes = StyleSheet.create({
  huge: { fontSize: 56, lineHeight: 62, fontWeight: '700', letterSpacing: -2 },
  big: { fontSize: 40, lineHeight: 46, fontWeight: '700', letterSpacing: -1.2 },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.6 },
  body: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  small: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
});
