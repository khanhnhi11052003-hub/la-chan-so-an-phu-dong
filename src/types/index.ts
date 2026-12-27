export type AudienceGroup = 'all' | 'elderly' | 'vendor' | 'student_worker';

export type FontScale = 'normal' | 'large' | 'xlarge';

export type MainTab = 'alerts' | 'check30s' | 'skills' | 'community';

export interface CommunityReport {
  id: string;
  category: string;
  suspectInfo: string;
  description: string;
  locationHint: string;
  createdAt: string;
  status: 'pending_review';
}

export interface AlertItem {
  id: string;
  title: string;
  shortSummary: string;
  audience: Exclude<AudienceGroup, 'all'>[];
  audienceLabel: string;
  severity: 'high' | 'medium';
  icon: string;
  keywords: string[];
  mantra: string;
  signs: string[];
  realStory: string;
  immediateSteps: string[];
  updatedAt: string;
  source: string;
}

export interface ChecklistSign {
  id: string;
  keyword: string;
  text: string;
  helper: string;
  isCritical: boolean;
  weight: number;
}

export interface SkillItem {
  id: string;
  title: string;
  summary: string;
  audienceLabel: string;
  icon: string;
  keywords: string[];
  mantra: string;
  steps: string[];
  tip: string;
}

export interface HotlineItem {
  id: string;
  name: string;
  number: string;
  displayNumber: string;
  category: 'police' | 'report' | 'bank';
  note: string;
}

export type RiskLevel = 'safe' | 'caution' | 'warning' | 'danger';

export interface RiskEvaluation {
  level: RiskLevel;
  headline: string;
  summary: string;
  actions: string[];
  openSosRecommended: boolean;
}

export interface LinkScanResult {
  level: RiskLevel;
  headline: string;
  reasons: string[];
  advice: string;
}
