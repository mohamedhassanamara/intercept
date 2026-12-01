import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { deleteDocumentFile, deleteTempFile, documentFileExists, documentFileUri, importIntoDocuments } from '@/services/media';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, spacing } from '@/theme/theme';

const MAX_SECONDS = 60;

export function VoiceNoteRecorder() {
  const savedPath = useAppStore((s) => s.settings?.voiceNoteUri ?? null);
  const saveSettings = useAppStore((s) => s.saveSettings);

  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const recorderState = useAudioRecorderState(recorder, 250);
  const player = useAudioPlayer(null);
  const playerStatus = useAudioPlayerStatus(player);

  const [pendingUri, setPendingUri] = useState<string | null>(null); // fresh recording in cache
  const [busy, setBusy] = useState(false);
  const wasRecording = useRef(false);

  // Fires when recording stops, whether by the Stop button or the 60 s limit.
  useEffect(() => {
    if (wasRecording.current && !recorderState.isRecording) {
      setPendingUri(recorder.uri);
      void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    }
    wasRecording.current = recorderState.isRecording;
  }, [recorderState.isRecording, recorder]);

  async function startRecording() {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      if (permission.canAskAgain) {
        Alert.alert('Microphone needed', 'Intercept needs the microphone only to record your voice note.');
      } else {
        Alert.alert('Microphone is off', 'Turn on microphone access for Intercept in Settings.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => void Linking.openSettings() },
        ]);
      }
      return;
    }
    player.pause();
    deleteTempFile(pendingUri);
    setPendingUri(null);
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record({ forDuration: MAX_SECONDS });
  }

  async function stopRecording() {
    await recorder.stop();
  }

  function play(uri: string) {
    player.replace({ uri });
    player.play();
  }

  async function keep() {
    if (!pendingUri) return;
    setBusy(true);
    try {
      player.pause();
      const relativePath = await importIntoDocuments(pendingUri, 'voice', 'day-one');
      const previous = savedPath;
      await saveSettings({ voiceNoteUri: relativePath });
      deleteDocumentFile(previous);
      setPendingUri(null);
    } catch (e) {
      Alert.alert('Could not save the recording', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function discard() {
    player.pause();
    deleteTempFile(pendingUri);
    setPendingUri(null);
  }

  function removeSaved() {
    Alert.alert('Delete your voice note?', 'SOS sessions will show the written affirmation instead.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          player.pause();
          deleteDocumentFile(savedPath);
          void saveSettings({ voiceNoteUri: null });
        },
      },
    ]);
  }

  const hasSaved = documentFileExists(savedPath);
  const seconds = Math.floor(recorderState.durationMillis / 1000);

  if (recorderState.isRecording) {
    return (
      <View style={styles.box}>
        <Text style={styles.recording} accessibilityLiveRegion="polite">
          ● Recording {seconds}s / {MAX_SECONDS}s
        </Text>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' }}>
          <View
            style={{
              height: '100%',
              backgroundColor: colors.danger,
              width: `${Math.round(Math.min(1, Math.max(0, ((recorderState.metering ?? -60) + 60) / 60)) * 100)}%`,
            }}
          />
        </View>
        <PrimaryButton variant="danger" title="Stop" onPress={() => void stopRecording()} />
      </View>
    );
  }

  if (pendingUri) {
    return (
      <View style={styles.box}>
        <Text style={styles.text}>New recording ready.</Text>
        <PrimaryButton
          variant="secondary"
          title={playerStatus.playing ? 'Playing…' : 'Play preview'}
          onPress={() => play(pendingUri)}
        />
        <View style={styles.row}>
          <View style={styles.flex}>
            <PrimaryButton variant="secondary" title="Discard" onPress={discard} />
          </View>
          <View style={styles.flex}>
            <PrimaryButton title={busy ? 'Saving…' : 'Keep'} disabled={busy} onPress={() => void keep()} />
          </View>
        </View>
      </View>
    );
  }

  if (hasSaved && savedPath) {
    return (
      <View style={styles.box}>
        <Text style={styles.text}>Your voice note is saved on this phone.</Text>
        <PrimaryButton
          variant="secondary"
          title={playerStatus.playing ? 'Playing…' : 'Play'}
          onPress={() => play(documentFileUri(savedPath))}
        />
        <View style={styles.row}>
          <View style={styles.flex}>
            <PrimaryButton variant="secondary" title="Re-record" onPress={() => void startRecording()} />
          </View>
          <View style={styles.flex}>
            <PrimaryButton variant="danger" title="Delete" onPress={removeSaved} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.box}>
      <Text style={styles.text}>
        Up to {MAX_SECONDS} seconds. Tell your future self why you are doing this and how good today feels.
      </Text>
      <PrimaryButton title="Record voice note" onPress={() => void startRecording()} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  text: {
    color: colors.text,
    fontSize: font.body,
    lineHeight: 22,
  },
  recording: {
    color: colors.danger,
    fontSize: font.body,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
});
