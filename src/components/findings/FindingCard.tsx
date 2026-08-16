import { StyleSheet, Text, View } from 'react-native';
import type { Finding } from '../../types/finding';
import { HUD } from '../../theme/hud';
import { ConditionRatingBadge } from './ConditionRatingBadge';
import { NudgeChip } from './NudgeChip';
import { RicsClauseList } from './RicsClauseList';

interface FindingCardProps {
  finding: Finding;
  onNudgePress: (slotName: string) => void;
}

const formatTime = (epoch: number) => {
  const date = new Date(epoch);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export function FindingCard({ finding, onNudgePress }: FindingCardProps) {
  const rating = finding.conditionRating;
  const showNudges = !finding.nudgeDismissed && (finding.missingRequiredSlots?.length ?? 0) > 0;
  const location = finding.slots.location;
  const measurement = finding.slots.measurement;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        {rating ? <ConditionRatingBadge rating={rating} /> : null}
        <Text style={styles.type} numberOfLines={1}>
          {finding.type.replace(/_/g, ' ')}
        </Text>
        <Text style={styles.time}>{formatTime(finding.createdAt)}</Text>
      </View>

      {(location || measurement) && (
        <View style={styles.meta}>
          {location ? <Text style={styles.metaText}>LOC {location}</Text> : null}
          {measurement ? <Text style={styles.metaText}>MEAS {measurement}</Text> : null}
        </View>
      )}

      <RicsClauseList clause={finding.clause} />

      {showNudges ? (
        <View style={styles.nudges}>
          {finding.missingRequiredSlots?.map((slot) => (
            <NudgeChip key={slot} slotName={slot} onPress={() => onNudgePress(slot)} />
          ))}
        </View>
      ) : null}

      {(finding.photoCount ?? 0) > 0 ? (
        <Text style={styles.photos}>PHOTO × {finding.photoCount}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: HUD.border,
    backgroundColor: HUD.surface,
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  type: {
    flex: 1,
    color: HUD.text,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  time: {
    color: HUD.textMuted,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  meta: {
    gap: 4,
  },
  metaText: {
    color: HUD.amberText,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  nudges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photos: {
    color: HUD.parsing,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
});
