import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { documentFileExists, documentFileUri } from '@/services/media';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, spacing } from '@/theme/theme';

export function VoicePhase({ affirmation }: { affirmation: string }) {
  const savedPath = useAppStore((s) => s.settings?.voiceNoteUri ?? null);
  const playableUri = useMemo(
    () => (savedPath && documentFileExists(savedPath) ? documentFileUri(savedPath) : null),
    [savedPath],
  );
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  // Start playback once when this phase appears.
  useEffect(() => {
    if (!playableUri) return;
    let cancelled = false;
    void setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).then(() => {
      if (cancelled) return;
      player.replace({ uri: playableUri });
      player.play();
    });
    return () => {
      cancelled = true;
    };
  }, [playableUri, player]);

  function replay() {
    void player.seekTo(0).then(() => player.play());
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>{playableUri ? 'Listen to yourself' : 'Remember'}</Text>
      <Text style={styles.affirmation}>{affirmation}</Text>
      {playableUri ? (
        <PrimaryButton
          variant="secondary"
          title={status.playing ? 'Playing your voice note…' : 'Play your voice note again'}
          disabled={status.playing}
          onPress={replay}
        />
      ) : (
        <Text style={styles.note}>Record a day-one voice note in Settings to hear yourself here.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  kicker: {
    color: colors.textMuted,
    fontSize: font.small,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  affirmation: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 34,
  },
  note: {
    color: colors.textMuted,
    fontSize: font.small,
    textAlign: 'center',
  },
});
