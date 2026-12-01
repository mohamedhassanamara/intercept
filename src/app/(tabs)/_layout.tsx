import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { colors } from '@/theme/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type TabIconArgs = {
  color: ColorValue;
  size: number;
  focused: boolean;
};

// Returns the function the tab bar calls to draw each icon.
function tabIcon(active: IconName, inactive: IconName) {
  return function TabIcon({ color, size, focused }: TabIconArgs) {
    return (
      <Ionicons
        name={focused ? active : inactive}
        size={size}
        color={typeof color === 'string' ? color : colors.text}
      />
    );
  };
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: tabIcon('pulse', 'pulse-outline') }} />
      <Tabs.Screen
        name="milestones"
        options={{ title: 'Milestones', tabBarIcon: tabIcon('trophy', 'trophy-outline') }}
      />
      <Tabs.Screen name="log" options={{ title: 'Log', tabBarIcon: tabIcon('create', 'create-outline') }} />
      <Tabs.Screen
        name="insights"
        options={{ title: 'Insights', tabBarIcon: tabIcon('stats-chart', 'stats-chart-outline') }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Settings', tabBarIcon: tabIcon('settings', 'settings-outline') }}
      />
    </Tabs>
  );
}
