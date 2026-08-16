import { describe, expect, it } from 'vitest';
import { MINERAL_WOOL_BENCHMARK_MM } from '../src/domain/ontology/loft-room-ontology';
import {
  parseVoiceMacro,
  type ParsedVoiceFinding,
} from '../src/lib/voice-macro-parser';

function assertCompleteThreePartClause(result: ParsedVoiceFinding): void {
  expect(result.ricsClause).not.toBeNull();
  expect(result.ricsClause).toEqual(
    expect.objectContaining({
      observation: expect.any(String),
      implication: expect.any(String),
      recommendation: expect.any(String),
    }),
  );

  const clause = result.ricsClause!;
  expect(clause.observation.trim().length).toBeGreaterThan(0);
  expect(clause.implication.trim().length).toBeGreaterThan(0);
  expect(clause.recommendation.trim().length).toBeGreaterThan(0);
}

function slotValues(result: ParsedVoiceFinding): string[] {
  return Object.values(result.slots).filter(
    (value): value is string => typeof value === 'string' && value.length > 0,
  );
}

describe('loft voice macro parser', () => {
  describe('full shorthand macros', () => {
    it('parses CR3 roof spread with SE referral into a complete 3-part RICS clause', () => {
      const result = parseVoiceMacro(
        'Macro: CR3 roof spread rear slope, SE referral',
      );

      expect(result.defectId).toBe('roof_spread');
      expect(result.conditionRating).toBe('CR3');
      expect(result.slots.location).toBe('rear slope');
      expect(result.slots.referral).toMatch(/SE(\s+referral)?/i);
      expect(result.missingSlots).toHaveLength(0);

      assertCompleteThreePartClause(result);
      expect(result.ricsClause!.observation.toLowerCase()).toContain('rear slope');
      expect(result.ricsClause!.implication).toMatch(/CR3/);
      expect(result.ricsClause!.recommendation).toMatch(
        /structural engineer|\bSE\b/i,
      );
    });
  });

  describe('numeric insulation measurements', () => {
    it('extracts 50mm mineral wool and calculates an ~220mm deficit vs 270mm benchmark', () => {
      const result = parseVoiceMacro('Loft insulation 50mm mineral wool');

      expect(result.defectId).toBe('insulation_deficit');
      expect(result.slots.measurement).toBe('50');
      expect(result.missingSlots).toHaveLength(0);

      const measuredMm = Number.parseInt(result.slots.measurement ?? '', 10);
      const deficitMm = MINERAL_WOOL_BENCHMARK_MM - measuredMm;
      expect(deficitMm).toBe(220);

      assertCompleteThreePartClause(result);
      expect(result.ricsClause!.observation).toMatch(/50\s*mm/i);
      expect(result.ricsClause!.implication).toMatch(/220\s*mm/i);
      expect(result.ricsClause!.implication).toMatch(
        new RegExp(`${MINERAL_WOOL_BENCHMARK_MM}\\s*mm`),
      );
    });
  });

  describe('missing slot detection', () => {
    it('flags location in missingSlots when condensation has no inspectable location', () => {
      const result = parseVoiceMacro('Condensation no eaves vents');

      expect(result.defectId).toBe('condensation_ventilation');
      expect(result.missingSlots).toContain('location');
    });
  });

  describe('acoustic wake-word token stripping', () => {
    it('does not contaminate slots with leading/trailing Muffle tokens or punctuation', () => {
      const result = parseVoiceMacro(
        'Muffle go. Macro: CR3 roof spread rear slope, SE referral! Muffle stop.',
      );

      expect(result.defectId).toBe('roof_spread');
      expect(result.conditionRating).toBe('CR3');
      expect(result.slots.location).toBe('rear slope');
      expect(result.slots.referral).toMatch(/SE(\s+referral)?/i);
      expect(result.missingSlots).toHaveLength(0);

      const contaminated = /muffle|macro|\bgo\b|\bstop\b|[!?.,]/i;
      for (const value of slotValues(result)) {
        expect(value).not.toMatch(contaminated);
      }

      assertCompleteThreePartClause(result);
      const clauseBlob = [
        result.ricsClause!.observation,
        result.ricsClause!.implication,
        result.ricsClause!.recommendation,
      ].join(' ');
      expect(clauseBlob).not.toMatch(/muffle/i);
    });

    it('strips a leading Muffle go token before slot extraction', () => {
      const result = parseVoiceMacro(
        'Muffle go roof spread rear slope SE referral',
      );

      expect(result.slots.location).toBe('rear slope');
      expect(result.slots.referral).toMatch(/SE(\s+referral)?/i);
      expect(slotValues(result).join(' ')).not.toMatch(/muffle/i);
    });

    it('ignores a trailing Muffle stop token so it never becomes a slot value', () => {
      const result = parseVoiceMacro(
        'roof spread rear slope SE referral Muffle stop',
      );

      expect(result.slots.location).toBe('rear slope');
      expect(result.slots.referral).toMatch(/SE(\s+referral)?/i);
      expect(slotValues(result).join(' ')).not.toMatch(/muffle|\bstop\b/i);
    });
  });
});
