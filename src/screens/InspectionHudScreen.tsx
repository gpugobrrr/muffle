import { useCallback, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThumbZoneDock } from '../components/dock/ThumbZoneDock';
import { FindingCard } from '../components/findings/FindingCard';
import { TopHudBar } from '../components/hud/TopHudBar';
import { useVoiceFindingPipeline } from '../hooks/use-voice-finding-pipeline';
import { HUD } from '../theme/hud';
import type { Finding } from '../types/finding';

const ROOF_VOID = { id: 'roof-void', name: 'Roof Void' };

const SLOT_PROMPTS: Record<string, { title: string; placeholder: string }> = {
  location: { title: 'Add location', placeholder: 'e.g. Left hip, wall plate' },
  measurement: { title: 'Add measurement', placeholder: 'e.g. 50mm, 400mm stain' },
  referral: { title: 'Add referral', placeholder: 'e.g. SE referral' },
};

export function InspectionHudScreen() {
  const {
    acousticState,
    setAcousticState,
    findings,
    dispatchNextSimulatedTranscript,
    fillMissingSlot,
    attachPhotoToLatest,
  } = useVoiceFindingPipeline(ROOF_VOID);

  const [flash, setFlash] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [slotDraft, setSlotDraft] = useState<{ findingId: string; slotName: string; value: string } | null>(
    null,
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 1600);
  }, []);

  const handleHoldStart = useCallback(() => {
    setAcousticState('LISTENING');
  }, [setAcousticState]);

  const handleHoldEnd = useCallback(() => {
    // Transcript dispatch is owned by the dock press-out; keep LISTENING until PARSING starts.
  }, []);

  const handleTapDispatch = useCallback(() => {
    void dispatchNextSimulatedTranscript();
  }, [dispatchNextSimulatedTranscript]);

  const handlePhoto = useCallback(() => {
    setFlash(true);
    setTimeout(() => setFlash(false), 120);
    attachPhotoToLatest();
    showToast(findings.length ? 'PHOTO ATTACHED' : 'PHOTO CAPTURED');
  }, [attachPhotoToLatest, findings.length, showToast]);

  const handleNudge = useCallback((finding: Finding, slotName: string) => {
    setSlotDraft({ findingId: finding.id, slotName, value: '' });
  }, []);

  const commitSlotDraft = useCallback(() => {
    if (!slotDraft?.value.trim()) {
      setSlotDraft(null);
      return;
    }
    fillMissingSlot(slotDraft.findingId, slotDraft.slotName, slotDraft.value.trim());
    setSlotDraft(null);
  }, [fillMissingSlot, slotDraft]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {flash ? <View pointerEvents="none" style={styles.flash} /> : null}

      <TopHudBar roomName="Roof Void" acousticState={acousticState} />

      {toast ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}

      <FlatList<Finding>
        data={[...findings].reverse()}
        keyExtractor={(item: { id: string }) => item.id}
        contentContainerStyle={styles.feed}
        inverted={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyKicker}>LIVE FINDINGS</Text>
            <Text style={styles.emptyTitle}>No findings in this void yet.</Text>
            <Text style={styles.emptyCopy}>
              Hold PTT to record, or tap to dispatch a simulated roof-space transcript.
            </Text>
          </View>
        }
        renderItem={({ item }: { item: Finding }) => (
          <FindingCard finding={item} onNudgePress={(slot: string) => handleNudge(item, slot)} />
        )}
      />

      <ThumbZoneDock
        acousticState={acousticState}
        onHoldStart={handleHoldStart}
        onHoldEnd={handleHoldEnd}
        onTapDispatch={handleTapDispatch}
        onPhoto={handlePhoto}
      />

      <Modal visible={!!slotDraft} transparent animationType="fade" onRequestClose={() => setSlotDraft(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalWrap}>
          <Pressable style={styles.modalScrim} onPress={() => setSlotDraft(null)} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {SLOT_PROMPTS[slotDraft?.slotName ?? '']?.title ?? 'Add detail'}
            </Text>
            <TextInput
              autoFocus
              value={slotDraft?.value ?? ''}
              onChangeText={(value: string) => setSlotDraft((prev) => (prev ? { ...prev, value } : prev))}
              placeholder={SLOT_PROMPTS[slotDraft?.slotName ?? '']?.placeholder}
              placeholderTextColor={HUD.textMuted}
              style={styles.input}
              onSubmitEditing={commitSlotDraft}
            />
            <Pressable onPress={commitSlotDraft} style={styles.modalBtn}>
              <Text style={styles.modalBtnText}>SAVE</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: HUD.bg,
  },
  feed: {
    padding: 14,
    gap: 12,
    flexGrow: 1,
    backgroundColor: HUD.bg,
  },
  empty: {
    marginTop: 36,
    borderWidth: 1.5,
    borderColor: HUD.borderDim,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 18,
    gap: 8,
  },
  emptyKicker: {
    color: HUD.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  emptyTitle: {
    color: HUD.text,
    fontSize: 18,
    fontWeight: '800',
  },
  emptyCopy: {
    color: HUD.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    opacity: 0.35,
    zIndex: 20,
  },
  toast: {
    position: 'absolute',
    top: 72,
    alignSelf: 'center',
    zIndex: 15,
    borderWidth: 1.5,
    borderColor: HUD.border,
    backgroundColor: HUD.surfaceRaised,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  toastText: {
    color: HUD.text,
    fontWeight: '800',
    letterSpacing: 1.2,
    fontSize: 12,
  },
  modalWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.72)',
  },
  modalCard: {
    backgroundColor: HUD.bg,
    borderTopWidth: 1.5,
    borderColor: HUD.border,
    padding: 16,
    gap: 12,
  },
  modalTitle: {
    color: HUD.text,
    fontSize: 16,
    fontWeight: '800',
  },
  input: {
    borderWidth: 1.5,
    borderColor: HUD.amber,
    color: HUD.text,
    backgroundColor: HUD.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 14,
    fontSize: 16,
    minHeight: 52,
  },
  modalBtn: {
    backgroundColor: HUD.amber,
    borderRadius: 12,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: {
    color: HUD.bg,
    fontWeight: '900',
    letterSpacing: 1.4,
    fontSize: 15,
  },
});
