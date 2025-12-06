#!/usr/bin/env node

/**
 * Vocabulary JSON Converter for Italian Learning App
 * Converts extracted vocabulary into structured JSON format for flashcard system
 */

const fs = require('fs');
const path = require('path');

class VocabularyConverter {
  constructor() {
    this.vocabularyData = {
      categories: new Map(),
      words: [],
      metadata: {
        totalWords: 0,
        categories: [],
        difficulties: ['beginner', 'intermediate', 'advanced'],
        createdAt: new Date().toISOString()
      }
    };
  }

  /**
   * Convert raw vocabulary text to structured flashcard format
   * @param {string} rawText - Raw vocabulary text from PDF
   * @param {string} categoryName - Category name (e.g., "Food", "Travel")
   * @param {number} chapterNumber - Source chapter number
   */
  convertVocabularySection(rawText, categoryName, chapterNumber = 1) {
    const lines = rawText.split('\n').filter(line => line.trim());
    const words = [];

    for (const line of lines) {
      const word = this.parseVocabularyLine(line, categoryName, chapterNumber);
      if (word) {
        words.push(word);
      }
    }

    this.addWordsToCategory(categoryName, words);
    return words;
  }

  /**
   * Parse individual vocabulary line into word object
   * @param {string} line - Single line of vocabulary
   * @param {string} category - Category name
   * @param {number} chapter - Chapter number
   */
  parseVocabularyLine(line, category, chapter) {
    // Skip headers and empty lines
    if (!line.trim() || line.match(/^(vocabolario|vocabulary|parole utili)/i)) {
      return null;
    }

    // Pattern matching for different vocabulary formats
    const patterns = [
      // "Italian word - English translation"
      /^(.+?)\s*[-–—]\s*(.+)$/,
      // "Italian word (English translation)"
      /^(.+?)\s*\((.+?)\)$/,
      // "Italian word, English translation"
      /^(.+?),\s*(.+)$/,
      // "Italian word: English translation"
      /^(.+?):\s*(.+)$/
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        return this.createWordObject(
          match[1].trim(),
          match[2].trim(),
          category,
          chapter
        );
      }
    }

    // If no pattern matches, treat as Italian-only word
    return this.createWordObject(line.trim(), '', category, chapter);
  }

  /**
   * Create structured word object for flashcard system
   * @param {string} italian - Italian word/phrase
   * @param {string} english - English translation
   * @param {string} category - Word category
   * @param {number} chapter - Source chapter
   */
  createWordObject(italian, english, category, chapter) {
    // Clean up the text
    italian = this.cleanText(italian);
    english = this.cleanText(english);

    // Extract gender and article information
    const genderInfo = this.extractGenderInfo(italian);
    const cleanItalian = genderInfo.cleanWord;

    // Determine difficulty
    const difficulty = this.determineDifficulty(cleanItalian, chapter);

    // Generate phonetic hint (simplified)
    const phoneticHint = this.generatePhoneticHint(cleanItalian);

    return {
      id: this.generateWordId(cleanItalian, category),
      italian: cleanItalian,
      english: english,
      category: category,
      chapter: chapter,
      difficulty: difficulty,
      gender: genderInfo.gender,
      article: genderInfo.article,
      phoneticHint: phoneticHint,
      examples: [],
      conjugations: this.isVerb(cleanItalian) ? this.extractVerbInfo(cleanItalian) : null,
      tags: this.generateTags(cleanItalian, english, category),
      lastReviewed: null,
      correctCount: 0,
      incorrectCount: 0,
      masteryLevel: 0,
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Clean text by removing extra whitespace and formatting
   */
  cleanText(text) {
    return text
      .replace(/\s+/g, ' ')
      .replace(/[""'']/g, '"')
      .replace(/[–—]/g, '-')
      .trim();
  }

  /**
   * Extract gender and article information from Italian word
   * @param {string} word - Italian word possibly with article
   */
  extractGenderInfo(word) {
    const patterns = [
      // Definite articles
      { pattern: /^(il|lo|l')\s+(.+)$/i, gender: 'masculine', article: 'definite' },
      { pattern: /^(la|l')\s+(.+)$/i, gender: 'feminine', article: 'definite' },
      { pattern: /^(i|gli)\s+(.+)$/i, gender: 'masculine', article: 'definite' },
      { pattern: /^(le)\s+(.+)$/i, gender: 'feminine', article: 'definite' },

      // Indefinite articles
      { pattern: /^(un|uno)\s+(.+)$/i, gender: 'masculine', article: 'indefinite' },
      { pattern: /^(una|un')\s+(.+)$/i, gender: 'feminine', article: 'indefinite' },

      // Gender markers in parentheses
      { pattern: /^(.+?)\s*\(m\)$/i, gender: 'masculine', article: null },
      { pattern: /^(.+?)\s*\(f\)$/i, gender: 'feminine', article: null },
      { pattern: /^(.+?)\s*\(m\.?\)$/i, gender: 'masculine', article: null },
      { pattern: /^(.+?)\s*\(f\.?\)$/i, gender: 'feminine', article: null }
    ];

    for (const { pattern, gender, article } of patterns) {
      const match = word.match(pattern);
      if (match) {
        return {
          cleanWord: match[match.length - 1] || match[1],
          gender,
          article
        };
      }
    }

    // Default: try to infer gender from word ending
    const inferredGender = this.inferGender(word);
    return {
      cleanWord: word,
      gender: inferredGender,
      article: null
    };
  }

  /**
   * Infer gender from word endings (Italian patterns)
   */
  inferGender(word) {
    if (word.endsWith('a') && !word.endsWith('ista') && !word.endsWith('ma')) {
      return 'feminine';
    }
    if (word.endsWith('o') || word.endsWith('e')) {
      return 'masculine';
    }
    if (word.endsWith('ione') || word.endsWith('à')) {
      return 'feminine';
    }
    return null; // Cannot determine
  }

  /**
   * Determine difficulty level based on word characteristics and chapter
   */
  determineDifficulty(word, chapter) {
    // Chapter-based difficulty
    if (chapter <= 3) return 'beginner';
    if (chapter <= 8) return 'intermediate';
    if (chapter > 8) return 'advanced';

    // Word-based difficulty (fallback)
    if (word.length <= 4) return 'beginner';
    if (word.length <= 8) return 'intermediate';
    return 'advanced';
  }

  /**
   * Generate simplified phonetic hint for pronunciation
   */
  generatePhoneticHint(word) {
    // Simplified Italian pronunciation rules
    return word
      .toLowerCase()
      .replace(/ch/g, 'k')
      .replace(/gh/g, 'g')
      .replace(/gl/g, 'ly')
      .replace(/gn/g, 'ny')
      .replace(/sc([ei])/g, 'sh$1');
  }

  /**
   * Check if word is likely a verb (simplified)
   */
  isVerb(word) {
    return word.endsWith('are') || word.endsWith('ere') || word.endsWith('ire');
  }

  /**
   * Extract basic verb conjugation info
   */
  extractVerbInfo(verb) {
    if (verb.endsWith('are')) {
      return { conjugation: 'first', ending: 'are' };
    }
    if (verb.endsWith('ere')) {
      return { conjugation: 'second', ending: 'ere' };
    }
    if (verb.endsWith('ire')) {
      return { conjugation: 'third', ending: 'ire' };
    }
    return null;
  }

  /**
   * Generate tags for searchability and organization
   */
  generateTags(italian, english, category) {
    const tags = [category.toLowerCase()];

    // Add length-based tags
    if (italian.length <= 4) tags.push('short');
    if (italian.length > 10) tags.push('long');

    // Add common word patterns
    if (this.isVerb(italian)) tags.push('verb');
    if (italian.includes(' ')) tags.push('phrase');

    // Add semantic tags based on English translation
    if (english.toLowerCase().includes('food')) tags.push('food');
    if (english.toLowerCase().includes('family')) tags.push('family');

    return tags;
  }

  /**
   * Generate unique ID for word
   */
  generateWordId(italian, category) {
    const base = `${category}-${italian}`.toLowerCase().replace(/[^a-z0-9]/g, '-');
    return base.substring(0, 50); // Limit length
  }

  /**
   * Add words to a category
   */
  addWordsToCategory(categoryName, words) {
    if (!this.vocabularyData.categories.has(categoryName)) {
      this.vocabularyData.categories.set(categoryName, {
        name: categoryName,
        words: [],
        wordCount: 0,
        difficulty: 'mixed',
        description: `Vocabulary from ${categoryName} category`
      });
    }

    const category = this.vocabularyData.categories.get(categoryName);
    category.words.push(...words);
    category.wordCount = category.words.length;

    // Add to main words array
    this.vocabularyData.words.push(...words);
    this.vocabularyData.metadata.totalWords = this.vocabularyData.words.length;

    // Update categories list
    if (!this.vocabularyData.metadata.categories.includes(categoryName)) {
      this.vocabularyData.metadata.categories.push(categoryName);
    }
  }

  /**
   * Convert vocabulary data to flashcard format compatible with React app
   */
  toFlashcardFormat() {
    const flashcards = {
      metadata: this.vocabularyData.metadata,
      categories: {},
      words: this.vocabularyData.words
    };

    // Convert categories Map to object
    for (const [name, category] of this.vocabularyData.categories) {
      flashcards.categories[name] = category;
    }

    return flashcards;
  }

  /**
   * Export vocabulary by difficulty level
   */
  exportByDifficulty() {
    const byDifficulty = {
      beginner: [],
      intermediate: [],
      advanced: []
    };

    for (const word of this.vocabularyData.words) {
      if (byDifficulty[word.difficulty]) {
        byDifficulty[word.difficulty].push(word);
      }
    }

    return byDifficulty;
  }

  /**
   * Export vocabulary by chapter
   */
  exportByChapter() {
    const byChapter = {};

    for (const word of this.vocabularyData.words) {
      const chapter = `chapter-${word.chapter}`;
      if (!byChapter[chapter]) {
        byChapter[chapter] = [];
      }
      byChapter[chapter].push(word);
    }

    return byChapter;
  }

  /**
   * Save vocabulary data to JSON files
   */
  async saveVocabularyData(outputDir = './vocabulary-data') {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Save main flashcard format
    const flashcards = this.toFlashcardFormat();
    fs.writeFileSync(
      path.join(outputDir, 'flashcards.json'),
      JSON.stringify(flashcards, null, 2)
    );

    // Save by difficulty
    const byDifficulty = this.exportByDifficulty();
    fs.writeFileSync(
      path.join(outputDir, 'vocabulary-by-difficulty.json'),
      JSON.stringify(byDifficulty, null, 2)
    );

    // Save by chapter
    const byChapter = this.exportByChapter();
    fs.writeFileSync(
      path.join(outputDir, 'vocabulary-by-chapter.json'),
      JSON.stringify(byChapter, null, 2)
    );

    // Save individual category files
    for (const [name, category] of this.vocabularyData.categories) {
      const filename = `category-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`;
      fs.writeFileSync(
        path.join(outputDir, filename),
        JSON.stringify(category, null, 2)
      );
    }

    console.log(`Vocabulary data saved to ${outputDir}`);
    console.log(`Total words: ${this.vocabularyData.metadata.totalWords}`);
    console.log(`Categories: ${this.vocabularyData.metadata.categories.join(', ')}`);
  }

  /**
   * Load and merge existing vocabulary data
   */
  loadExistingData(filePath) {
    if (fs.existsSync(filePath)) {
      const existing = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      // Merge logic here if needed
      console.log(`Loaded existing data with ${existing.words?.length || 0} words`);
    }
  }
}

// Export for use in other modules
module.exports = VocabularyConverter;

// CLI usage
if (require.main === module) {
  const converter = new VocabularyConverter();

  // Example usage with sample data
  const sampleVocabulary = `
Vocabolario - Chapter 1
famiglia - family
madre - mother
padre - father
figlio - son
figlia - daughter
casa - house
cucina - kitchen
camera da letto - bedroom
mangiare - to eat
bere - to drink
  `;

  converter.convertVocabularySection(sampleVocabulary, 'Family', 1);
  converter.saveVocabularyData();
}