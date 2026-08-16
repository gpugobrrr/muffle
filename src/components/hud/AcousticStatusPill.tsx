import { StyleSheet, Text, View } from 'react-native';
import type { AcousticState } from '../../types/finding';
import { HUD } from '../../theme/hud';

interface AcousticStatusPillProps {
  state: AcousticState;
}

const STATE_COPY: Record<AcousticState, string> = {
  STANDBY: 'STANDBY',
  LISTENING: 'LISTENING',
  PARSING: 'PARSING',
};

export function AcousticStatusPill({ state }: AcousticStatusPillProps) {
  return (
    <View
      style={[
        styles.pill,
        state === 'LISTENING' && styles.pillListening,
        state === 'PARSING' && styles.pillParsing,
      ]}
      accessibilityRole="text"
      accessibilityLabel={`Acoustic status ${STATE_COPY[state]}`}
    >
      {state === 'LISTENING' ? (
        <View style={styles.liveDot} />
      ) : (
        <View style={[styles.idleDot, state === 'PARSING' && styles.parseDot]} />
      )}
      <Text
        style={[
          styles.label,
          state === 'LISTENING' && styles.labelLive,
          state === 'PARSING' && styles.labelParse,
        ]}
      >
        {STATE_COPY[state]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: HUD.borderDim,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: HUD.surface,
  },
  pillListening: {
    borderColor: HUD.listening,
  },
  pillParsing: {
    borderColor: HUD.parsing,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: HUD.listening,
  },
  idleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: HUD.standby,
  },
  label: {
    color: HUD.text,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  labelLive: {
    color: HUD.listening,
  },
  parseDot: {
    backgroundColor: HUD.parsing,
  },
  labelParse: {
    color: HUD.parsing,
  },
});
