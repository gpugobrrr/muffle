export type AcousticState = 'STANDBY' | 'LISTENING' | 'PARSING';

export type ConditionRating = 'CR1' | 'CR2' | 'CR3';

export interface RoomContext {
  id: string;
  name: string;
}

export interface RicsClause {
  observation?: string;
  implication?: string;
  recommendation?: string;
}

export interface VoiceMacroResult {
  type: string;
  slots: Record<string, string | null>;
  missingRequiredSlots?: string[];
  conditionRating?: ConditionRating;
  clause?: RicsClause;
}

export interface Finding extends VoiceMacroResult {
  id: string;
  roomId?: string;
  defectId?: string | null;
  createdAt: number;
  photoCount?: number;
  nudgeDismissed?: boolean;
}
