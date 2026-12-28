import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Step 1 test screen: proves that the app can be built and runs on a phone.
// It will be replaced by the real screens.
export default function TestScreen() {
  const [taps, setTaps] = useState(0);
  const dark = useColorScheme() === 'dark';
  const colors = dark ? darkColors : lightColors;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>GATE Tutor</Text>
        <Text style={[styles.message, { color: colors.muted }]}>
          Step 1: the app is running on this phone.
        </Text>
        <Text style={[styles.message, { color: colors.muted }]}>Android API {Platform.Version}</Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => setTaps((count) => count + 1)}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.button, opacity: pressed ? 0.7 : 1 },
          ]}>
          <Text style={[styles.buttonText, { color: colors.buttonText }]}>Tap to test</Text>
        </Pressable>

        <Text style={[styles.message, { color: colors.text }]}>Taps: {taps}</Text>
      </View>
    </SafeAreaView>
  );
}

const lightColors = {
  background: '#FFFFFF',
  text: '#14171F',
  muted: '#5B6270',
  button: '#1F5FD0',
  buttonText: '#FFFFFF',
};

const darkColors = {
  background: '#101319',
  text: '#F2F4F8',
  muted: '#A6AEBD',
  button: '#8DB4FF',
  buttonText: '#0B1220',
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  title: { fontSize: 32, fontWeight: '700' },
  message: { fontSize: 16, textAlign: 'center' },
  button: { borderRadius: 12, marginTop: 16, paddingHorizontal: 32, paddingVertical: 16 },
  buttonText: { fontSize: 18, fontWeight: '600' },
});
