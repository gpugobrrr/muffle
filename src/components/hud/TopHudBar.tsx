import { StyleSheet, View } from 'react-native';
import type { AcousticState } from '../../types/finding';
import { HUD } from '../../theme/hud';
import { AcousticStatusPill } from './AcousticStatusPill';
import { LocationChip } from './LocationChip';

interface TopHudBarProps {
  roomName: string;
  acousticState: AcousticState;
}

export function TopHudBar({ roomName, acousticState }: TopHudBarProps) {
  return (
    <View style={styles.bar}>
      <LocationChip roomName={roomName} />
      <AcousticStatusPill state={acousticState} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: HUD.border,
    backgroundColor: HUD.bg,
    gap: 10,
  },
});
