import { StyleSheet, Text, View } from 'react-native';
import type { ConditionRating } from '../../types/finding';
import { CR_COLORS } from '../../theme/hud';

interface ConditionRatingBadgeProps {
  rating: ConditionRating;
}

export function ConditionRatingBadge({ rating }: ConditionRatingBadgeProps) {
  const color = CR_COLORS[rating];
  return (
    <View style={[styles.badge, { borderColor: color, backgroundColor: `${color}22` }]}>
      <Text style={[styles.text, { color }]}>{rating}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1.5,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 48,
    alignItems: 'center',
  },
  text: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});
