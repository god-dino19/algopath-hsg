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
}

/**
 * Intentionally empty shell ready to be populated by the real 990-problem local analysis pipeline.
 * Strict truthfulness rule: zero fabricated CPPro stats, problem names, or quotes.
 */
export const EXAM_INSIGHTS: Record<string, LessonExamInsight> = {};
