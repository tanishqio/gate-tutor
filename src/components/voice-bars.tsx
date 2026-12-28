import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const heights = [44, 84, 120, 84, 44];
const RESTING = 0.25; // share of the full height

/** Five bars that move while the tutor is speaking and rest while it listens. */
export function VoiceBars({ moving, color }: { moving: boolean; color: string }) {
  return (
    <View accessible={false} style={styles.bars}>
      {heights.map((height, index) => (
        <Bar key={index} height={height} delay={index * 110} moving={moving} color={color} />
      ))}
    </View>
  );
}

type BarProps = { height: number; delay: number; moving: boolean; color: string };

function Bar({ height, delay, moving, color }: BarProps) {
  const scale = useSharedValue(RESTING);

  useEffect(() => {
    scale.set(
      moving
        ? withDelay(delay, withRepeat(withTiming(1, { duration: 380 }), -1, true))
        : withTiming(RESTING, { duration: 200 })
    );
    return () => cancelAnimation(scale);
  }, [delay, moving, scale]);

  const style = useAnimatedStyle(() => ({ height: height * scale.get() }));
  return <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  bars: { alignItems: 'center', flexDirection: 'row', gap: 10, height: 120, justifyContent: 'center' },
  bar: { borderRadius: 10, width: 20 },
});
