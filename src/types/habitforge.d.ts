declare module "../../habitforge.mjs" {
  export interface TopicItem {
    id: string;
    name: string;
    question: string;
    reference: string;
    example: string;
    warmup: string;
  }

  export interface TrackDefinition {
    title: string;
    description: string;
    topics: TopicItem[];
  }

  export interface ScanTopicResult {
    id: string;
    name: string;
    state: "solid" | "rusty" | "faded";
    probabilities: {
      solid: number;
      rusty: number;
      faded: number;
    };
    score: number;
    confidence: number;
    refresher: string;
    warmup: string;
  }

  export const tracks: Record<string, TrackDefinition>;
  export function buildScan(
    trackId: string,
    responses: Record<string, string>,
    topicId?: string
  ): Record<string, unknown>;
  export function parseScan(
    trackId: string,
    data: Record<string, unknown>,
    topicId?: string
  ): ScanTopicResult[];
}
