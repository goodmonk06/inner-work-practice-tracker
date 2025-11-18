/**
 * Insight Generator Adapter Interface
 *
 * Allows pluggable insight generation implementations (rule-based, AI-powered, etc.)
 */

export interface InsightGeneratorContext {
  memberId: string;
  sessionHistory: any[];
  goals?: any[];
  recentInsights?: any[];
  timeframe?: { start: Date; end: Date };
}

export interface GeneratedInsight {
  type: 'pattern_detected' | 'recommendation' | 'achievement' | 'warning' | 'correlation' | 'celebration';
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dataSnapshot?: Record<string, unknown>;
  confidence?: number; // 0-1 for AI-generated insights
}

export interface IInsightGenerator {
  /**
   * Generate insights for a member based on their data
   */
  generate(context: InsightGeneratorContext): Promise<GeneratedInsight[]>;

  /**
   * Get the generator's capabilities
   */
  getCapabilities(): {
    supportsAI: boolean;
    supportedTypes: string[];
    maxInsightsPerRun: number;
  };
}

/**
 * Rule-Based Insight Generator (default implementation)
 */
export class RuleBasedInsightGenerator implements IInsightGenerator {
  async generate(context: InsightGeneratorContext): Promise<GeneratedInsight[]> {
    const insights: GeneratedInsight[] = [];
    const { sessionHistory } = context;

    if (sessionHistory.length === 0) return insights;

    // Rule: Consistency achievement
    if (sessionHistory.length >= 7) {
      const lastWeek = sessionHistory.slice(0, 7);
      insights.push({
        type: 'achievement',
        title: 'Building Consistency',
        content: `You've logged ${lastWeek.length} sessions recently. Keep up the great work!`,
        priority: 'medium',
        dataSnapshot: { sessionCount: lastWeek.length },
      });
    }

    // Rule: Quality tracking
    const qualityRatings = sessionHistory
      .filter((s) => s.qualityRating)
      .map((s) => s.qualityRating);

    if (qualityRatings.length >= 5) {
      const avgQuality =
        qualityRatings.reduce((a, b) => a + b, 0) / qualityRatings.length;

      if (avgQuality >= 4) {
        insights.push({
          type: 'celebration',
          title: 'High Quality Practice',
          content: `Your recent sessions have been excellent with an average quality rating of ${avgQuality.toFixed(1)}/5.`,
          priority: 'medium',
          dataSnapshot: { avgQuality },
        });
      }
    }

    return insights;
  }

  getCapabilities() {
    return {
      supportsAI: false,
      supportedTypes: ['pattern_detected', 'recommendation', 'achievement', 'celebration'],
      maxInsightsPerRun: 10,
    };
  }
}

/**
 * AI-Powered Insight Generator (stub for external AI integration)
 */
export class AIInsightGenerator implements IInsightGenerator {
  constructor(private apiKey?: string) {}

  async generate(context: InsightGeneratorContext): Promise<GeneratedInsight[]> {
    // This would call an external AI service (OpenAI, Claude, etc.)
    // For now, return empty array as this is a stub
    console.log('[AI Insight Generator] Would generate insights using AI for:', context.memberId);

    // Placeholder: return rule-based insights
    const ruleBasedGenerator = new RuleBasedInsightGenerator();
    return ruleBasedGenerator.generate(context);
  }

  getCapabilities() {
    return {
      supportsAI: true,
      supportedTypes: [
        'pattern_detected',
        'recommendation',
        'achievement',
        'warning',
        'correlation',
        'comparison',
        'celebration',
      ],
      maxInsightsPerRun: 20,
    };
  }
}

// Singleton
let insightGenerator: IInsightGenerator = new RuleBasedInsightGenerator();

export function setInsightGenerator(generator: IInsightGenerator) {
  insightGenerator = generator;
}

export function getInsightGenerator(): IInsightGenerator {
  return insightGenerator;
}
