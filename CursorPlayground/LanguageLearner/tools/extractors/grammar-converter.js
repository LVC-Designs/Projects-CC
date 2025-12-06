#!/usr/bin/env node

/**
 * Grammar Lesson Structure Converter for Italian Learning App
 * Converts extracted grammar content into structured lessons for React components
 */

const fs = require('fs');
const path = require('path');

class GrammarConverter {
  constructor() {
    this.grammarLessons = [];
    this.topics = new Map();
    this.exercises = [];
    this.metadata = {
      totalLessons: 0,
      topics: [],
      difficulties: ['beginner', 'intermediate', 'advanced'],
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Convert raw grammar text to structured lesson format
   * @param {string} rawText - Raw grammar text from PDF
   * @param {string} topicName - Grammar topic name
   * @param {number} chapterNumber - Source chapter number
   */
  convertGrammarSection(rawText, topicName, chapterNumber = 1) {
    const lines = rawText.split('\n').filter(line => line.trim());
    const lesson = this.parseGrammarLesson(lines, topicName, chapterNumber);

    if (lesson && lesson.content.length > 0) {
      this.grammarLessons.push(lesson);
      this.addToTopic(topicName, lesson);
      this.updateMetadata();
      return lesson;
    }

    return null;
  }

  /**
   * Parse grammar lesson structure from text lines
   * @param {Array} lines - Array of text lines
   * @param {string} topic - Grammar topic
   * @param {number} chapter - Chapter number
   */
  parseGrammarLesson(lines, topic, chapter) {
    const lesson = {
      id: this.generateLessonId(topic, chapter),
      title: '',
      topic: topic,
      chapter: chapter,
      difficulty: this.determineDifficulty(chapter),
      overview: '',
      content: [],
      rules: [],
      examples: [],
      exercises: [],
      quickReference: {},
      relatedTopics: [],
      vocabulary: [],
      tips: [],
      commonMistakes: [],
      tags: [],
      estimatedTime: 0,
      prerequisites: [],
      createdAt: new Date().toISOString()
    };

    let currentSection = 'overview';
    let currentRule = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Skip empty lines
      if (!line) continue;

      // Detect sections
      if (this.isGrammarHeader(line)) {
        lesson.title = this.cleanGrammarTitle(line);
        continue;
      }

      if (this.isSectionHeader(line)) {
        currentSection = this.detectSectionType(line);
        continue;
      }

      // Process based on current section
      switch (currentSection) {
        case 'overview':
          if (!this.isSectionHeader(line) && line.length > 20) {
            lesson.overview += line + ' ';
          }
          break;

        case 'rules':
          const rule = this.parseGrammarRule(line);
          if (rule) {
            lesson.rules.push(rule);
            currentRule = rule;
          } else if (currentRule && line.length > 10) {
            currentRule.explanation += ' ' + line;
          }
          break;

        case 'examples':
          const example = this.parseGrammarExample(line);
          if (example) {
            lesson.examples.push(example);
          }
          break;

        case 'exercises':
          const exercise = this.parseGrammarExercise(line, lesson.topic);
          if (exercise) {
            lesson.exercises.push(exercise);
          }
          break;

        case 'vocabulary':
          const vocabEntry = this.parseVocabularyEntry(line);
          if (vocabEntry) {
            lesson.vocabulary.push(vocabEntry);
          }
          break;

        case 'tips':
          if (line.length > 10) {
            lesson.tips.push(this.parseTip(line));
          }
          break;

        case 'mistakes':
          const mistake = this.parseCommonMistake(line);
          if (mistake) {
            lesson.commonMistakes.push(mistake);
          }
          break;

        default:
          // Add to general content
          if (line.length > 20) {
            lesson.content.push({
              type: 'text',
              content: line
            });
          }
          break;
      }
    }

    // Post-processing
    lesson.overview = lesson.overview.trim();
    lesson.quickReference = this.generateQuickReference(lesson);
    lesson.tags = this.generateGrammarTags(lesson);
    lesson.estimatedTime = this.estimateLessonTime(lesson);
    lesson.relatedTopics = this.findRelatedTopics(lesson.topic);

    return lesson;
  }

  /**
   * Check if line is a grammar header
   */
  isGrammarHeader(line) {
    return line.match(/^(grammatica|grammar|nota grammaticale|grammar note|strutture|structures)/i);
  }

  /**
   * Clean grammar title
   */
  cleanGrammarTitle(line) {
    return line
      .replace(/^(grammatica|grammar|nota grammaticale|grammar note|strutture|structures)\s*:?\s*/i, '')
      .replace(/^\d+\.\s*/, '')
      .trim();
  }

  /**
   * Check if line is a section header
   */
  isSectionHeader(line) {
    const headers = [
      'regole', 'rules',
      'esempi', 'examples',
      'esercizi', 'exercises',
      'vocabolario', 'vocabulary',
      'consigli', 'tips',
      'errori comuni', 'common mistakes',
      'note', 'notes'
    ];

    return headers.some(header =>
      line.toLowerCase().includes(header.toLowerCase())
    );
  }

  /**
   * Detect section type from header
   */
  detectSectionType(line) {
    const lowerLine = line.toLowerCase();

    if (lowerLine.includes('regole') || lowerLine.includes('rules')) return 'rules';
    if (lowerLine.includes('esempi') || lowerLine.includes('examples')) return 'examples';
    if (lowerLine.includes('esercizi') || lowerLine.includes('exercises')) return 'exercises';
    if (lowerLine.includes('vocabolario') || lowerLine.includes('vocabulary')) return 'vocabulary';
    if (lowerLine.includes('consigli') || lowerLine.includes('tips')) return 'tips';
    if (lowerLine.includes('errori') || lowerLine.includes('mistakes')) return 'mistakes';

    return 'content';
  }

  /**
   * Parse grammar rule from line
   */
  parseGrammarRule(line) {
    // Skip if it's just a number or bullet point
    if (line.match(/^\d+\.?\s*$/) || line.match(/^[-•]\s*$/)) return null;

    // Look for rule patterns
    const rulePatterns = [
      /^\d+\.\s*(.+)$/,           // "1. Rule text"
      /^[-•]\s*(.+)$/,            // "- Rule text" or "• Rule text"
      /^(.+):\s*(.+)$/            // "Subject: explanation"
    ];

    for (const pattern of rulePatterns) {
      const match = line.match(pattern);
      if (match) {
        return {
          id: this.generateRuleId(match[1] || match[0]),
          title: (match[1] || match[0]).trim(),
          explanation: match[2] || '',
          examples: [],
          difficulty: 'beginner',
          tags: this.extractRuleTags(match[1] || match[0])
        };
      }
    }

    // If no pattern matches but line is substantial, treat as rule
    if (line.length > 30) {
      return {
        id: this.generateRuleId(line),
        title: line.substring(0, 50) + (line.length > 50 ? '...' : ''),
        explanation: line,
        examples: [],
        difficulty: 'beginner',
        tags: this.extractRuleTags(line)
      };
    }

    return null;
  }

  /**
   * Parse grammar example
   */
  parseGrammarExample(line) {
    if (line.length < 5) return null;

    // Common example patterns
    const patterns = [
      /^(.+?)\s*[-–—]\s*(.+)$/,           // "Italian - English"
      /^(.+?)\s*\((.+?)\)$/,              // "Italian (English)"
      /^(.+?)\s*=\s*(.+)$/,               // "Italian = English"
      /^Esempio:\s*(.+?)(?:\s*[-–—]\s*(.+))?$/i  // "Esempio: text"
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        return {
          id: this.generateExampleId(match[1]),
          italian: match[1].trim(),
          english: match[2] ? match[2].trim() : '',
          type: this.detectExampleType(match[1]),
          grammarFocus: this.detectGrammarFocus(match[1]),
          difficulty: 'beginner'
        };
      }
    }

    // If no pattern matches, treat as Italian-only example
    return {
      id: this.generateExampleId(line),
      italian: line.trim(),
      english: '',
      type: 'sentence',
      grammarFocus: [],
      difficulty: 'beginner'
    };
  }

  /**
   * Parse grammar exercise
   */
  parseGrammarExercise(line, topic) {
    if (line.length < 10) return null;

    const exercise = {
      id: this.generateExerciseId(line),
      type: this.detectExerciseType(line),
      instruction: line,
      topic: topic,
      difficulty: 'beginner',
      content: this.parseExerciseContent(line),
      correctAnswers: [],
      hints: [],
      explanation: '',
      points: 5
    };

    return exercise;
  }

  /**
   * Detect exercise type from instruction
   */
  detectExerciseType(instruction) {
    const text = instruction.toLowerCase();

    if (text.includes('complete') || text.includes('completa')) {
      return 'fill-in-blank';
    }
    if (text.includes('choose') || text.includes('scegli') || text.includes('scelta')) {
      return 'multiple-choice';
    }
    if (text.includes('translate') || text.includes('traduci')) {
      return 'translation';
    }
    if (text.includes('conjugate') || text.includes('coniuga')) {
      return 'conjugation';
    }
    if (text.includes('transform') || text.includes('trasforma')) {
      return 'transformation';
    }
    if (text.includes('correct') || text.includes('correggi')) {
      return 'error-correction';
    }

    return 'open-ended';
  }

  /**
   * Parse exercise content based on type
   */
  parseExerciseContent(instruction) {
    const type = this.detectExerciseType(instruction);

    switch (type) {
      case 'fill-in-blank':
        return this.parseFillInBlankContent(instruction);
      case 'multiple-choice':
        return this.parseMultipleChoiceContent(instruction);
      case 'conjugation':
        return this.parseConjugationContent(instruction);
      default:
        return { text: instruction };
    }
  }

  /**
   * Parse fill-in-blank exercise content
   */
  parseFillInBlankContent(instruction) {
    // Look for sentences with blanks
    const sentences = instruction.split(/[.!?]/).filter(s => s.trim());
    const blanks = [];

    sentences.forEach(sentence => {
      const blankMatches = sentence.match(/___+|\(\s*\)/g);
      if (blankMatches) {
        blanks.push({
          sentence: sentence.trim(),
          blanks: blankMatches.length
        });
      }
    });

    return { sentences: blanks };
  }

  /**
   * Parse multiple choice content
   */
  parseMultipleChoiceContent(instruction) {
    // Look for options marked with a), b), c) etc.
    const options = instruction.match(/[a-d]\)\s*[^a-d)]+/gi);

    return {
      options: options ? options.map(opt => opt.replace(/^[a-d]\)\s*/, '').trim()) : []
    };
  }

  /**
   * Parse conjugation exercise content
   */
  parseConjugationContent(instruction) {
    // Look for verb infinitives
    const verbs = instruction.match(/\b\w+(?:are|ere|ire)\b/gi);

    return {
      verbs: verbs || [],
      tense: this.detectTense(instruction)
    };
  }

  /**
   * Detect tense from instruction
   */
  detectTense(instruction) {
    const text = instruction.toLowerCase();

    if (text.includes('presente') || text.includes('present')) return 'presente';
    if (text.includes('passato') || text.includes('past')) return 'passato-prossimo';
    if (text.includes('futuro') || text.includes('future')) return 'futuro';
    if (text.includes('imperfetto') || text.includes('imperfect')) return 'imperfetto';

    return 'presente'; // default
  }

  /**
   * Parse vocabulary entry
   */
  parseVocabularyEntry(line) {
    const match = line.match(/^(.+?)\s*[-–—]\s*(.+)$/);
    if (match) {
      return {
        italian: match[1].trim(),
        english: match[2].trim(),
        type: this.detectWordType(match[1].trim()),
        grammaticalInfo: this.extractGrammaticalInfo(match[1].trim())
      };
    }
    return null;
  }

  /**
   * Parse tip
   */
  parseTip(line) {
    return {
      id: this.generateTipId(line),
      content: line.replace(/^(consiglio|tip|nota|note):\s*/i, '').trim(),
      type: 'general',
      importance: 'medium'
    };
  }

  /**
   * Parse common mistake
   */
  parseCommonMistake(line) {
    // Look for "Don't say X, say Y" patterns
    const correctionMatch = line.match(/(.+?)\s*(?:->|→)\s*(.+)/);
    if (correctionMatch) {
      return {
        id: this.generateMistakeId(line),
        incorrect: correctionMatch[1].trim(),
        correct: correctionMatch[2].trim(),
        explanation: '',
        frequency: 'common'
      };
    }

    return {
      id: this.generateMistakeId(line),
      description: line,
      explanation: '',
      frequency: 'common'
    };
  }

  /**
   * Extract grammatical information
   */
  extractGrammaticalInfo(word) {
    const info = {};

    // Gender markers
    if (word.includes('(m)') || word.includes('(masc)')) {
      info.gender = 'masculine';
    }
    if (word.includes('(f)') || word.includes('(fem)')) {
      info.gender = 'feminine';
    }

    // Verb conjugation
    if (word.endsWith('are')) info.conjugation = 'first';
    if (word.endsWith('ere')) info.conjugation = 'second';
    if (word.endsWith('ire')) info.conjugation = 'third';

    // Irregular markers
    if (word.includes('(irreg)') || word.includes('(irregular)')) {
      info.irregular = true;
    }

    return info;
  }

  /**
   * Detect word type
   */
  detectWordType(word) {
    if (word.endsWith('are') || word.endsWith('ere') || word.endsWith('ire')) {
      return 'verb';
    }
    if (word.match(/^(il|lo|la|l')\s/)) {
      return 'noun';
    }
    if (word.match(/\b(molto|più|meno|tanto)\b/)) {
      return 'adverb';
    }
    return 'word';
  }

  /**
   * Detect example type
   */
  detectExampleType(example) {
    if (example.includes('?')) return 'question';
    if (example.includes('!')) return 'exclamation';
    if (example.split(' ').length <= 3) return 'phrase';
    return 'sentence';
  }

  /**
   * Detect grammar focus in examples
   */
  detectGrammarFocus(example) {
    const focus = [];

    // Common patterns
    if (example.match(/\b(sono|è|siamo|siete)\b/)) focus.push('essere');
    if (example.match(/\b(ho|hai|ha|abbiamo|avete|hanno)\b/)) focus.push('avere');
    if (example.match(/\b(il|lo|la|i|gli|le)\b/)) focus.push('articles');
    if (example.match(/\b\w+o\b.*\b\w+a\b/)) focus.push('gender-agreement');

    return focus;
  }

  /**
   * Extract rule tags
   */
  extractRuleTags(ruleText) {
    const tags = [];
    const text = ruleText.toLowerCase();

    if (text.includes('verb') || text.includes('verbo')) tags.push('verbs');
    if (text.includes('noun') || text.includes('nome')) tags.push('nouns');
    if (text.includes('adjective') || text.includes('aggettivo')) tags.push('adjectives');
    if (text.includes('article') || text.includes('articolo')) tags.push('articles');
    if (text.includes('preposition') || text.includes('preposizione')) tags.push('prepositions');

    return tags;
  }

  /**
   * Generate quick reference summary
   */
  generateQuickReference(lesson) {
    const reference = {
      keyRules: lesson.rules.slice(0, 3).map(rule => rule.title),
      commonExamples: lesson.examples.slice(0, 3).map(ex => ex.italian),
      keyVocabulary: lesson.vocabulary.slice(0, 5).map(vocab => vocab.italian)
    };

    return reference;
  }

  /**
   * Generate tags for lesson
   */
  generateGrammarTags(lesson) {
    const tags = [lesson.topic.toLowerCase(), lesson.difficulty];

    // Add content-based tags
    const allText = (lesson.overview + ' ' + lesson.rules.map(r => r.title).join(' ')).toLowerCase();

    if (allText.includes('verb')) tags.push('verbs');
    if (allText.includes('tense')) tags.push('tenses');
    if (allText.includes('gender')) tags.push('gender');
    if (allText.includes('article')) tags.push('articles');
    if (allText.includes('agreement')) tags.push('agreement');

    return [...new Set(tags)]; // Remove duplicates
  }

  /**
   * Estimate lesson completion time
   */
  estimateLessonTime(lesson) {
    let time = 5; // Base time in minutes

    time += lesson.rules.length * 2;
    time += lesson.examples.length * 1;
    time += lesson.exercises.length * 3;

    return Math.ceil(time);
  }

  /**
   * Find related topics
   */
  findRelatedTopics(currentTopic) {
    const topicRelations = {
      'articles': ['gender', 'nouns'],
      'gender': ['articles', 'adjectives'],
      'verbs': ['tenses', 'conjugation'],
      'tenses': ['verbs', 'time expressions'],
      'prepositions': ['location', 'time'],
      'adjectives': ['gender', 'agreement']
    };

    return topicRelations[currentTopic.toLowerCase()] || [];
  }

  /**
   * Determine difficulty based on chapter and content complexity
   */
  determineDifficulty(chapter) {
    if (chapter <= 3) return 'beginner';
    if (chapter <= 8) return 'intermediate';
    return 'advanced';
  }

  /**
   * Generate unique IDs
   */
  generateLessonId(topic, chapter) {
    const topicCode = topic.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 8);
    return `grammar-${topicCode}-ch${chapter}`;
  }

  generateRuleId(ruleText) {
    const ruleCode = ruleText.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 12);
    return `rule-${ruleCode}`;
  }

  generateExampleId(exampleText) {
    const exampleCode = exampleText.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 12);
    return `example-${exampleCode}`;
  }

  generateExerciseId(exerciseText) {
    const exerciseCode = exerciseText.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 12);
    return `exercise-${exerciseCode}`;
  }

  generateTipId(tipText) {
    const tipCode = tipText.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 12);
    return `tip-${tipCode}`;
  }

  generateMistakeId(mistakeText) {
    const mistakeCode = mistakeText.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 12);
    return `mistake-${mistakeCode}`;
  }

  /**
   * Add lesson to topic group
   */
  addToTopic(topicName, lesson) {
    if (!this.topics.has(topicName)) {
      this.topics.set(topicName, {
        name: topicName,
        lessons: [],
        totalLessons: 0,
        difficulty: 'mixed',
        description: `Grammar lessons for ${topicName}`
      });
    }

    const topic = this.topics.get(topicName);
    topic.lessons.push(lesson);
    topic.totalLessons = topic.lessons.length;
  }

  /**
   * Update metadata
   */
  updateMetadata() {
    this.metadata.totalLessons = this.grammarLessons.length;
    this.metadata.topics = Array.from(this.topics.keys());
  }

  /**
   * Convert to format compatible with React grammar component
   */
  toGrammarFormat() {
    return {
      metadata: this.metadata,
      topics: Object.fromEntries(this.topics),
      lessons: this.grammarLessons
    };
  }

  /**
   * Export lessons by difficulty
   */
  exportByDifficulty() {
    const byDifficulty = {
      beginner: [],
      intermediate: [],
      advanced: []
    };

    for (const lesson of this.grammarLessons) {
      if (byDifficulty[lesson.difficulty]) {
        byDifficulty[lesson.difficulty].push(lesson);
      }
    }

    return byDifficulty;
  }

  /**
   * Save grammar data to JSON files
   */
  async saveGrammarData(outputDir = './grammar-data') {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Save main grammar format
    const grammarData = this.toGrammarFormat();
    fs.writeFileSync(
      path.join(outputDir, 'grammar-lessons.json'),
      JSON.stringify(grammarData, null, 2)
    );

    // Save by difficulty
    const byDifficulty = this.exportByDifficulty();
    fs.writeFileSync(
      path.join(outputDir, 'grammar-by-difficulty.json'),
      JSON.stringify(byDifficulty, null, 2)
    );

    // Save individual topic files
    for (const [name, topic] of this.topics) {
      const filename = `topic-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`;
      fs.writeFileSync(
        path.join(outputDir, filename),
        JSON.stringify(topic, null, 2)
      );
    }

    console.log(`Grammar data saved to ${outputDir}`);
    console.log(`Total lessons: ${this.metadata.totalLessons}`);
    console.log(`Topics: ${this.metadata.topics.join(', ')}`);
  }
}

// Export for use in other modules
module.exports = GrammarConverter;

// CLI usage
if (require.main === module) {
  const converter = new GrammarConverter();

  // Example usage with sample grammar content
  const sampleGrammar = `
Grammatica: Gli Articoli Determinativi

Regole:
1. Gli articoli determinativi si concordano con il genere e il numero del nome
2. Il (maschile singolare) - il libro, il cane
3. La (femminile singolare) - la casa, la macchina
4. I (maschile plurale) - i libri, i cani
5. Le (femminile plurale) - le case, le macchine

Esempi:
Il ragazzo è alto - The boy is tall
La ragazza è bella - The girl is beautiful
I ragazzi sono alti - The boys are tall
Le ragazze sono belle - The girls are beautiful

Esercizi:
1. Completa con l'articolo giusto: ___ libro è interessante
2. Trasforma al plurale: il cane -> ___ cani
  `;

  converter.convertGrammarSection(sampleGrammar, 'Articles', 1);
  converter.saveGrammarData();
}