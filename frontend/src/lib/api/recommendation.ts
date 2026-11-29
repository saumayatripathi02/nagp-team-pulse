import { API_URLS, request } from './http';
import type { Category } from './habit';

export type TimeBucket = 'morning' | 'afternoon' | 'evening' | 'night';

export interface TimingRecommendation {
  activityType: Category;
  bestWindow: string;
  timeBucket: TimeBucket;
  peakHour: number;
  confidence: 'high' | 'medium' | 'baseline';
  source: 'history' | 'baseline';
  sampleCount: number;
  reason: string;
}

export interface ActionSuggestion {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: 'streak' | 'timing' | 'habit' | 'balance';
  title: string;
  description: string;
  recommendedWindow: string;
  activityType?: Category;
}

export interface RecommendationReport {
  generatedAt: string;
  dataSource: 'personalized' | 'baseline';
  analyzedEvents: number;
  summary: {
    peakWindow: string;
    peakBucket: TimeBucket;
    bestWeekday: string;
    weakestWeekday: string;
    consistencyScore: number;
    activeDaysLast14: number;
  };
  bucketDistribution: Record<TimeBucket, number>;
  bestTimings: TimingRecommendation[];
  suggestions: ActionSuggestion[];
}

const base = API_URLS.recommendation;

export const recommendationApi = {
  me: (token: string) => {
    const tzOffset = new Date().getTimezoneOffset();
    return request<RecommendationReport>(base, `/recommendations/me?tzOffset=${tzOffset}`, { token });
  },
};
