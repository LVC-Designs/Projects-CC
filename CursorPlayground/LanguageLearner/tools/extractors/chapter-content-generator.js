#!/usr/bin/env node

/**
 * Enhanced Chapter Content Generator for Chapters 1-3
 * Generates comprehensive vocabulary, dialogue, and grammar content for React app
 */

const fs = require('fs');
const path = require('path');
const VocabularyConverter = require('./vocabulary-converter');
const DialogueExtractor = require('./dialogue-extractor');
const GrammarConverter = require('./grammar-converter');

class ChapterContentGenerator {
  constructor(outputDir = './react-app-content') {
    this.outputDir = outputDir;
    this.vocabularyConverter = new VocabularyConverter();
    this.dialogueExtractor = new DialogueExtractor();
    this.grammarConverter = new GrammarConverter();
  }

  async generateAllContent() {
    console.log('🚀 Generating comprehensive content for Chapters 1-3...\n');

    // Create output directory
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }

    // Generate Chapter 1 content
    await this.generateChapter1Content();

    // Generate Chapter 2 content
    await this.generateChapter2Content();

    // Generate Chapter 3 content
    await this.generateChapter3Content();

    // Save all content
    await this.saveAllContent();

    console.log('\n✅ Content generation completed successfully!');
    this.printSummary();
  }

  async generateChapter1Content() {
    console.log('📖 Generating Chapter 1: Primi Passi (First Steps)');

    // Chapter 1 Vocabulary
    const chapter1Vocab = `Vocabolario - Saluti e presentazioni
ciao - hello, goodbye
buongiorno - good morning
buonasera - good evening
buonanotte - good night
salve - hello (formal)
arrivederci - goodbye
arrivederLa - goodbye (formal)
grazie - thank you
grazie mille - thank you very much
prego - you're welcome
scusi - excuse me (formal)
scusa - excuse me (informal)
per favore - please
per piacere - please
sì - yes
no - no
bene - well, good
molto bene - very well
come sta? - how are you? (formal)
come stai? - how are you? (informal)
sto bene - I'm fine
mi chiamo - my name is
sono - I am
lei è - you are (formal)
tu sei - you are (informal)
lui è - he is
lei è - she is
piacere - pleasure
piacere di conoscerLa - pleased to meet you (formal)
piacere di conoscerti - pleased to meet you (informal)`;

    this.vocabularyConverter.convertVocabularySection(chapter1Vocab, 'Greetings', 1);

    // Chapter 1 Dialogue
    const chapter1Dialogue = `Dialogo: Primi incontri

Contesto: Due persone si incontrano per la prima volta in un caffè

Marco: Buongiorno! Lei è la signora Rossi?
(Good morning! Are you Mrs. Rossi?)

Signora Rossi: Sì, sono io. E Lei è il signor Bianchi?
(Yes, that's me. And you are Mr. Bianchi?)

Marco: Esatto. Piacere di conoscerLa.
(That's right. Pleased to meet you.)

Signora Rossi: Il piacere è mio. Come sta?
(The pleasure is mine. How are you?)

Marco: Sto molto bene, grazie. E Lei?
(I'm very well, thank you. And you?)

Signora Rossi: Bene, grazie. Vuole un caffè?
(Fine, thanks. Would you like a coffee?)

Marco: Sì, grazie mille.
(Yes, thank you very much.)`;

    this.dialogueExtractor.extractDialogue(chapter1Dialogue, 'First Meeting', 1);

    // Chapter 1 Grammar
    const chapter1Grammar = `Grammatica: Il verbo ESSERE (to be)

Il verbo essere è il verbo più importante in italiano. È irregolare.

Regole:
1. Io sono (I am) - per la prima persona singolare
2. Tu sei (You are) - per la seconda persona singolare informale
3. Lei è (You are) - per la seconda persona singolare formale
4. Lui è (He is) - per la terza persona singolare maschile
5. Lei è (She is) - per la terza persona singolare femminile
6. Noi siamo (We are) - per la prima persona plurale
7. Voi siete (You are) - per la seconda persona plurale
8. Loro sono (They are) - per la terza persona plurale

Esempi:
Io sono Maria - I am Maria
Tu sei molto gentile - You are very kind
Lei è italiana - She is Italian
Noi siamo studenti - We are students
Voi siete bravi - You are good
Loro sono americani - They are American

Esercizi:
1. Completa: Marco ___ italiano (è)
2. Traduci: I am a student (Io sono uno studente)
3. Coniuga: We are happy (Noi siamo felici)`;

    this.grammarConverter.convertGrammarSection(chapter1Grammar, 'Essere Verb', 1);

    console.log('✅ Chapter 1 content generated');
  }

  async generateChapter2Content() {
    console.log('📖 Generating Chapter 2: La Famiglia (The Family)');

    // Chapter 2 Vocabulary
    const chapter2Vocab = `Vocabolario - La famiglia
famiglia - family
genitori - parents
padre - father
papà - dad, daddy
madre - mother
mamma - mom, mommy
figlio - son
figlia - daughter
figli - children
fratello - brother
sorella - sister
nonno - grandfather
nonna - grandmother
nonni - grandparents
zio - uncle
zia - aunt
cugino - cousin (male)
cugina - cousin (female)
nipote - nephew/niece, grandson/granddaughter
marito - husband
moglie - wife
sposato - married (male)
sposata - married (female)
single - single
vedovo - widower
vedova - widow
bambino - child (male)
bambina - child (female)
ragazzo - boy, young man
ragazza - girl, young woman
uomo - man
donna - woman
grande - big, large, old
piccolo - small, little, young
giovane - young
vecchio - old
simpatico - nice, likeable (male)
simpatica - nice, likeable (female)`;

    this.vocabularyConverter.convertVocabularySection(chapter2Vocab, 'Family', 2);

    // Chapter 2 Dialogue
    const chapter2Dialogue = `Dialogo: Presentazioni in famiglia

Contesto: Marco presenta la sua famiglia alla sua amica Sofia

Marco: Sofia, questa è mia madre, la signora Bianchi.
(Sofia, this is my mother, Mrs. Bianchi.)

Sofia: Piacere di conoscerLa, signora Bianchi.
(Pleased to meet you, Mrs. Bianchi.)

Signora Bianchi: Il piacere è tutto mio, Sofia. Marco parla sempre di te.
(The pleasure is all mine, Sofia. Marco always talks about you.)

Marco: E questo è mio padre.
(And this is my father.)

Signor Bianchi: Ciao Sofia! Benvenuta nella nostra famiglia.
(Hi Sofia! Welcome to our family.)

Sofia: Grazie mille. La vostra famiglia è molto simpatica.
(Thank you very much. Your family is very nice.)

Marco: Abbiamo anche un cane! Si chiama Fido.
(We also have a dog! His name is Fido.)

Sofia: Che bello! Anch'io ho un gatto a casa.
(How nice! I also have a cat at home.)`;

    this.dialogueExtractor.extractDialogue(chapter2Dialogue, 'Family Introduction', 2);

    // Chapter 2 Grammar
    const chapter2Grammar = `Grammatica: Gli Articoli Determinativi

Gli articoli determinativi precedono i nomi e si accordano in genere e numero.

Regole:
1. IL - si usa davanti ai nomi maschili singolari che iniziano con consonante
2. LO - si usa davanti ai nomi maschili singolari che iniziano con s+consonante, z, gn, ps
3. L' - si usa davanti ai nomi maschili e femminili singolari che iniziano con vocale
4. LA - si usa davanti ai nomi femminili singolari che iniziano con consonante
5. I - si usa davanti ai nomi maschili plurali (plurale di IL)
6. GLI - si usa davanti ai nomi maschili plurali (plurale di LO e L')
7. LE - si usa davanti ai nomi femminili plurali

Esempi:
il padre - the father
lo zio - the uncle
l'uomo - the man
la madre - the mother
l'amica - the friend (female)
i padri - the fathers
gli zii - the uncles
le madri - the mothers

Esercizi:
1. Completa: ___ famiglia è grande (La)
2. Scegli l'articolo giusto: ___ studente (lo)
3. Trasforma al plurale: la sorella → ___ sorelle (le)`;

    this.grammarConverter.convertGrammarSection(chapter2Grammar, 'Definite Articles', 2);

    console.log('✅ Chapter 2 content generated');
  }

  async generateChapter3Content() {
    console.log('📖 Generating Chapter 3: Al Ristorante (At the Restaurant)');

    // Chapter 3 Vocabulary
    const chapter3Vocab = `Vocabolario - Al ristorante
ristorante - restaurant
bar - bar, café
pizzeria - pizzeria
trattoria - trattoria (family restaurant)
osteria - tavern, wine bar
cameriere - waiter
cameriera - waitress
cliente - customer
tavolo - table
sedia - chair
menu - menu
carta - menu, card
lista - list
prenotazione - reservation
prenotare - to book, to reserve
ordinare - to order
servire - to serve
pagare - to pay
conto - bill, check
ricevuta - receipt
contanti - cash
carta di credito - credit card
mancia - tip
primo piatto - first course
secondo piatto - second course, main course
contorno - side dish
antipasto - appetizer
dolce - dessert
frutta - fruit
formaggio - cheese
pane - bread
vino - wine
acqua - water
birra - beer
caffè - coffee
tè - tea
spremuta - fresh juice
mangiare - to eat
bere - to drink
assaggiare - to taste
cucinare - to cook
delizioso - delicious
buono - good, tasty
cattivo - bad
caldo - hot, warm
freddo - cold
piccante - spicy
dolce - sweet
salato - salty`;

    this.vocabularyConverter.convertVocabularySection(chapter3Vocab, 'Restaurant', 3);

    // Chapter 3 Dialogue
    const chapter3Dialogue = `Dialogo: Una cena al ristorante

Contesto: Una coppia ordina la cena in un ristorante italiano

Cameriere: Buonasera! Avete prenotato?
(Good evening! Do you have a reservation?)

Cliente: Sì, un tavolo per due persone. Sono il signor Rossi.
(Yes, a table for two people. I'm Mr. Rossi.)

Cameriere: Perfetto! Ecco il vostro tavolo. Desiderate vedere il menu?
(Perfect! Here's your table. Would you like to see the menu?)

Signora Rossi: Sì, grazie. Che cosa ci consiglia?
(Yes, thank you. What do you recommend?)

Cameriere: Oggi abbiamo un risotto ai funghi porcini molto buono.
(Today we have a very good porcini mushroom risotto.)

Signor Rossi: Perfetto! Io prendo il risotto. E tu, cara?
(Perfect! I'll have the risotto. What about you, dear?)

Signora Rossi: Io vorrei le lasagne della casa.
(I would like the house lasagna.)

Cameriere: Ottima scelta! E da bere?
(Excellent choice! And to drink?)

Signor Rossi: Una bottiglia di vino rosso della casa, per favore.
(A bottle of house red wine, please.)

Cameriere: Benissimo. Vi porto subito il vino.
(Very good. I'll bring you the wine right away.)`;

    this.dialogueExtractor.extractDialogue(chapter3Dialogue, 'Restaurant Dinner', 3);

    // Chapter 3 Grammar
    const chapter3Grammar = `Grammatica: I Verbi in -ARE (First Conjugation)

I verbi che finiscono in -ARE sono la prima coniugazione italiana.

Regole per il presente indicativo:
1. Io -o (parlo, mangio, ordino)
2. Tu -i (parli, mangi, ordini)
3. Lui/Lei -a (parla, mangia, ordina)
4. Noi -iamo (parliamo, mangiamo, ordiniamo)
5. Voi -ate (parlate, mangiate, ordinate)
6. Loro -ano (parlano, mangiano, ordinano)

Verbi regolari comuni:
- parlare (to speak): parlo, parli, parla, parliamo, parlate, parlano
- mangiare (to eat): mangio, mangi, mangia, mangiamo, mangiate, mangiano
- ordinare (to order): ordino, ordini, ordina, ordiniamo, ordinate, ordinano
- prenotare (to book): prenoto, prenoti, prenota, prenotiamo, prenotate, prenotano

Esempi:
Io parlo italiano - I speak Italian
Tu mangi la pizza - You eat pizza
Lei ordina il vino - She orders wine
Noi prenotamo un tavolo - We book a table
Voi parlate molto bene - You speak very well
Loro mangiano al ristorante - They eat at the restaurant

Esercizi:
1. Coniuga "parlare" alla seconda persona singolare (tu parli)
2. Completa: Noi _____ la pasta (mangiamo)
3. Traduci: They book a table (Loro prenotano un tavolo)`;

    this.grammarConverter.convertGrammarSection(chapter3Grammar, 'ARE Verbs', 3);

    console.log('✅ Chapter 3 content generated');
  }

  async saveAllContent() {
    console.log('\n💾 Saving all content to JSON files...');

    // Save vocabulary
    await this.vocabularyConverter.saveVocabularyData(
      path.join(this.outputDir, 'vocabulary')
    );

    // Save dialogues
    await this.dialogueExtractor.saveDialogueData(
      path.join(this.outputDir, 'dialogues')
    );

    // Save grammar
    await this.grammarConverter.saveGrammarData(
      path.join(this.outputDir, 'grammar')
    );

    // Create React integration files
    await this.createReactIntegrationFiles();

    console.log('✅ All content saved successfully');
  }

  async createReactIntegrationFiles() {
    // Create a main data export file for easy React integration
    const mainDataFile = {
      vocabulary: this.vocabularyConverter.toFlashcardFormat(),
      dialogues: this.dialogueExtractor.toConversationFormat(),
      grammar: this.grammarConverter.toGrammarFormat(),
      metadata: {
        chapters: [1, 2, 3],
        totalWords: this.vocabularyConverter.vocabularyData.metadata.totalWords,
        totalDialogues: this.dialogueExtractor.metadata.totalDialogues,
        totalGrammarLessons: this.grammarConverter.metadata.totalLessons,
        generatedAt: new Date().toISOString()
      }
    };

    fs.writeFileSync(
      path.join(this.outputDir, 'italian-content.json'),
      JSON.stringify(mainDataFile, null, 2)
    );

    // Create React component integration guide
    const integrationGuide = this.generateReactIntegrationGuide();
    fs.writeFileSync(
      path.join(this.outputDir, 'REACT-INTEGRATION.md'),
      integrationGuide
    );
  }

  generateReactIntegrationGuide() {
    return `# React App Integration Guide

## Quick Start

1. Copy the generated JSON files to your React app's \`src/data/\` directory:

\`\`\`bash
cp vocabulary/flashcards.json /path/to/your/app/src/data/
cp dialogues/conversations.json /path/to/your/app/src/data/
cp grammar/grammar-lessons.json /path/to/your/app/src/data/
\`\`\`

2. Import and use in your components:

### Vocabulary Component (src/pages/Vocabulary.tsx)
\`\`\`typescript
import flashcardsData from '../data/flashcards.json';

// Use the vocabulary data
const vocabularyWords = flashcardsData.words;
const categories = flashcardsData.categories;

// Filter by difficulty
const beginnerWords = vocabularyWords.filter(word => word.difficulty === 'beginner');
\`\`\`

### Conversation Component (src/pages/Conversation.tsx)
\`\`\`typescript
import conversationsData from '../data/conversations.json';

// Use the dialogue data
const dialogues = conversationsData.dialogues;
const scenarios = conversationsData.scenarios;

// Get restaurant dialogues
const restaurantDialogues = dialogues.filter(d => d.scenario === 'Restaurant');
\`\`\`

### Grammar Component (src/pages/Grammar.tsx)
\`\`\`typescript
import grammarData from '../data/grammar-lessons.json';

// Use the grammar lessons
const lessons = grammarData.lessons;
const topics = grammarData.topics;

// Get beginner lessons
const beginnerLessons = lessons.filter(lesson => lesson.difficulty === 'beginner');
\`\`\`

## Content Summary

### Vocabulary (${this.vocabularyConverter.vocabularyData.metadata.totalWords} words)
- **Chapter 1**: Greetings and introductions (${this.vocabularyConverter.vocabularyData.categories.get('Greetings')?.wordCount || 0} words)
- **Chapter 2**: Family vocabulary (${this.vocabularyConverter.vocabularyData.categories.get('Family')?.wordCount || 0} words)
- **Chapter 3**: Restaurant vocabulary (${this.vocabularyConverter.vocabularyData.categories.get('Restaurant')?.wordCount || 0} words)

### Dialogues (${this.dialogueExtractor.metadata.totalDialogues} conversations)
- **First Meeting**: Basic greetings and introductions
- **Family Introduction**: Presenting family members
- **Restaurant Dinner**: Ordering food and drinks

### Grammar (${this.grammarConverter.metadata.totalLessons} lessons)
- **Essere Verb**: Complete conjugation and usage
- **Definite Articles**: Gender and number agreement
- **ARE Verbs**: First conjugation verbs

## Data Structure Examples

Each vocabulary word includes:
- Italian word and English translation
- Category, chapter, difficulty level
- Gender information and phonetic hints
- Example usage and tags

Each dialogue includes:
- Speaker information and conversation lines
- Italian text with English translations
- Context and scenario information
- Related vocabulary and grammar notes

Each grammar lesson includes:
- Rules, examples, and exercises
- Difficulty level and estimated completion time
- Related topics and quick reference guide

## Next Steps

1. Update your existing components to use this structured data
2. Implement progressive difficulty levels
3. Add progress tracking for completed content
4. Consider adding audio pronunciation features
5. Create practice exercises based on the grammar patterns
`;
  }

  printSummary() {
    console.log('\n📊 CONTENT GENERATION SUMMARY');
    console.log('===============================');
    console.log(`📝 Vocabulary words: ${this.vocabularyConverter.vocabularyData.metadata.totalWords}`);
    console.log(`📂 Vocabulary categories: ${this.vocabularyConverter.vocabularyData.metadata.categories.length}`);
    console.log(`💬 Dialogues: ${this.dialogueExtractor.metadata.totalDialogues}`);
    console.log(`🎭 Dialogue scenarios: ${this.dialogueExtractor.metadata.scenarios.length}`);
    console.log(`📐 Grammar lessons: ${this.grammarConverter.metadata.totalLessons}`);
    console.log(`📖 Grammar topics: ${this.grammarConverter.metadata.topics.length}`);
    console.log(`\n📁 All files saved to: ${this.outputDir}`);
    console.log(`📋 Check REACT-INTEGRATION.md for setup instructions`);
  }
}

// Export for use in other modules
module.exports = ChapterContentGenerator;

// CLI usage
if (require.main === module) {
  const outputDir = process.argv[2] || './react-app-content';

  const generator = new ChapterContentGenerator(outputDir);

  generator.generateAllContent()
    .then(() => {
      console.log('\n🎉 Content generation completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Content generation failed:', error);
      process.exit(1);
    });
}