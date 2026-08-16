import type { ConditionRating, RicsClause } from '../types/finding';

export interface SimulatedSurveyBeat {
  transcript: string;
}

export const SIMULATED_SURVEY_BEATS: SimulatedSurveyBeat[] = [
  {
    transcript: 'Macro: CR3 roof spread rear slope, SE referral',
  },
  {
    transcript: 'Loft insulation 50mm mineral wool',
  },
  {
    transcript: 'Condensation no eaves vents',
  },
  {
    transcript: 'Macro: CR2 insulation mineral wool at eaves',
  },
];

export type { ConditionRating, RicsClause };
