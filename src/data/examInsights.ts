import { STAGE0_INSIGHTS } from './insights/stage0';
import { STAGE1_INSIGHTS } from './insights/stage1';
import { STAGE2_INSIGHTS } from './insights/stage2';
import { STAGE3_INSIGHTS } from './insights/stage3';
import { STAGE4_INSIGHTS } from './insights/stage4';
import { LESSON_EXTRA_LAYERS } from './insights/lessonLayers';

export interface FalseTriggerItem {
  phrase: string;
  whyTrap: string;
  actualDirection: string;
}

export interface StoryMappingItem {
  disguise: string;
  model: string;
}

export interface SubtaskLadderItem {
  tier: string;
  bound: string;
  approach: string;
  complexity: string;
}

export interface LessonComboItem {
  partnerLesson: string;
  trigger: string;
  codeOrder: string;
}

export interface LessonExamInsight {
  lessonId: string;
  archetypeIds: string[];
  triggers: string[];
  questionForms: string[];
  constraints: Array<{ bound: string; targetComplexity: string; note: string }>;
  distinguish: Array<{ vs: string; signal: string }>;
  tiers: {
    thcs_ts10?: string;
    hsg_thpt?: string;
    dtqg_voi?: string;
  };
  pitfalls: string[];
  studyProtocol: string[];
  realProblems: Array<{
    slug: string;
    code: string;
    title: string;
    tier: 'thcs_ts10' | 'hsg_thpt' | 'dtqg_voi';
    examTitle: string;
    whyItMatches: string;
  }>;
  falseTriggers?: FalseTriggerItem[];
  preconditions?: string[];
  storyMappings?: StoryMappingItem[];
  subtaskLadder?: SubtaskLadderItem[];
  combos?: LessonComboItem[];
}

const BASE_INSIGHTS: Record<string, LessonExamInsight> = {
  ...STAGE0_INSIGHTS,
  ...STAGE1_INSIGHTS,
  ...STAGE2_INSIGHTS,
  ...STAGE3_INSIGHTS,
  ...STAGE4_INSIGHTS,
};

/**
 * Verified Exam Insights for all 52 lessons (0-1 .. 4-12),
 * grounded in the real 279-exam / 990-problem CPPro corpus.
 */
export const EXAM_INSIGHTS: Record<string, LessonExamInsight> = Object.fromEntries(
  Object.entries(BASE_INSIGHTS).map(([id, item]) => [
    id,
    {
      ...item,
      ...(LESSON_EXTRA_LAYERS[id] || {}),
    },
  ])
);
