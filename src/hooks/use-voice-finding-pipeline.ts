import { useState, useCallback, useRef } from 'react';
import {
  getMissingSlots,
  LOFT_DEFECT_DEFINITIONS,
  type LoftDefectId,
  type LoftDefectSlots,
} from '../domain/ontology/loft-room-ontology';
import { parseVoiceMacro } from '../lib/voice-macro-parser';
import { SIMULATED_SURVEY_BEATS } from '../data/simulated-survey-beats';
import type { AcousticState, Finding, RoomContext } from '../types/finding';

const persistenceAdapter = {
  saveFinding: async (finding: Finding): Promise<void> => {
    console.warn('Using mock persistenceAdapter.saveFinding', finding);
  },
  updateFinding: async (finding: Finding): Promise<void> => {
    console.warn('Using mock persistenceAdapter.updateFinding', finding);
  },
};

const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function toLoftSlots(slots: Record<string, string | null>): LoftDefectSlots {
  return {
    location: slots.location ?? undefined,
    referral: slots.referral ?? undefined,
    measurement: slots.measurement ?? undefined,
  };
}

function rebuildClause(finding: Finding): Finding {
  const defectId = finding.defectId as LoftDefectId | null | undefined;
  if (!defectId || !LOFT_DEFECT_DEFINITIONS[defectId]) {
    return finding;
  }

  const loftSlots = toLoftSlots(finding.slots);
  const missing = getMissingSlots(defectId, loftSlots);
  const definition = LOFT_DEFECT_DEFINITIONS[defectId];
  const clause =
    missing.length === 0
      ? definition.generateClause(loftSlots, finding.conditionRating)
      : finding.clause;

  return {
    ...finding,
    missingRequiredSlots: missing.length > 0 ? missing : undefined,
    clause,
  };
}

export function useVoiceFindingPipeline(initialRoom?: RoomContext) {
  const [acousticState, setAcousticState] = useState<AcousticState>('STANDBY');
  const [findings, setFindings] = useState<Finding[]>([]);
  const [activeRoom, setActiveRoom] = useState<RoomContext | null>(initialRoom ?? null);
  const beatIndexRef = useRef(0);

  const processTranscript = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      setAcousticState('PARSING');
      try {
        const parsed = parseVoiceMacro(text);
        const missing = parsed.missingRequiredSlots ?? parsed.missingSlots;

        const newFinding: Finding = {
          id: createId(),
          roomId: activeRoom?.id,
          createdAt: Date.now(),
          photoCount: 0,
          type: parsed.defectId ?? 'GENERAL_FINDING',
          defectId: parsed.defectId,
          slots: parsed.slots,
          missingRequiredSlots: missing.length > 0 ? missing : undefined,
          conditionRating: parsed.conditionRating ?? undefined,
          clause: parsed.ricsClause ?? undefined,
        };

        setFindings((prev) => [...prev, newFinding]);
        await persistenceAdapter.saveFinding(newFinding);
      } catch (error) {
        console.error('Failed to process transcript:', error);
      } finally {
        setAcousticState('STANDBY');
      }
    },
    [activeRoom],
  );

  const dispatchNextSimulatedTranscript = useCallback(async () => {
    const beat = SIMULATED_SURVEY_BEATS[beatIndexRef.current % SIMULATED_SURVEY_BEATS.length];
    beatIndexRef.current += 1;
    await processTranscript(beat.transcript);
  }, [processTranscript]);

  const dismissMissingSlotNudge = useCallback((findingId: string) => {
    setFindings((prev) =>
      prev.map((finding) => {
        if (finding.id !== findingId) return finding;
        const updatedFinding = { ...finding, nudgeDismissed: true };
        persistenceAdapter.updateFinding(updatedFinding).catch(console.error);
        return updatedFinding;
      }),
    );
  }, []);

  const fillMissingSlot = useCallback((findingId: string, slotName: string, value: string) => {
    setFindings((prev) =>
      prev.map((finding) => {
        if (finding.id !== findingId) return finding;
        const updatedFinding = rebuildClause({
          ...finding,
          slots: { ...finding.slots, [slotName]: value },
        });
        persistenceAdapter.updateFinding(updatedFinding).catch(console.error);
        return updatedFinding;
      }),
    );
  }, []);

  const attachPhotoToLatest = useCallback(() => {
    setFindings((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const updatedFinding: Finding = {
        ...last,
        photoCount: (last.photoCount ?? 0) + 1,
      };
      persistenceAdapter.updateFinding(updatedFinding).catch(console.error);
      return [...prev.slice(0, -1), updatedFinding];
    });
  }, []);

  return {
    acousticState,
    setAcousticState,
    findings,
    activeRoom,
    setActiveRoom,
    processTranscript,
    dispatchNextSimulatedTranscript,
    dismissMissingSlotNudge,
    fillMissingSlot,
    attachPhotoToLatest,
  };
}

export type { AcousticState, Finding, RoomContext } from '../types/finding';
