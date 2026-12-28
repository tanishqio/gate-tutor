import { Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { useTheme } from '@/theme/theme-provider';

function tabIcon(name: SymbolViewProps['name']) {
  return function TabIcon({ color, size }: { color: SymbolViewProps['tintColor']; size: number }) {
    return <SymbolView name={name} tintColor={color} size={size} />;
  };
}

const learnIcon = tabIcon({ ios: 'book', android: 'menu_book', web: 'menu_book' });
const progressIcon = tabIcon({ ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' });
const settingsIcon = tabIcon({ ios: 'gearshape', android: 'settings', web: 'settings' });

export default function TabLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: 'Inter', fontSize: 13, fontWeight: '600' },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Learn', tabBarIcon: learnIcon }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: progressIcon }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: settingsIcon }} />
    </Tabs>
  );
}
