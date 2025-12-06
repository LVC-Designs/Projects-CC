/**
 * Spaced Repetition System for Vocabulary Learning
 * Implements a simple spaced repetition algorithm to optimize learning
 */

export interface WordProgress {
  wordId: string;
  level: number; // 0-5, higher means better mastery
  nextReview: number; // timestamp
  correctCount: number;
  incorrectCount: number;
  lastReviewed: number; // timestamp
  averageResponseTime?: number;
}

export interface SpacedRepetitionState {
  words: Record<string, WordProgress>;
  lastUpdated: number;
}

// Interval multipliers for each level (in days)
const INTERVALS = [1, 3, 7, 14, 30, 60]; // days

export class SpacedRepetitionSystem {
  private state: SpacedRepetitionState;

  constructor(initialState?: SpacedRepetitionState) {
    this.state = initialState || {
      words: {},
      lastUpdated: Date.now()
    };
  }

  /**
   * Get words that are due for review
   */
  getDueWords(allWordIds: string[]): string[] {
    const now = Date.now();
    const dueWords: string[] = [];

    for (const wordId of allWordIds) {
      const progress = this.state.words[wordId];

      if (!progress) {
        // New word, always due
        dueWords.push(wordId);
      } else if (progress.nextReview <= now) {
        // Word is due for review
        dueWords.push(wordId);
      }
    }

    return dueWords;
  }

  /**
   * Get words sorted by priority (due words first, then by level)
   */
  getPrioritizedWords(allWordIds: string[]): string[] {
    const now = Date.now();

    return allWordIds.sort((a, b) => {
      const progressA = this.state.words[a];
      const progressB = this.state.words[b];

      // New words have highest priority
      if (!progressA && !progressB) return 0;
      if (!progressA) return -1;
      if (!progressB) return 1;

      // Due words have priority over non-due words
      const dueA = progressA.nextReview <= now;
      const dueB = progressB.nextReview <= now;

      if (dueA && !dueB) return -1;
      if (!dueA && dueB) return 1;

      // Among due words, prioritize lower levels (need more practice)
      if (dueA && dueB) {
        return progressA.level - progressB.level;
      }

      // Among non-due words, prioritize by next review time
      return progressA.nextReview - progressB.nextReview;
    });
  }

  /**
   * Record a practice session result
   */
  recordPractice(wordId: string, isCorrect: boolean, responseTime?: number): void {
    const now = Date.now();
    const currentProgress = this.state.words[wordId] || {
      wordId,
      level: 0,
      nextReview: now,
      correctCount: 0,
      incorrectCount: 0,
      lastReviewed: 0
    };

    if (isCorrect) {
      currentProgress.correctCount++;
      currentProgress.level = Math.min(5, currentProgress.level + 1);
    } else {
      currentProgress.incorrectCount++;
      currentProgress.level = Math.max(0, currentProgress.level - 1);
    }

    // Calculate next review time
    const intervalDays = INTERVALS[currentProgress.level];
    const intervalMs = intervalDays * 24 * 60 * 60 * 1000;
    currentProgress.nextReview = now + intervalMs;
    currentProgress.lastReviewed = now;

    // Update average response time
    if (responseTime) {
      if (currentProgress.averageResponseTime) {
        currentProgress.averageResponseTime =
          (currentProgress.averageResponseTime + responseTime) / 2;
      } else {
        currentProgress.averageResponseTime = responseTime;
      }
    }

    this.state.words[wordId] = currentProgress;
    this.state.lastUpdated = now;
  }

  /**
   * Get statistics for a word
   */
  getWordStats(wordId: string): WordProgress | null {
    return this.state.words[wordId] || null;
  }

  /**
   * Get overall progress statistics
   */
  getOverallStats(allWordIds: string[]) {
    const now = Date.now();
    let totalWords = allWordIds.length;
    let reviewedWords = 0;
    let masteredWords = 0; // level 5
    let dueWords = 0;
    let averageLevel = 0;

    for (const wordId of allWordIds) {
      const progress = this.state.words[wordId];
      if (progress) {
        reviewedWords++;
        averageLevel += progress.level;

        if (progress.level >= 5) {
          masteredWords++;
        }

        if (progress.nextReview <= now) {
          dueWords++;
        }
      } else {
        dueWords++; // New words are always due
      }
    }

    if (reviewedWords > 0) {
      averageLevel = averageLevel / reviewedWords;
    }

    return {
      totalWords,
      reviewedWords,
      newWords: totalWords - reviewedWords,
      masteredWords,
      dueWords,
      averageLevel: Math.round(averageLevel * 10) / 10
    };
  }

  /**
   * Export state for persistence
   */
  exportState(): SpacedRepetitionState {
    return { ...this.state };
  }

  /**
   * Get recommendations for study session
   */
  getStudyRecommendations(allWordIds: string[], targetCount: number = 20) {
    const dueWords = this.getDueWords(allWordIds);
    const prioritizedWords = this.getPrioritizedWords(allWordIds);

    // Prefer due words, but include some new words if not enough due
    const recommended = prioritizedWords.slice(0, targetCount);

    return {
      words: recommended,
      dueCount: dueWords.length,
      newCount: recommended.filter(id => !this.state.words[id]).length,
      reviewCount: recommended.filter(id => this.state.words[id]).length
    };
  }
}

/**
 * Helper function to format time intervals
 */
export function formatNextReview(nextReview: number): string {
  const now = Date.now();
  const diff = nextReview - now;

  if (diff <= 0) return "Due now";

  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));

  if (days > 0) {
    return `Due in ${days} day${days > 1 ? 's' : ''}`;
  } else if (hours > 0) {
    return `Due in ${hours} hour${hours > 1 ? 's' : ''}`;
  } else {
    return "Due soon";
  }
}

/**
 * Helper function to get level description
 */
export function getLevelDescription(level: number): string {
  const descriptions = [
    "New", // 0
    "Learning", // 1
    "Familiar", // 2
    "Known", // 3
    "Well Known", // 4
    "Mastered" // 5
  ];

  return descriptions[Math.min(level, 5)];
}