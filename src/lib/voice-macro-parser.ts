import {
  ConditionRating,
  LoftDefectId,
  LoftDefectSlots,
  LOFT_DEFECT_DEFINITIONS,
  RICSClauseStructure,
  getMissingSlots,
} from '../domain/ontology/loft-room-ontology';

export interface ParsedVoiceFinding {
  defectId: LoftDefectId | null;
  conditionRating: ConditionRating | null;
  slots: Record<string, string | null>;
  missingSlots: string[];
  missingRequiredSlots: string[];
  ricsClause: RICSClauseStructure | null;
}

const AUDIO_TRIGGER = /(?:macro\s*:|muffle\s+go|muffle\s+stop)/i;

const LEADING_TRIGGER_PATTERN = new RegExp(
  `^\\s*(?:${AUDIO_TRIGGER.source})\\s*`,
  'i',
);
const TRAILING_TRIGGER_PATTERN = new RegExp(
  `\\s*(?:${AUDIO_TRIGGER.source})\\s*$`,
  'i',
);

const CONDITION_RATING_PATTERN =
  /\b(CR[123]|urgent|structural|satisfactory)\b/i;

const MEASUREMENT_PATTERN = /(\d+)\s*(mm|cm)\b/i;

const REFERRAL_PATTERN =
  /\b(SE\s+referral|structural\s+engineer|specialist)\b/i;

const LOCATION_PHRASES = [
  'rear slope',
  'front pitch',
  'front slope',
  'party wall',
  'bitumen felt',
  'eaves',
  'front elevation',
  'rear elevation',
  'ridge line',
  'hip end',
  'valley gutter',
  'soffit',
] as const;

const DEFECT_KEYWORDS: Array<{ id: LoftDefectId; pattern: RegExp }> = [
  { id: 'roof_spread', pattern: /\b(?:rafter|collar\s+tie|roof\s+spread)\b/i },
  {
    id: 'insulation_deficit',
    pattern: /\b(?:insulation|mineral\s+wool|depth)\b/i,
  },
  {
    id: 'condensation_ventilation',
    pattern: /\b(?:condensation|felt|eaves)\b/i,
  },
];

function stripAudioTriggers(input: string): string {
  let text = input.trim();

  let changed = true;
  while (changed) {
    changed = false;
    if (LEADING_TRIGGER_PATTERN.test(text)) {
      text = text.replace(LEADING_TRIGGER_PATTERN, '').trim();
      changed = true;
    }
    if (TRAILING_TRIGGER_PATTERN.test(text)) {
      text = text.replace(TRAILING_TRIGGER_PATTERN, '').trim();
      changed = true;
    }
  }

  return text;
}

function mapConditionRating(token: string): ConditionRating {
  const normalized = token.toLowerCase();
  if (normalized === 'cr1' || normalized === 'satisfactory') {
    return 'CR1';
  }
  if (normalized === 'cr3' || normalized === 'urgent' || normalized === 'structural') {
    return 'CR3';
  }
  return 'CR2';
}

function extractConditionRating(text: string): ConditionRating | null {
  const match = text.match(CONDITION_RATING_PATTERN);
  return match ? mapConditionRating(match[1]) : null;
}

function extractMeasurement(text: string): string | null {
  const match = text.match(MEASUREMENT_PATTERN);
  if (!match) {
    return null;
  }

  const value = Number.parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const measurementMm = unit === 'cm' ? value * 10 : value;
  return String(measurementMm);
}

function extractReferral(text: string): string | null {
  const match = text.match(REFERRAL_PATTERN);
  if (!match) {
    return null;
  }
  if (/\bSE\b/i.test(match[1]) || /structural\s+engineer/i.test(match[1])) {
    return 'SE';
  }
  return match[1];
}

function isVentilationFeatureMention(phrase: string, text: string): boolean {
  if (phrase !== 'eaves' && phrase !== 'soffit') {
    return false;
  }

  return new RegExp(
    `\\b${phrase}\\s+(?:vent|vents|ventilation)\\b`,
    'i',
  ).test(text);
}

function extractLocation(text: string): string | null {
  const lowerText = text.toLowerCase();

  for (const phrase of LOCATION_PHRASES) {
    if (!lowerText.includes(phrase)) {
      continue;
    }
    if (isVentilationFeatureMention(phrase, text)) {
      continue;
    }
    return phrase;
  }

  const atMatch = text.match(
    /\b(?:at|on|to)\s+(?:the\s+)?([a-z][a-z\s-]{2,40}?)(?:\s+(?:area|zone|section|side|elevation)\b|[,.]|$)/i,
  );
  return atMatch ? atMatch[1].trim() : null;
}

function detectDefectId(text: string, slots: LoftDefectSlots): LoftDefectId | null {
  if (slots.measurement) {
    return 'insulation_deficit';
  }

  for (const { id, pattern } of DEFECT_KEYWORDS) {
    if (pattern.test(text)) {
      return id;
    }
  }

  return null;
}

function toLoftDefectSlots(
  slots: Record<string, string | null>,
): LoftDefectSlots {
  return {
    location: slots.location ?? undefined,
    referral: slots.referral ?? undefined,
    measurement: slots.measurement ?? undefined,
  };
}

export function parseVoiceMacro(input: string): ParsedVoiceFinding {
  const text = stripAudioTriggers(input);

  const slots: Record<string, string | null> = {
    location: extractLocation(text),
    referral: extractReferral(text),
    measurement: extractMeasurement(text),
  };

  const defectId = detectDefectId(text, toLoftDefectSlots(slots));
  const extractedRating = extractConditionRating(text);

  if (!defectId) {
    return {
      defectId: null,
      conditionRating: extractedRating,
      slots,
      missingSlots: [],
      missingRequiredSlots: [],
      ricsClause: null,
    };
  }

  const definition = LOFT_DEFECT_DEFINITIONS[defectId];
  const conditionRating = extractedRating ?? definition.defaultRating;
  const loftSlots = toLoftDefectSlots(slots);
  const missingSlots = getMissingSlots(defectId, loftSlots);
  const ricsClause =
    missingSlots.length === 0
      ? definition.generateClause(loftSlots, conditionRating)
      : null;

  return {
    defectId,
    conditionRating,
    slots,
    missingSlots,
    missingRequiredSlots: missingSlots,
    ricsClause,
  };
}
