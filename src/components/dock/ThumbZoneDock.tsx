import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AcousticState } from '../../types/finding';
import { HUD } from '../../theme/hud';

interface ThumbZoneDockProps {
  acousticState: AcousticState;
  onHoldStart: () => void;
  onHoldEnd: () => void;
  onTapDispatch: () => void;
  onPhoto: () => void;
}

export function ThumbZoneDock({
  acousticState,
  onHoldStart,
  onHoldEnd,
  onTapDispatch,
  onPhoto,
}: ThumbZoneDockProps) {
  const pttLabel =
    acousticState === 'LISTENING'
      ? 'RECORDING…'
      : acousticState === 'PARSING'
        ? 'PARSING…'
        : 'HOLD TO RECORD';

  return (
    <View style={styles.dock}>
      <Pressable
        onPressIn={onHoldStart}
        onPressOut={() => {
          onHoldEnd();
          onTapDispatch();
        }}
        style={({ pressed }: { pressed: boolean }) => [
          styles.ptt,
          acousticState === 'LISTENING' && styles.pttLive,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Push to talk. Hold to record, tap to dispatch a simulated transcript."
      >
        <Text style={styles.pttKicker}>PTT</Text>
        <Text style={styles.pttLabel}>{pttLabel}</Text>
        <Text style={styles.pttHint}>Tap to log sample finding</Text>
      </Pressable>

      <Pressable
        onPress={onPhoto}
        style={({ pressed }: { pressed: boolean }) => [styles.photo, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Capture photo"
      >
        <Text style={styles.photoLabel}>PHOTO</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1.5,
    borderTopColor: HUD.border,
    backgroundColor: HUD.bg,
    minHeight: 118,
  },
  ptt: {
    flex: 1,
    minHeight: 96,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: HUD.border,
    backgroundColor: HUD.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  pttLive: {
    borderColor: HUD.listening,
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
  },
  pttKicker: {
    color: HUD.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  pttLabel: {
    color: HUD.text,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  pttHint: {
    color: HUD.textMuted,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  photo: {
    width: 96,
    minHeight: 96,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: HUD.border,
    backgroundColor: HUD.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoLabel: {
    color: HUD.text,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  pressed: {
    opacity: 0.82,
  },
});
