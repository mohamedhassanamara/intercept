import { useState } from 'react';
import { Alert, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Section } from '@/components/Section';
import { computeProgress } from '@/domain/calc';
import { formatMoney, parseDecimal } from '@/domain/format';
import { allocateSavings } from '@/domain/wishlist';
import { useNow } from '@/hooks/useNow';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, spacing } from '@/theme/theme';

export function MoneyTracker() {
  const settings = useAppStore((s) => s.settings);
  const events = useAppStore((s) => s.events);
  const wishlist = useAppStore((s) => s.wishlist);
  const addWish = useAppStore((s) => s.addWish);
  const removeWish = useAppStore((s) => s.removeWish);
  const now = useNow(60_000); // money only needs a minute-level refresh
  const [title, setTitle] = useState('');
  const [priceText, setPriceText] = useState('');

  if (!settings) return null;

  const currency = settings.currency;
  const saved = computeProgress(settings, events, now).moneySaved;
  const progress = allocateSavings(saved, wishlist);
  const price = parseDecimal(priceText);
  const canAdd = title.trim().length > 0 && price !== null && price > 0;

  async function add() {
    if (!canAdd || price === null) return;
    await addWish(title.trim(), price);
    setTitle('');
    setPriceText('');
    Keyboard.dismiss();
  }

  function confirmRemove(id: number, name: string) {
    Alert.alert(`Remove "${name}"?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => void removeWish(id) },
    ]);
  }

  return (
    <Section
      title="Money tracker"
      description={`${formatMoney(saved, currency)} not spent on cigarettes so far. Your wishlist fills cheapest first, like a savings jar. Long-press an item to remove it.`}
    >
      {progress.length === 0 ? <Text style={styles.empty}>Add something you would enjoy buying instead.</Text> : null}

      {progress.map((p) => (
        <Pressable
          key={p.item.id}
          onLongPress={() => confirmRemove(p.item.id, p.item.title)}
          accessibilityHint="Long press to remove"
          style={styles.item}
        >
          <View style={styles.itemHeader}>
            <Text style={styles.itemTitle}>{p.item.title}</Text>
            <Text style={styles.itemPrice}>{formatMoney(p.item.price, currency)}</Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${Math.round(p.fraction * 100)}%` },
                p.affordable && styles.fillDone,
              ]}
            />
          </View>
          <Text style={p.affordable ? styles.done : styles.remaining}>
            {p.affordable ? 'Covered. Treat yourself.' : `${formatMoney(p.remaining, currency)} to go`}
          </Text>
        </Pressable>
      ))}

      <View style={styles.form}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Wish (e.g. running shoes)"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, styles.flex2]}
          accessibilityLabel="Wishlist item name"
          maxLength={40}
        />
        <TextInput
          value={priceText}
          onChangeText={setPriceText}
          placeholder="Price"
          placeholderTextColor={colors.textMuted}
          keyboardType="decimal-pad"
          style={[styles.input, styles.flex1]}
          accessibilityLabel="Wishlist item price"
          maxLength={8}
        />
      </View>
      <PrimaryButton variant="secondary" title="Add to wishlist" disabled={!canAdd} onPress={() => void add()} />
    </Section>
  );
}

const styles = StyleSheet.create({
  empty: {
    color: colors.textMuted,
    fontSize: font.small,
  },
  item: {
    gap: spacing.xs,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  itemTitle: {
    color: colors.text,
    fontSize: font.body,
    flexShrink: 1,
  },
  itemPrice: {
    color: colors.textMuted,
    fontSize: font.body,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  fillDone: {
    backgroundColor: colors.success,
  },
  remaining: {
    color: colors.textMuted,
    fontSize: font.small,
  },
  done: {
    color: colors.success,
    fontSize: font.small,
    fontWeight: '700',
  },
  form: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: font.body,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  flex2: {
    flex: 2,
  },
  flex1: {
    flex: 1,
  },
});
