import type { AgentResponse, BrandMention, Run } from './types';

interface SnapshotEvidence {
  mentions: BrandMention[];
  prompts: { prompt_number: number; prompt_text: string }[];
  responses: AgentResponse[];
}

export interface TrackerHistory {
  promptsChanged: boolean;
  coverageChanged: boolean;
  rows: {
    name: string;
    values: {
      mentions: number;
      usableAnswers: number;
      firstPlaces: number;
      rankedAnswers: number;
    }[];
  }[];
}

export function previousDatedRun(runs: Run[], selected: Run): Run | undefined;
export function compareTrackerSnapshots(previous: SnapshotEvidence, current: SnapshotEvidence): TrackerHistory | null;
