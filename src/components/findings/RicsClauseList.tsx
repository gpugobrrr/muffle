import { StyleSheet, Text, View } from 'react-native';
import type { RicsClause } from '../../types/finding';
import { HUD } from '../../theme/hud';

interface RicsClauseListProps {
  clause?: RicsClause;
}

const PARTS: { key: keyof RicsClause; label: string }[] = [
  { key: 'observation', label: 'Observation' },
  { key: 'implication', label: 'Implication' },
  { key: 'recommendation', label: 'Recommendation' },
];

export function RicsClauseList({ clause }: RicsClauseListProps) {
  return (
    <View style={styles.list}>
      {PARTS.map((part) => (
        <View key={part.key} style={styles.row}>
          <Text style={styles.bullet}>•</Text>
          <View style={styles.body}>
            <Text style={styles.label}>{part.label}</Text>
            <Text style={styles.copy}>{clause?.[part.key] || '—'}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bullet: {
    color: HUD.border,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '900',
  },
  body: {
    flex: 1,
  },
  label: {
    color: HUD.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  copy: {
    color: HUD.text,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
});
