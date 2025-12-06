#!/usr/bin/env node

/**
 * Dialogue Extractor for Italian Learning App
 * Extracts and structures dialogues for conversation practice component
 */

const fs = require('fs');
const path = require('path');

class DialogueExtractor {
  constructor() {
    this.dialogues = [];
    this.scenarios = new Map();
    this.speakers = new Set();
    this.metadata = {
      totalDialogues: 0,
      scenarios: [],
      speakers: [],
      difficulties: ['beginner', 'intermediate', 'advanced'],
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Extract dialogue from raw text and convert to conversation practice format
   * @param {string} rawText - Raw dialogue text from PDF
   * @param {string} scenario - Scenario name (e.g., "Restaurant", "Train Station")
   * @param {number} chapterNumber - Source chapter number
   */
  extractDialogue(rawText, scenario, chapterNumber = 1) {
    const lines = rawText.split('\n').filter(line => line.trim());
    const dialogue = this.parseDialogueStructure(lines, scenario, chapterNumber);

    if (dialogue && dialogue.lines.length > 0) {
      this.dialogues.push(dialogue);
      this.addToScenario(scenario, dialogue);
      this.updateMetadata();
      return dialogue;
    }

    return null;
  }

  /**
   * Parse dialogue structure from text lines
   * @param {Array} lines - Array of text lines
   * @param {string} scenario - Dialogue scenario
   * @param {number} chapter - Chapter number
   */
  parseDialogueStructure(lines, scenario, chapter) {
    const dialogue = {
      id: this.generateDialogueId(scenario, chapter),
      title: '',
      scenario: scenario,
      chapter: chapter,
      difficulty: this.determineDifficulty(chapter),
      context: '',
      setting: '',
      speakers: [],
      lines: [],
      vocabulary: [],
      grammarPoints: [],
      culturalNotes: [],
      exercises: [],
      audioAvailable: false,
      estimatedDuration: 0,
      tags: [],
      createdAt: new Date().toISOString()
    };

    let currentSection = 'header';
    let currentSpeaker = null;
    let lineNumber = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Skip empty lines
      if (!line) continue;

      // Detect sections
      if (this.isDialogueHeader(line)) {
        dialogue.title = this.cleanDialogueTitle(line);
        currentSection = 'dialogue';
        continue;
      }

      if (this.isContextSection(line)) {
        currentSection = 'context';
        continue;
      }

      if (this.isVocabularySection(line)) {
        currentSection = 'vocabulary';
        continue;
      }

      if (this.isExerciseSection(line)) {
        currentSection = 'exercises';
        continue;
      }

      // Process based on current section
      switch (currentSection) {
        case 'context':
          if (!this.isSectionHeader(line)) {
            dialogue.context += line + ' ';
          }
          break;

        case 'dialogue':
          const speakerLine = this.parseSpeakerLine(line);
          if (speakerLine) {
            // Add speaker to dialogue if not already present
            if (!dialogue.speakers.includes(speakerLine.speaker)) {
              dialogue.speakers.push(speakerLine.speaker);
              this.speakers.add(speakerLine.speaker);
            }

            lineNumber++;
            dialogue.lines.push({
              id: `line-${lineNumber}`,
              lineNumber: lineNumber,
              speaker: speakerLine.speaker,
              italian: speakerLine.italian,
              english: speakerLine.english,
              pronunciation: this.generatePronunciation(speakerLine.italian),
              emphasis: this.detectEmphasis(speakerLine.italian),
              grammarNotes: this.extractGrammarNotes(speakerLine.italian),
              vocabulary: this.extractLineVocabulary(speakerLine.italian)
            });

            currentSpeaker = speakerLine.speaker;
          } else {
            // Check if this is a translation for the previous line
            const translation = this.parseTranslationLine(line);
            if (translation && dialogue.lines.length > 0) {
              const lastLine = dialogue.lines[dialogue.lines.length - 1];
              if (!lastLine.english) {
                lastLine.english = translation;
              }
            }
          }
          break;

        case 'vocabulary':
          const vocabEntry = this.parseVocabularyEntry(line);
          if (vocabEntry) {
            dialogue.vocabulary.push(vocabEntry);
          }
          break;

        case 'exercises':
          const exercise = this.parseExerciseLine(line);
          if (exercise) {
            dialogue.exercises.push(exercise);
          }
          break;
      }
    }

    // Post-processing
    dialogue.context = dialogue.context.trim();
    dialogue.estimatedDuration = this.estimateDialogueDuration(dialogue.lines);
    dialogue.tags = this.generateDialogueTags(dialogue);
    dialogue.setting = this.detectSetting(dialogue.context, dialogue.lines);

    return dialogue;
  }

  /**
   * Check if line is a dialogue header
   */
  isDialogueHeader(line) {
    return line.match(/^(dialogo|dialogue|conversazione|conversation)/i);
  }

  /**
   * Clean dialogue title
   */
  cleanDialogueTitle(line) {
    return line
      .replace(/^(dialogo|dialogue|conversazione|conversation)\s*:?\s*/i, '')
      .replace(/^\d+\.\s*/, '')
      .trim();
  }

  /**
   * Check if line indicates context section
   */
  isContextSection(line) {
    return line.match(/^(contesto|context|situazione|situation)/i);
  }

  /**
   * Check if line indicates vocabulary section
   */
  isVocabularySection(line) {
    return line.match(/^(vocabolario|vocabulary|parole utili|useful words)/i);
  }

  /**
   * Check if line indicates exercise section
   */
  isExerciseSection(line) {
    return line.match(/^(esercizi|exercises|attività|activities)/i);
  }

  /**
   * Check if line is a section header
   */
  isSectionHeader(line) {
    return line.match(/^[A-Z][A-Z\s]+:?$/);
  }

  /**
   * Parse speaker line (Name: dialogue)
   */
  parseSpeakerLine(line) {
    const patterns = [
      // "Name: dialogue text"
      /^([A-Za-z\s]+):\s*(.+)$/,
      // "A: dialogue text" or "B: dialogue text"
      /^([AB]):\s*(.+)$/,
      // "Speaker 1: dialogue text"
      /^(Speaker\s*\d+|Persona\s*\d+):\s*(.+)$/i
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        return {
          speaker: this.normalizeSpeakerName(match[1].trim()),
          italian: match[2].trim(),
          english: '' // Will be filled by translation parsing
        };
      }
    }

    return null;
  }

  /**
   * Normalize speaker names for consistency
   */
  normalizeSpeakerName(name) {
    const nameMap = {
      'A': 'Speaker A',
      'B': 'Speaker B',
      'Cliente': 'Customer',
      'Cameriere': 'Waiter',
      'Cameriera': 'Waitress',
      'Turista': 'Tourist',
      'Impiegato': 'Employee',
      'Bigliettaio': 'Ticket Agent'
    };

    return nameMap[name] || name;
  }

  /**
   * Parse translation line (usually in parentheses or after dash)
   */
  parseTranslationLine(line) {
    const patterns = [
      /^\s*\((.+)\)\s*$/,           // (translation)
      /^\s*[-–—]\s*(.+)$/,          // - translation
      /^\s*Translation:\s*(.+)$/i,  // Translation: text
      /^\s*\[(.+)\]\s*$/            // [translation]
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    return null;
  }

  /**
   * Parse vocabulary entry from vocabulary section
   */
  parseVocabularyEntry(line) {
    if (this.isSectionHeader(line)) return null;

    const match = line.match(/^(.+?)\s*[-–—]\s*(.+)$/);
    if (match) {
      return {
        italian: match[1].trim(),
        english: match[2].trim(),
        type: this.detectWordType(match[1].trim())
      };
    }

    return null;
  }

  /**
   * Parse exercise line
   */
  parseExerciseLine(line) {
    if (this.isSectionHeader(line) || line.length < 10) return null;

    return {
      instruction: line,
      type: this.detectExerciseType(line),
      difficulty: 'beginner'
    };
  }

  /**
   * Detect word type (noun, verb, adjective, etc.)
   */
  detectWordType(word) {
    if (word.endsWith('are') || word.endsWith('ere') || word.endsWith('ire')) {
      return 'verb';
    }
    if (word.match(/^(il|lo|la|l')\s/)) {
      return 'noun';
    }
    if (word.includes(' ')) {
      return 'phrase';
    }
    return 'word';
  }

  /**
   * Detect exercise type from instruction
   */
  detectExerciseType(instruction) {
    const text = instruction.toLowerCase();
    if (text.includes('complete') || text.includes('completa')) {
      return 'fill-in-blank';
    }
    if (text.includes('translate') || text.includes('traduci')) {
      return 'translation';
    }
    if (text.includes('repeat') || text.includes('ripeti')) {
      return 'repetition';
    }
    if (text.includes('role') || text.includes('ruolo')) {
      return 'role-play';
    }
    return 'general';
  }

  /**
   * Generate pronunciation guide (simplified)
   */
  generatePronunciation(italian) {
    return italian
      .toLowerCase()
      .replace(/ch/g, 'k')
      .replace(/gh/g, 'g')
      .replace(/gl/g, 'ly')
      .replace(/gn/g, 'ny')
      .replace(/sc([ei])/g, 'sh$1');
  }

  /**
   * Detect emphasis markers in text
   */
  detectEmphasis(text) {
    const emphasis = [];

    if (text.includes('!')) emphasis.push('exclamation');
    if (text.includes('?')) emphasis.push('question');
    if (text.match(/[A-Z]{2,}/)) emphasis.push('loud');
    if (text.includes('...')) emphasis.push('pause');

    return emphasis;
  }

  /**
   * Extract grammar notes from dialogue line
   */
  extractGrammarNotes(italian) {
    const notes = [];

    // Simple pattern detection
    if (italian.match(/\b(sono|è|siamo|siete)\b/)) {
      notes.push('essere-conjugation');
    }
    if (italian.match(/\b(ho|hai|ha|abbiamo|avete|hanno)\b/)) {
      notes.push('avere-conjugation');
    }
    if (italian.match(/\b(mi|ti|ci|vi)\s+piace/)) {
      notes.push('piacere-construction');
    }

    return notes;
  }

  /**
   * Extract vocabulary from dialogue line
   */
  extractLineVocabulary(italian) {
    // This would be enhanced to cross-reference with vocabulary database
    const words = italian.split(/\s+/).filter(word => word.length > 3);
    return words.slice(0, 3); // Limit to key words
  }

  /**
   * Estimate dialogue duration in minutes
   */
  estimateDialogueDuration(lines) {
    const wordsPerMinute = 120; // Average speaking rate
    const totalWords = lines.reduce((count, line) => {
      return count + line.italian.split(/\s+/).length;
    }, 0);

    return Math.ceil(totalWords / wordsPerMinute);
  }

  /**
   * Generate tags for dialogue
   */
  generateDialogueTags(dialogue) {
    const tags = [dialogue.scenario.toLowerCase()];

    // Add difficulty tag
    tags.push(dialogue.difficulty);

    // Add speaker count tag
    tags.push(`${dialogue.speakers.length}-speakers`);

    // Add content-based tags
    const allText = dialogue.lines.map(line => line.italian).join(' ').toLowerCase();

    if (allText.includes('buongiorno') || allText.includes('ciao')) {
      tags.push('greetings');
    }
    if (allText.includes('quanto') || allText.includes('prezzo')) {
      tags.push('prices');
    }
    if (allText.includes('vorrei') || allText.includes('potrei')) {
      tags.push('polite-requests');
    }

    return tags;
  }

  /**
   * Detect setting from context and dialogue
   */
  detectSetting(context, lines) {
    const text = (context + ' ' + lines.map(l => l.italian).join(' ')).toLowerCase();

    const settings = [
      { keywords: ['ristorante', 'tavolo', 'menu', 'conto'], setting: 'restaurant' },
      { keywords: ['stazione', 'treno', 'biglietto', 'binario'], setting: 'train-station' },
      { keywords: ['hotel', 'camera', 'prenotazione', 'reception'], setting: 'hotel' },
      { keywords: ['negozio', 'comprare', 'vendere', 'prezzo'], setting: 'shop' },
      { keywords: ['strada', 'dove', 'direzione', 'vicino'], setting: 'street' }
    ];

    for (const { keywords, setting } of settings) {
      if (keywords.some(keyword => text.includes(keyword))) {
        return setting;
      }
    }

    return 'general';
  }

  /**
   * Determine difficulty based on chapter and content
   */
  determineDifficulty(chapter) {
    if (chapter <= 3) return 'beginner';
    if (chapter <= 8) return 'intermediate';
    return 'advanced';
  }

  /**
   * Generate unique dialogue ID
   */
  generateDialogueId(scenario, chapter) {
    const timestamp = Date.now().toString(36);
    const scenarioCode = scenario.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 6);
    return `${scenarioCode}-ch${chapter}-${timestamp}`;
  }

  /**
   * Add dialogue to scenario group
   */
  addToScenario(scenarioName, dialogue) {
    if (!this.scenarios.has(scenarioName)) {
      this.scenarios.set(scenarioName, {
        name: scenarioName,
        dialogues: [],
        totalDialogues: 0,
        difficulty: 'mixed',
        description: `Dialogues for ${scenarioName} scenarios`
      });
    }

    const scenario = this.scenarios.get(scenarioName);
    scenario.dialogues.push(dialogue);
    scenario.totalDialogues = scenario.dialogues.length;
  }

  /**
   * Update metadata
   */
  updateMetadata() {
    this.metadata.totalDialogues = this.dialogues.length;
    this.metadata.scenarios = Array.from(this.scenarios.keys());
    this.metadata.speakers = Array.from(this.speakers);
  }

  /**
   * Convert to format compatible with React conversation component
   */
  toConversationFormat() {
    return {
      metadata: this.metadata,
      scenarios: Object.fromEntries(this.scenarios),
      dialogues: this.dialogues
    };
  }

  /**
   * Export dialogues by difficulty
   */
  exportByDifficulty() {
    const byDifficulty = {
      beginner: [],
      intermediate: [],
      advanced: []
    };

    for (const dialogue of this.dialogues) {
      if (byDifficulty[dialogue.difficulty]) {
        byDifficulty[dialogue.difficulty].push(dialogue);
      }
    }

    return byDifficulty;
  }

  /**
   * Save dialogue data to JSON files
   */
  async saveDialogueData(outputDir = './dialogue-data') {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Save main conversation format
    const conversationData = this.toConversationFormat();
    fs.writeFileSync(
      path.join(outputDir, 'conversations.json'),
      JSON.stringify(conversationData, null, 2)
    );

    // Save by difficulty
    const byDifficulty = this.exportByDifficulty();
    fs.writeFileSync(
      path.join(outputDir, 'dialogues-by-difficulty.json'),
      JSON.stringify(byDifficulty, null, 2)
    );

    // Save individual scenario files
    for (const [name, scenario] of this.scenarios) {
      const filename = `scenario-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`;
      fs.writeFileSync(
        path.join(outputDir, filename),
        JSON.stringify(scenario, null, 2)
      );
    }

    console.log(`Dialogue data saved to ${outputDir}`);
    console.log(`Total dialogues: ${this.metadata.totalDialogues}`);
    console.log(`Scenarios: ${this.metadata.scenarios.join(', ')}`);
  }
}

// Export for use in other modules
module.exports = DialogueExtractor;

// CLI usage
if (require.main === module) {
  const extractor = new DialogueExtractor();

  // Example usage with sample dialogue
  const sampleDialogue = `
Dialogo: Al ristorante

Contesto: Due persone ordinano al ristorante

Cameriere: Buongiorno! Avete già scelto?
(Good morning! Have you already chosen?)

Cliente: Sì, vorrei gli spaghetti alla carbonara.
(Yes, I would like spaghetti carbonara.)

Cameriere: Perfetto. E da bere?
(Perfect. And to drink?)

Cliente: Una bottiglia d'acqua, per favore.
(A bottle of water, please.)

Vocabolario:
spaghetti - spaghetti
carbonara - carbonara sauce
bottiglia - bottle
acqua - water
  `;

  extractor.extractDialogue(sampleDialogue, 'Restaurant', 1);
  extractor.saveDialogueData();
}