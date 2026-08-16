export type ConditionRating = 'CR1' | 'CR2' | 'CR3';

export type LoftDefectId =
  | 'roof_spread'
  | 'insulation_deficit'
  | 'condensation_ventilation';

export interface RICSClauseStructure {
  observation: string;
  implication: string;
  recommendation: string;
}

export const MINERAL_WOOL_BENCHMARK_MM = 270;

export interface LoftDefectSlots {
  location?: string;
  referral?: string;
  measurement?: string;
}

export interface LoftDefectDefinition {
  id: LoftDefectId;
  defaultRating: ConditionRating;
  requiredSlots: readonly (keyof LoftDefectSlots)[];
  generateClause: (
    slots: LoftDefectSlots,
    rating?: ConditionRating,
  ) => RICSClauseStructure;
}

function formatReferral(referral: string): string {
  const normalized = referral.trim();
  if (/\bSE\b/i.test(normalized) || /structural\s+engineer/i.test(normalized)) {
    return 'a Structural Engineer (SE)';
  }
  if (/specialist/i.test(normalized)) {
    return 'an appropriate specialist';
  }
  return normalized;
}

export const LOFT_DEFECT_DEFINITIONS: Record<LoftDefectId, LoftDefectDefinition> = {
  roof_spread: {
    id: 'roof_spread',
    defaultRating: 'CR3',
    requiredSlots: ['location', 'referral'],
    generateClause(slots, rating = 'CR3') {
      const location = slots.location ?? 'the roof void';
      const referral = formatReferral(slots.referral ?? 'SE referral');

      return {
        observation: `Evidence of structural movement consistent with roof spread was observed at ${location}, with visible displacement of rafters and/or collar ties.`,
        implication: `Roof spread generates outward thrust at the wall plate, which may overload supporting masonry and compromise the stability of the roof structure (${rating}).`,
        recommendation: `Obtain advice from ${referral} to confirm the extent of movement, assess wall-plate restraint, and specify remedial works.`,
      };
    },
  },

  insulation_deficit: {
    id: 'insulation_deficit',
    defaultRating: 'CR2',
    requiredSlots: ['measurement'],
    generateClause(slots, rating = 'CR2') {
      const measurementMm = Number.parseInt(slots.measurement ?? '0', 10);
      const deficit = Math.max(MINERAL_WOOL_BENCHMARK_MM - measurementMm, 0);

      return {
        observation: `Loft insulation was measured at approximately ${measurementMm}mm mineral wool.`,
        implication:
          deficit > 0
            ? `Insulation depth is approximately ${deficit}mm below the ${MINERAL_WOOL_BENCHMARK_MM}mm mineral wool benchmark, resulting in reduced thermal efficiency and increased heat loss through the roof (${rating}).`
            : `Insulation depth meets or exceeds the ${MINERAL_WOOL_BENCHMARK_MM}mm mineral wool benchmark (${rating}).`,
        recommendation:
          deficit > 0
            ? `Upgrade loft insulation to achieve a minimum depth of ${MINERAL_WOOL_BENCHMARK_MM}mm mineral wool or equivalent U-value.`
            : `Maintain existing insulation and monitor for settlement or displacement over time.`,
      };
    },
  },

  condensation_ventilation: {
    id: 'condensation_ventilation',
    defaultRating: 'CR2',
    requiredSlots: ['location'],
    generateClause(slots, rating = 'CR2') {
      const location = slots.location ?? 'the roof void';

      return {
        observation: `Underside moisture staining on the roof felt was observed at ${location}, consistent with condensation within the roof void.`,
        implication: `Missing or inadequate eaves and soffit ventilation pathways restrict cross-flow air movement, promoting moisture retention and accelerating deterioration of roof timbers and underlay (${rating}).`,
        recommendation:
          'Install appropriate eaves and soffit ventilation to re-establish effective cross-flow ventilation in accordance with current building regulations.',
      };
    },
  },
};

export function getMissingSlots(
  defectId: LoftDefectId,
  slots: LoftDefectSlots,
): string[] {
  const definition = LOFT_DEFECT_DEFINITIONS[defectId];
  return definition.requiredSlots.filter((slot) => {
    const value = slots[slot];
    return value === undefined || value === null || value.trim() === '';
  });
}
