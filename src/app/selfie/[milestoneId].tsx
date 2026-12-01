import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/PrimaryButton';
import { findMilestone, isUnlocked } from '@/domain/milestones';
import { deleteTempFile, importIntoDocuments } from '@/services/media';
import * as haptics from '@/services/haptics';
import { useAppStore } from '@/store/useAppStore';
import { colors, font, radius, spacing } from '@/theme/theme';

export default function SelfieScreen() {
  const { milestoneId } = useLocalSearchParams<{ milestoneId: string }>();
  const settings = useAppStore((s) => s.settings);
  const setSelfie = useAppStore((s) => s.setSelfie);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturedUri, setCapturedUri] = useState<string | null>(null); // temporary, in cache
  const [busy, setBusy] = useState(false);

  const milestone = milestoneId ? findMilestone(milestoneId) : undefined;

  function close() {
    deleteTempFile(capturedUri);
    router.back();
  }

  async function capture() {
    if (!cameraRef.current || !cameraReady || busy) return;
    setBusy(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo) {
        haptics.tap();
        setCapturedUri(photo.uri);
      }
    } catch (e) {
      Alert.alert('Could not take the photo', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function retake() {
    deleteTempFile(capturedUri);
    setCapturedUri(null);
    setCameraReady(false);
  }

  async function keepPhoto() {
    if (!capturedUri || !milestone) return;
    setBusy(true);
    try {
      const relativePath = await importIntoDocuments(capturedUri, 'selfies', `selfie-${milestone.id}`);
      await setSelfie({ milestoneId: milestone.id, uri: relativePath, takenAt: Date.now() });
      router.back();
    } catch (e) {
      setBusy(false);
      Alert.alert('Could not save the selfie', e instanceof Error ? e.message : String(e));
    }
  }

  // ----- guard states -----

  if (!milestone || !settings) {
    return <Message title="Milestone not found" onClose={close} />;
  }

  if (!isUnlocked(milestone, Date.now() - settings.quitAt)) {
    return <Message title="Still locked" body="You can take this selfie once the milestone unlocks." onClose={close} />;
  }

  if (!permission) {
    return <View style={styles.black} />; // permission status still loading
  }

  if (!permission.granted) {
    return (
      <Message
        title="Camera access"
        body="Intercept uses the front camera only for milestone selfies. Photos never leave this phone."
        onClose={close}
        action={
          permission.canAskAgain
            ? { label: 'Allow camera', onPress: () => void requestPermission() }
            : { label: 'Open Settings', onPress: () => void Linking.openSettings() }
        }
      />
    );
  }

  // ----- preview after capture -----

  if (capturedUri) {
    return (
      <SafeAreaView style={styles.black}>
        <Image source={{ uri: capturedUri }} style={styles.preview} accessibilityLabel="Your selfie preview" />
        <View style={styles.actions}>
          <View style={styles.flex}>
            <PrimaryButton variant="secondary" title="Retake" disabled={busy} onPress={retake} />
          </View>
          <View style={styles.flex}>
            <PrimaryButton title={busy ? 'Saving…' : 'Use photo'} disabled={busy} onPress={() => void keepPhoto()} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ----- live camera -----

  return (
    <SafeAreaView style={styles.black}>
      <View style={styles.topBar}>
        <Text style={styles.title}>{milestone.label}: {milestone.title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close camera" onPress={close} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="front"
        mirror
        onCameraReady={() => setCameraReady(true)}
        onMountError={(event) => Alert.alert('Camera unavailable', event.message)}
      />
      <View style={styles.shutterRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take selfie"
          disabled={!cameraReady || busy}
          onPress={() => void capture()}
          style={({ pressed }) => [styles.shutter, (pressed || !cameraReady) && styles.shutterDim]}
        />
      </View>
    </SafeAreaView>
  );
}

type MessageProps = {
  title: string;
  body?: string;
  onClose: () => void;
  action?: { label: string; onPress: () => void };
};

function Message({ title, body, onClose, action }: MessageProps) {
  return (
    <SafeAreaView style={[styles.black, styles.messageWrap]}>
      <Text style={styles.messageTitle}>{title}</Text>
      {body ? <Text style={styles.messageBody}>{body}</Text> : null}
      {action ? <PrimaryButton title={action.label} onPress={action.onPress} /> : null}
      <PrimaryButton variant="secondary" title="Close" onPress={onClose} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  black: {
    flex: 1,
    backgroundColor: '#000000',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    color: '#FFFFFF',
    fontSize: font.body,
    fontWeight: '700',
    flexShrink: 1,
  },
  close: {
    color: '#FFFFFF',
    fontSize: 22,
  },
  camera: {
    flex: 1,
    marginHorizontal: spacing.md,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  shutterRow: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFFFFF',
    borderWidth: 5,
    borderColor: colors.primary,
  },
  shutterDim: {
    opacity: 0.5,
  },
  preview: {
    flex: 1,
    margin: spacing.md,
    borderRadius: radius.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  flex: {
    flex: 1,
  },
  messageWrap: {
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.bg,
  },
  messageTitle: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: '800',
    textAlign: 'center',
  },
  messageBody: {
    color: colors.textMuted,
    fontSize: font.body,
    textAlign: 'center',
    lineHeight: 22,
  },
});
