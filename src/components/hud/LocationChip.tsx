import { StyleSheet, Text, View } from 'react-native';
import { HUD } from '../../theme/hud';

interface LocationChipProps {
  roomName: string;
}

export function LocationChip({ roomName }: LocationChipProps) {
  return (
    <View style={styles.chip} accessibilityRole="text">
      <Text style={styles.value}>ROOM: {roomName.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: HUD.border,
    backgroundColor: HUD.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    maxWidth: '64%',
  },
  value: {
    color: HUD.text,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
    flexShrink: 1,
  },
});
