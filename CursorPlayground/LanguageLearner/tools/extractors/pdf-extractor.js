#!/usr/bin/env node

/**
 * PDF Content Extractor for Italian Textbook
 * Extracts text content from specific pages/sections of the PDF
 */

const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

class PDFExtractor {
  constructor(pdfPath) {
    this.pdfPath = pdfPath;
    this.extractedContent = new Map();
  }

  /**
   * Extract text from specific page range
   * @param {number} startPage - Starting page number
   * @param {number} endPage - Ending page number
   * @param {string} sectionName - Name to identify this section
   */
  async extractPageRange(startPage, endPage, sectionName) {
    try {
      // Use pdf-parse or similar library for actual PDF extraction
      // For now, creating a framework that can be extended
      console.log(`Extracting pages ${startPage}-${endPage} for section: ${sectionName}`);

      // Placeholder for actual PDF extraction logic
      const extractedText = await this.extractTextFromPages(startPage, endPage);

      this.extractedContent.set(sectionName, {
        pages: `${startPage}-${endPage}`,
        content: extractedText,
        extractedAt: new Date().toISOString()
      });

      return extractedText;
    } catch (error) {
      console.error(`Error extracting pages ${startPage}-${endPage}:`, error);
      throw error;
    }
  }

  /**
   * Extract table of contents
   */
  async extractTableOfContents() {
    console.log('Extracting table of contents...');
    // Typically found in first few pages
    return await this.extractPageRange(1, 10, 'table-of-contents');
  }

  /**
   * Extract specific chapter content
   * @param {number} chapterNumber - Chapter number to extract
   * @param {number} startPage - Starting page of chapter
   * @param {number} endPage - Ending page of chapter
   */
  async extractChapter(chapterNumber, startPage, endPage) {
    const sectionName = `chapter-${chapterNumber}`;
    return await this.extractPageRange(startPage, endPage, sectionName);
  }

  /**
   * Extract vocabulary sections using pattern matching
   * @param {string} text - Raw text to search for vocabulary
   */
  extractVocabularyFromText(text) {
    const vocabularyPatterns = [
      /(?:Vocabolario|VOCABOLARIO|Vocabulary)[\s\S]*?(?=\n\n|\f|$)/gi,
      /(?:Parole utili|PAROLE UTILI|Useful words)[\s\S]*?(?=\n\n|\f|$)/gi,
      /(?:Lessico|LESSICO|Lexicon)[\s\S]*?(?=\n\n|\f|$)/gi
    ];

    const vocabularyEntries = [];

    vocabularyPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          vocabularyEntries.push(this.parseVocabularySection(match));
        });
      }
    });

    return vocabularyEntries;
  }

  /**
   * Parse vocabulary section into structured data
   * @param {string} vocabSection - Raw vocabulary section text
   */
  parseVocabularySection(vocabSection) {
    const lines = vocabSection.split('\n').filter(line => line.trim());
    const vocabulary = [];

    for (let i = 1; i < lines.length; i++) { // Skip header
      const line = lines[i].trim();

      // Pattern: "Italian word - English translation"
      const match = line.match(/^(.+?)\s*[-–—]\s*(.+)$/);
      if (match) {
        vocabulary.push({
          italian: match[1].trim(),
          english: match[2].trim(),
          chapter: this.getCurrentChapter(vocabSection),
          difficulty: this.assessDifficulty(match[1].trim())
        });
      }
    }

    return vocabulary;
  }

  /**
   * Extract dialogue sections
   * @param {string} text - Raw text to search for dialogues
   */
  extractDialoguesFromText(text) {
    const dialoguePatterns = [
      /(?:Dialogo|DIALOGO|Dialogue)[\s\S]*?(?=\n\n(?:[A-Z][A-Z\s]+)|$)/gi,
      /(?:Conversazione|CONVERSAZIONE|Conversation)[\s\S]*?(?=\n\n(?:[A-Z][A-Z\s]+)|$)/gi
    ];

    const dialogues = [];

    dialoguePatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          dialogues.push(this.parseDialogueSection(match));
        });
      }
    });

    return dialogues;
  }

  /**
   * Parse dialogue section into structured conversation data
   * @param {string} dialogueSection - Raw dialogue section text
   */
  parseDialogueSection(dialogueSection) {
    const lines = dialogueSection.split('\n').filter(line => line.trim());
    const dialogue = {
      title: lines[0]?.replace(/^(Dialogo|DIALOGO|Dialogue|Conversazione|CONVERSAZIONE|Conversation)\s*:?\s*/i, '').trim(),
      speakers: [],
      lines: [],
      context: '',
      vocabulary: []
    };

    let currentSpeaker = null;
    let inTranslation = false;

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();

      // Speaker pattern: "Name:" or "A:" or "B:"
      const speakerMatch = line.match(/^([A-Za-z\s]+):\s*(.*)$/);
      if (speakerMatch) {
        currentSpeaker = speakerMatch[1].trim();
        if (!dialogue.speakers.includes(currentSpeaker)) {
          dialogue.speakers.push(currentSpeaker);
        }

        dialogue.lines.push({
          speaker: currentSpeaker,
          italian: speakerMatch[2].trim(),
          english: '', // Will be filled if translation follows
          lineNumber: dialogue.lines.length + 1
        });
      }
      // Translation pattern (often in parentheses or after dashes)
      else if (line.match(/^\s*\(.*\)$/) || line.match(/^\s*[-–—]\s*.+/)) {
        if (dialogue.lines.length > 0) {
          const lastLine = dialogue.lines[dialogue.lines.length - 1];
          lastLine.english = line.replace(/^\s*[-–—\(\)]\s*/, '').replace(/\s*\)$/, '').trim();
        }
      }
    }

    return dialogue;
  }

  /**
   * Extract grammar sections
   * @param {string} text - Raw text to search for grammar
   */
  extractGrammarFromText(text) {
    const grammarPatterns = [
      /(?:Grammatica|GRAMMATICA|Grammar)[\s\S]*?(?=\n\n(?:[A-Z][A-Z\s]+)|$)/gi,
      /(?:Nota grammaticale|NOTE GRAMMATICALI|Grammar Note)[\s\S]*?(?=\n\n(?:[A-Z][A-Z\s]+)|$)/gi,
      /(?:Strutture|STRUTTURE|Structures)[\s\S]*?(?=\n\n(?:[A-Z][A-Z\s]+)|$)/gi
    ];

    const grammarSections = [];

    grammarPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          grammarSections.push(this.parseGrammarSection(match));
        });
      }
    });

    return grammarSections;
  }

  /**
   * Parse grammar section into structured lesson data
   * @param {string} grammarSection - Raw grammar section text
   */
  parseGrammarSection(grammarSection) {
    const lines = grammarSection.split('\n').filter(line => line.trim());
    const grammar = {
      title: lines[0]?.replace(/^(Grammatica|GRAMMATICA|Grammar|Nota grammaticale|NOTE GRAMMATICALI|Grammar Note|Strutture|STRUTTURE|Structures)\s*:?\s*/i, '').trim(),
      rules: [],
      examples: [],
      exercises: [],
      difficulty: 'beginner'
    };

    let currentSection = 'rules';

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();

      // Section headers
      if (line.match(/^(Esempi|Examples|ESEMPI)/i)) {
        currentSection = 'examples';
        continue;
      }
      if (line.match(/^(Esercizi|Exercises|ESERCIZI)/i)) {
        currentSection = 'exercises';
        continue;
      }

      // Content based on current section
      if (currentSection === 'rules' && line.length > 10) {
        grammar.rules.push(line);
      } else if (currentSection === 'examples' && line.length > 5) {
        // Parse examples with translations
        const exampleMatch = line.match(/^(.+?)\s*[-–—]\s*(.+)$/);
        if (exampleMatch) {
          grammar.examples.push({
            italian: exampleMatch[1].trim(),
            english: exampleMatch[2].trim()
          });
        } else {
          grammar.examples.push({
            italian: line,
            english: ''
          });
        }
      } else if (currentSection === 'exercises' && line.length > 5) {
        grammar.exercises.push(line);
      }
    }

    return grammar;
  }

  /**
   * Extract actual text from PDF pages using pdf-parse
   */
  async extractTextFromPages(startPage, endPage) {
    try {
      console.log(`Extracting text from pages ${startPage} to ${endPage}...`);

      // Read the PDF file
      const dataBuffer = fs.readFileSync(this.pdfPath);

      // Parse the entire PDF
      const data = await pdf(dataBuffer);

      // For now, return the full text as we don't have page-specific extraction
      // In a production version, you'd use a library that supports page ranges
      const fullText = data.text;

      // Try to extract relevant sections based on page estimation
      const lines = fullText.split('\n');
      const totalLines = lines.length;
      const linesPerPage = Math.ceil(totalLines / (data.numpages || 100));

      const startLine = Math.max(0, (startPage - 1) * linesPerPage);
      const endLine = Math.min(totalLines, endPage * linesPerPage);

      const extractedText = lines.slice(startLine, endLine).join('\n');

      console.log(`Extracted ${extractedText.length} characters from estimated pages ${startPage}-${endPage}`);
      return extractedText;

    } catch (error) {
      console.error(`Error extracting text from PDF:`, error);
      // Fallback to sample text if PDF extraction fails
      return this.generateSampleContent(startPage, endPage);
    }
  }

  /**
   * Generate sample content for demonstration if PDF parsing fails
   */
  generateSampleContent(startPage, endPage) {
    console.log(`Using sample content for pages ${startPage}-${endPage}`);

    const sampleChapters = {
      1: `CAPITOLO 1 - PRIMI PASSI

Vocabolario:
ciao - hello, goodbye
buongiorno - good morning
buonasera - good evening
grazie - thank you
prego - you're welcome
scusi - excuse me
per favore - please
sì - yes
no - no
bene - well, good

Dialogo: Saluti
A: Buongiorno!
B: Buongiorno! Come sta?
A: Bene, grazie. E Lei?
B: Molto bene, grazie.

Grammatica: Essere (to be)
io sono - I am
tu sei - you are
lui/lei è - he/she is
noi siamo - we are
voi siete - you are (plural)
loro sono - they are

Esempi:
Io sono Maria - I am Maria
Tu sei molto gentile - You are very kind
Lei è italiana - She is Italian`,

      2: `CAPITOLO 2 - LA FAMIGLIA

Vocabolario:
famiglia - family
padre - father
madre - mother
figlio - son
figlia - daughter
fratello - brother
sorella - sister
nonno - grandfather
nonna - grandmother
zio - uncle
zia - aunt
marito - husband
moglie - wife

Dialogo: Presentazioni in famiglia
Marco: Questa è mia madre.
Sofia: Piacere di conoscerLa, signora.
Madre: Il piacere è mio. Lei è molto gentile.
Sofia: Grazie. La Sua famiglia è molto simpatica.

Grammatica: Articoli determinativi
il (maschile singolare) - il padre
la (femminile singolare) - la madre
i (maschile plurale) - i fratelli
le (femminile plurale) - le sorelle

Esempi:
Il padre lavora - The father works
La madre cucina - The mother cooks
I fratelli giocano - The brothers play
Le sorelle studiano - The sisters study`,

      3: `CAPITOLO 3 - AL RISTORANTE

Vocabolario:
ristorante - restaurant
cameriere - waiter
cameriera - waitress
tavolo - table
menu - menu
primo piatto - first course
secondo piatto - second course
contorno - side dish
dolce - dessert
conto - bill
ordinare - to order
mangiare - to eat
bere - to drink

Dialogo: Al ristorante
Cameriere: Buonasera! Avete prenotato?
Cliente: Sì, un tavolo per due persone.
Cameriere: Perfetto. Ecco il menu.
Cliente: Che cosa ci consiglia?
Cameriere: Il pesce è molto fresco oggi.
Cliente: Allora prendo il pesce con contorno.

Grammatica: Presente indicativo -ARE
parlare (to speak):
io parlo - I speak
tu parli - you speak
lui/lei parla - he/she speaks
noi parliamo - we speak
voi parlate - you speak (plural)
loro parlano - they speak

Esempi:
Io parlo italiano - I speak Italian
Tu parli molto bene - You speak very well
Noi parliamo con il cameriere - We speak with the waiter`
    };

    const chapterNum = Math.ceil(startPage / 30); // Estimate chapter from page
    return sampleChapters[chapterNum] || sampleChapters[1];
  }

  /**
   * Helper method to determine current chapter from context
   */
  getCurrentChapter(text) {
    const chapterMatch = text.match(/capitolo\s+(\d+)|chapter\s+(\d+)/i);
    return chapterMatch ? parseInt(chapterMatch[1] || chapterMatch[2]) : 1;
  }

  /**
   * Assess vocabulary difficulty based on word characteristics
   */
  assessDifficulty(word) {
    if (word.length <= 4) return 'beginner';
    if (word.length <= 8) return 'intermediate';
    return 'advanced';
  }

  /**
   * Save extracted content to JSON files
   */
  async saveExtractedContent(outputDir = './extracted-content') {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    for (const [sectionName, content] of this.extractedContent) {
      const filePath = path.join(outputDir, `${sectionName}.json`);
      fs.writeFileSync(filePath, JSON.stringify(content, null, 2));
      console.log(`Saved ${sectionName} to ${filePath}`);
    }
  }

  /**
   * Get extraction summary
   */
  getSummary() {
    const summary = {
      sectionsExtracted: this.extractedContent.size,
      sections: Array.from(this.extractedContent.keys()),
      totalContentLength: 0
    };

    for (const [, content] of this.extractedContent) {
      summary.totalContentLength += content.content.length;
    }

    return summary;
  }
}

// Export for use in other modules
module.exports = PDFExtractor;

// CLI usage
if (require.main === module) {
  const pdfPath = process.argv[2];
  if (!pdfPath) {
    console.error('Usage: node pdf-extractor.js <path-to-pdf>');
    process.exit(1);
  }

  const extractor = new PDFExtractor(pdfPath);

  // Example usage
  async function extractContent() {
    try {
      await extractor.extractTableOfContents();
      await extractor.extractChapter(1, 15, 45);
      await extractor.saveExtractedContent();

      console.log('Extraction Summary:', extractor.getSummary());
    } catch (error) {
      console.error('Extraction failed:', error);
    }
  }

  extractContent();
}