import { Pressable, StyleSheet, Text } from 'react-native';
import { HUD } from '../../theme/hud';

const SLOT_LABELS: Record<string, string> = {
  location: '+ Add location',
  measurement: '+ Add measurement',
  referral: '+ Add referral',
};

interface NudgeChipProps {
  slotName: string;
  onPress: () => void;
}

export function NudgeChip({ slotName, onPress }: NudgeChipProps) {
  const label = SLOT_LABELS[slotName] ?? `+ Add ${slotName}`;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }: { pressed: boolean }) => [styles.chip, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1.5,
    borderColor: HUD.amber,
    backgroundColor: HUD.amberFill,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  pressed: {
    opacity: 0.75,
  },
  text: {
    color: HUD.amberText,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
