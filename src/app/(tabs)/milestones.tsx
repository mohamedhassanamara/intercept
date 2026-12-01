import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MilestoneCard } from '@/components/milestones/MilestoneCard';
import { MoneyTracker } from '@/components/milestones/MoneyTracker';
import { ChoiceChips } from '@/components/ChoiceChips';
import { ScreenTitle } from '@/components/ScreenTitle';
import { isUnlocked, MILESTONE_NOTE, MILESTONES } from '@/domain/milestones';
import { useNow } from '@/hooks/useNow';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, spacing } from '@/theme/theme';

const FILTERS = ['All', 'Unlocked', 'Upcoming'] as const;
type Filter = (typeof FILTERS)[number];

export default function MilestonesScreen() {
  const settings = useAppStore((s) => s.settings);
  const now = useNow(1_000);

  const [filter, setFilter] = useState<Filter>('All');

  if (!settings) return null;

  const elapsedMs = Math.max(0, now - settings.quitAt);
  const visible = MILESTONES.filter((m) =>
    filter === 'All' ? true : filter === 'Unlocked' ? isUnlocked(m, elapsedMs) : !isUnlocked(m, elapsedMs),
  );
  const unlockedCount = MILESTONES.filter((m) => isUnlocked(m, elapsedMs)).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>

      <FlatList
        data={visible}
        keyExtractor={(m) => m.id}
        extraData={now}
        renderItem={({ item, index }) => (
          <MilestoneCard milestone={item} elapsedMs={elapsedMs} isLast={index === visible.length - 1} />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenTitle title="Milestones" subtitle={`${unlockedCount} of ${MILESTONES.length} unlocked`} />
            <Text style={styles.note}>{MILESTONE_NOTE}</Text>
            <ChoiceChips options={FILTERS} value={filter} onChange={setFilter} />
          </View>
        }

        ListFooterComponent={<MoneyTracker />}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.xl,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  note: {
    color: colors.textMuted,
    fontSize: font.small,
    lineHeight: 19,
  },
});
