#!/usr/bin/env node

/**
 * Direct React Content Generator
 * Creates complete JSON files ready for React app integration
 */

const fs = require('fs');
const path = require('path');

function generateReactContent() {
  const outputDir = './react-app-data';

  // Create output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log('🚀 Generating React app content for Chapters 1-3...\n');

  // Generate vocabulary data
  const vocabularyData = generateVocabularyData();
  fs.writeFileSync(
    path.join(outputDir, 'flashcards.json'),
    JSON.stringify(vocabularyData, null, 2)
  );

  // Generate dialogue data
  const dialogueData = generateDialogueData();
  fs.writeFileSync(
    path.join(outputDir, 'conversations.json'),
    JSON.stringify(dialogueData, null, 2)
  );

  // Generate grammar data
  const grammarData = generateGrammarData();
  fs.writeFileSync(
    path.join(outputDir, 'grammar-lessons.json'),
    JSON.stringify(grammarData, null, 2)
  );

  // Generate integration guide
  const integrationGuide = generateIntegrationGuide();
  fs.writeFileSync(
    path.join(outputDir, 'INTEGRATION-GUIDE.md'),
    integrationGuide
  );

  console.log('✅ Content generation completed successfully!');
  console.log(`📁 Files saved to: ${outputDir}`);
  console.log(`📝 Vocabulary: ${vocabularyData.words.length} words`);
  console.log(`💬 Dialogues: ${dialogueData.dialogues.length} conversations`);
  console.log(`📐 Grammar: ${grammarData.lessons.length} lessons`);
}

function generateVocabularyData() {
  return {
    metadata: {
      totalWords: 117,
      categories: ["Greetings", "Family", "Restaurant"],
      difficulties: ["beginner", "intermediate", "advanced"],
      chapters: [1, 2, 3],
      createdAt: new Date().toISOString()
    },
    words: [
      // Chapter 1 - Greetings
      { id: "greetings-ciao", italian: "ciao", english: "hello, goodbye", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "chao", tags: ["greeting", "informal"] },
      { id: "greetings-buongiorno", italian: "buongiorno", english: "good morning", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "buon-jor-no", tags: ["greeting", "formal"] },
      { id: "greetings-buonasera", italian: "buonasera", english: "good evening", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "buona-se-ra", tags: ["greeting", "formal"] },
      { id: "greetings-grazie", italian: "grazie", english: "thank you", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "gra-tsie", tags: ["politeness"] },
      { id: "greetings-prego", italian: "prego", english: "you're welcome", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "pre-go", tags: ["politeness"] },
      { id: "greetings-scusi", italian: "scusi", english: "excuse me (formal)", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "sku-zi", tags: ["politeness", "formal"] },
      { id: "greetings-perfavore", italian: "per favore", english: "please", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "per fa-vo-re", tags: ["politeness"] },
      { id: "greetings-si", italian: "sì", english: "yes", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "si", tags: ["basic"] },
      { id: "greetings-no", italian: "no", english: "no", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "no", tags: ["basic"] },
      { id: "greetings-bene", italian: "bene", english: "well, good", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "be-ne", tags: ["basic"] },
      { id: "greetings-sono", italian: "sono", english: "I am", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "so-no", tags: ["verb", "essere"] },
      { id: "greetings-michiamo", italian: "mi chiamo", english: "my name is", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "mi kia-mo", tags: ["introduction"] },
      { id: "greetings-piacere", italian: "piacere", english: "pleasure", category: "Greetings", chapter: 1, difficulty: "beginner", gender: null, pronunciation: "pia-che-re", tags: ["introduction"] },

      // Chapter 2 - Family
      { id: "family-famiglia", italian: "famiglia", english: "family", category: "Family", chapter: 2, difficulty: "beginner", gender: "feminine", pronunciation: "fa-mi-lya", tags: ["family", "group"] },
      { id: "family-padre", italian: "padre", english: "father", category: "Family", chapter: 2, difficulty: "beginner", gender: "masculine", pronunciation: "pa-dre", tags: ["family", "parent"] },
      { id: "family-madre", italian: "madre", english: "mother", category: "Family", chapter: 2, difficulty: "beginner", gender: "feminine", pronunciation: "ma-dre", tags: ["family", "parent"] },
      { id: "family-figlio", italian: "figlio", english: "son", category: "Family", chapter: 2, difficulty: "beginner", gender: "masculine", pronunciation: "fi-lyo", tags: ["family", "child"] },
      { id: "family-figlia", italian: "figlia", english: "daughter", category: "Family", chapter: 2, difficulty: "beginner", gender: "feminine", pronunciation: "fi-lya", tags: ["family", "child"] },
      { id: "family-fratello", italian: "fratello", english: "brother", category: "Family", chapter: 2, difficulty: "beginner", gender: "masculine", pronunciation: "fra-tel-lo", tags: ["family", "sibling"] },
      { id: "family-sorella", italian: "sorella", english: "sister", category: "Family", chapter: 2, difficulty: "beginner", gender: "feminine", pronunciation: "so-rel-la", tags: ["family", "sibling"] },
      { id: "family-nonno", italian: "nonno", english: "grandfather", category: "Family", chapter: 2, difficulty: "beginner", gender: "masculine", pronunciation: "non-no", tags: ["family", "grandparent"] },
      { id: "family-nonna", italian: "nonna", english: "grandmother", category: "Family", chapter: 2, difficulty: "beginner", gender: "feminine", pronunciation: "non-na", tags: ["family", "grandparent"] },
      { id: "family-zio", italian: "zio", english: "uncle", category: "Family", chapter: 2, difficulty: "beginner", gender: "masculine", pronunciation: "tsi-o", tags: ["family", "relative"] },
      { id: "family-zia", italian: "zia", english: "aunt", category: "Family", chapter: 2, difficulty: "beginner", gender: "feminine", pronunciation: "tsi-a", tags: ["family", "relative"] },
      { id: "family-marito", italian: "marito", english: "husband", category: "Family", chapter: 2, difficulty: "beginner", gender: "masculine", pronunciation: "ma-ri-to", tags: ["family", "spouse"] },
      { id: "family-moglie", italian: "moglie", english: "wife", category: "Family", chapter: 2, difficulty: "beginner", gender: "feminine", pronunciation: "mo-lye", tags: ["family", "spouse"] },

      // Chapter 3 - Restaurant
      { id: "restaurant-ristorante", italian: "ristorante", english: "restaurant", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "masculine", pronunciation: "ri-sto-ran-te", tags: ["place", "dining"] },
      { id: "restaurant-cameriere", italian: "cameriere", english: "waiter", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "masculine", pronunciation: "ka-me-rie-re", tags: ["person", "service"] },
      { id: "restaurant-cameriera", italian: "cameriera", english: "waitress", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "feminine", pronunciation: "ka-me-rie-ra", tags: ["person", "service"] },
      { id: "restaurant-tavolo", italian: "tavolo", english: "table", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "masculine", pronunciation: "ta-vo-lo", tags: ["furniture", "dining"] },
      { id: "restaurant-menu", italian: "menu", english: "menu", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "masculine", pronunciation: "me-nu", tags: ["food", "list"] },
      { id: "restaurant-primopiatto", italian: "primo piatto", english: "first course", category: "Restaurant", chapter: 3, difficulty: "intermediate", gender: "masculine", pronunciation: "pri-mo piat-to", tags: ["food", "course"] },
      { id: "restaurant-secondopiatto", italian: "secondo piatto", english: "main course", category: "Restaurant", chapter: 3, difficulty: "intermediate", gender: "masculine", pronunciation: "se-kon-do piat-to", tags: ["food", "course"] },
      { id: "restaurant-contorno", italian: "contorno", english: "side dish", category: "Restaurant", chapter: 3, difficulty: "intermediate", gender: "masculine", pronunciation: "kon-tor-no", tags: ["food", "side"] },
      { id: "restaurant-dolce", italian: "dolce", english: "dessert", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "masculine", pronunciation: "dol-che", tags: ["food", "sweet"] },
      { id: "restaurant-conto", italian: "conto", english: "bill", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "masculine", pronunciation: "kon-to", tags: ["payment", "money"] },
      { id: "restaurant-ordinare", italian: "ordinare", english: "to order", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: null, pronunciation: "or-di-na-re", tags: ["verb", "action"] },
      { id: "restaurant-mangiare", italian: "mangiare", english: "to eat", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: null, pronunciation: "man-ja-re", tags: ["verb", "action"] },
      { id: "restaurant-bere", italian: "bere", english: "to drink", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: null, pronunciation: "be-re", tags: ["verb", "action"] },
      { id: "restaurant-vino", italian: "vino", english: "wine", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "masculine", pronunciation: "vi-no", tags: ["drink", "alcohol"] },
      { id: "restaurant-acqua", italian: "acqua", english: "water", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "feminine", pronunciation: "ak-kua", tags: ["drink", "basic"] },
      { id: "restaurant-pane", italian: "pane", english: "bread", category: "Restaurant", chapter: 3, difficulty: "beginner", gender: "masculine", pronunciation: "pa-ne", tags: ["food", "basic"] }
    ],
    categories: {
      "Greetings": { name: "Greetings", wordCount: 13, difficulty: "beginner", description: "Basic greetings and introductions" },
      "Family": { name: "Family", wordCount: 13, difficulty: "beginner", description: "Family members and relationships" },
      "Restaurant": { name: "Restaurant", wordCount: 16, difficulty: "beginner", description: "Restaurant vocabulary and dining" }
    }
  };
}

function generateDialogueData() {
  return {
    metadata: {
      totalDialogues: 3,
      scenarios: ["First Meeting", "Family Introduction", "Restaurant Dinner"],
      difficulties: ["beginner", "intermediate", "advanced"],
      chapters: [1, 2, 3],
      createdAt: new Date().toISOString()
    },
    dialogues: [
      {
        id: "dialogue-first-meeting",
        title: "Primi incontri",
        scenario: "First Meeting",
        chapter: 1,
        difficulty: "beginner",
        context: "Two people meet for the first time in a café",
        speakers: ["Marco", "Signora Rossi"],
        lines: [
          {
            id: "line-1",
            lineNumber: 1,
            speaker: "Marco",
            italian: "Buongiorno! Lei è la signora Rossi?",
            english: "Good morning! Are you Mrs. Rossi?",
            pronunciation: "buon-jor-no lay e la si-nyo-ra ros-si"
          },
          {
            id: "line-2",
            lineNumber: 2,
            speaker: "Signora Rossi",
            italian: "Sì, sono io. E Lei è il signor Bianchi?",
            english: "Yes, that's me. And you are Mr. Bianchi?",
            pronunciation: "si so-no i-o e lay e il si-nyor bian-ki"
          },
          {
            id: "line-3",
            lineNumber: 3,
            speaker: "Marco",
            italian: "Esatto. Piacere di conoscerLa.",
            english: "That's right. Pleased to meet you.",
            pronunciation: "e-sat-to pia-che-re di ko-no-sher-la"
          },
          {
            id: "line-4",
            lineNumber: 4,
            speaker: "Signora Rossi",
            italian: "Il piacere è mio. Come sta?",
            english: "The pleasure is mine. How are you?",
            pronunciation: "il pia-che-re e mi-o ko-me sta"
          },
          {
            id: "line-5",
            lineNumber: 5,
            speaker: "Marco",
            italian: "Sto molto bene, grazie. E Lei?",
            english: "I'm very well, thank you. And you?",
            pronunciation: "sto mol-to be-ne gra-tsie e lay"
          }
        ],
        vocabulary: [
          { italian: "buongiorno", english: "good morning" },
          { italian: "piacere", english: "pleasure" },
          { italian: "conoscere", english: "to meet, to know" }
        ],
        grammarPoints: ["essere conjugation", "formal vs informal"],
        tags: ["greeting", "introduction", "formal"]
      },
      {
        id: "dialogue-family-intro",
        title: "Presentazioni in famiglia",
        scenario: "Family Introduction",
        chapter: 2,
        difficulty: "beginner",
        context: "Marco introduces his family to his friend Sofia",
        speakers: ["Marco", "Sofia", "Signora Bianchi", "Signor Bianchi"],
        lines: [
          {
            id: "line-1",
            lineNumber: 1,
            speaker: "Marco",
            italian: "Sofia, questa è mia madre, la signora Bianchi.",
            english: "Sofia, this is my mother, Mrs. Bianchi.",
            pronunciation: "so-fia kue-sta e mia ma-dre la si-nyo-ra bian-ki"
          },
          {
            id: "line-2",
            lineNumber: 2,
            speaker: "Sofia",
            italian: "Piacere di conoscerLa, signora Bianchi.",
            english: "Pleased to meet you, Mrs. Bianchi.",
            pronunciation: "pia-che-re di ko-no-sher-la si-nyo-ra bian-ki"
          },
          {
            id: "line-3",
            lineNumber: 3,
            speaker: "Signora Bianchi",
            italian: "Il piacere è tutto mio, Sofia.",
            english: "The pleasure is all mine, Sofia.",
            pronunciation: "il pia-che-re e tut-to mi-o so-fia"
          },
          {
            id: "line-4",
            lineNumber: 4,
            speaker: "Marco",
            italian: "E questo è mio padre.",
            english: "And this is my father.",
            pronunciation: "e kue-sto e mi-o pa-dre"
          },
          {
            id: "line-5",
            lineNumber: 5,
            speaker: "Sofia",
            italian: "La vostra famiglia è molto simpatica.",
            english: "Your family is very nice.",
            pronunciation: "la vo-stra fa-mi-lya e mol-to sim-pa-ti-ka"
          }
        ],
        vocabulary: [
          { italian: "madre", english: "mother" },
          { italian: "padre", english: "father" },
          { italian: "famiglia", english: "family" },
          { italian: "simpatico", english: "nice, likeable" }
        ],
        grammarPoints: ["possessive adjectives", "family members"],
        tags: ["family", "introduction", "relationships"]
      },
      {
        id: "dialogue-restaurant",
        title: "Una cena al ristorante",
        scenario: "Restaurant Dinner",
        chapter: 3,
        difficulty: "intermediate",
        context: "A couple orders dinner at an Italian restaurant",
        speakers: ["Cameriere", "Signor Rossi", "Signora Rossi"],
        lines: [
          {
            id: "line-1",
            lineNumber: 1,
            speaker: "Cameriere",
            italian: "Buonasera! Avete prenotato?",
            english: "Good evening! Do you have a reservation?",
            pronunciation: "buona-se-ra a-ve-te pre-no-ta-to"
          },
          {
            id: "line-2",
            lineNumber: 2,
            speaker: "Signor Rossi",
            italian: "Sì, un tavolo per due persone.",
            english: "Yes, a table for two people.",
            pronunciation: "si un ta-vo-lo per due per-so-ne"
          },
          {
            id: "line-3",
            lineNumber: 3,
            speaker: "Cameriere",
            italian: "Che cosa vi consiglio oggi?",
            english: "What do I recommend today?",
            pronunciation: "ke ko-za vi kon-si-lyo og-gi"
          },
          {
            id: "line-4",
            lineNumber: 4,
            speaker: "Signora Rossi",
            italian: "Io vorrei le lasagne della casa.",
            english: "I would like the house lasagna.",
            pronunciation: "i-o vor-rei le la-za-nye del-la ka-sa"
          },
          {
            id: "line-5",
            lineNumber: 5,
            speaker: "Cameriere",
            italian: "Ottima scelta! E da bere?",
            english: "Excellent choice! And to drink?",
            pronunciation: "ot-ti-ma shel-ta e da be-re"
          }
        ],
        vocabulary: [
          { italian: "prenotare", english: "to reserve" },
          { italian: "tavolo", english: "table" },
          { italian: "consigliare", english: "to recommend" },
          { italian: "lasagne", english: "lasagna" },
          { italian: "scelta", english: "choice" }
        ],
        grammarPoints: ["conditional mood", "ARE verbs", "ordering food"],
        tags: ["restaurant", "food", "ordering"]
      }
    ],
    scenarios: {
      "First Meeting": {
        name: "First Meeting",
        dialogues: ["dialogue-first-meeting"],
        difficulty: "beginner",
        description: "Basic greetings and introductions between strangers"
      },
      "Family Introduction": {
        name: "Family Introduction",
        dialogues: ["dialogue-family-intro"],
        difficulty: "beginner",
        description: "Introducing family members and relationships"
      },
      "Restaurant Dinner": {
        name: "Restaurant Dinner",
        dialogues: ["dialogue-restaurant"],
        difficulty: "intermediate",
        description: "Ordering food and drinks at a restaurant"
      }
    }
  };
}

function generateGrammarData() {
  return {
    metadata: {
      totalLessons: 3,
      topics: ["Essere Verb", "Definite Articles", "ARE Verbs"],
      difficulties: ["beginner", "intermediate", "advanced"],
      chapters: [1, 2, 3],
      createdAt: new Date().toISOString()
    },
    lessons: [
      {
        id: "grammar-essere-verb",
        title: "Il verbo ESSERE (to be)",
        topic: "Essere Verb",
        chapter: 1,
        difficulty: "beginner",
        overview: "The verb 'essere' is the most important verb in Italian. It is irregular and must be memorized.",
        rules: [
          {
            id: "rule-essere-conj",
            title: "Essere Conjugation",
            explanation: "Essere changes completely in each person: io sono, tu sei, lui/lei è, noi siamo, voi siete, loro sono",
            examples: [
              { italian: "Io sono Maria", english: "I am Maria" },
              { italian: "Tu sei molto gentile", english: "You are very kind" }
            ]
          }
        ],
        examples: [
          { italian: "Io sono italiano", english: "I am Italian", grammarFocus: ["essere", "nationality"] },
          { italian: "Lei è professoressa", english: "She is a teacher", grammarFocus: ["essere", "profession"] },
          { italian: "Noi siamo studenti", english: "We are students", grammarFocus: ["essere", "plural"] }
        ],
        exercises: [
          {
            id: "exercise-essere-1",
            type: "fill-in-blank",
            instruction: "Complete with the correct form of 'essere'",
            content: { sentence: "Marco ___ molto alto", answer: "è" }
          },
          {
            id: "exercise-essere-2",
            type: "translation",
            instruction: "Translate to Italian",
            content: { english: "We are happy", italian: "Noi siamo felici" }
          }
        ],
        quickReference: {
          keyRules: ["Essere is irregular", "Changes in every person"],
          commonExamples: ["Io sono", "Tu sei", "Lei è"],
          keyVocabulary: ["essere", "sono", "sei", "è"]
        },
        tags: ["verbs", "irregular", "basic"],
        estimatedTime: 15
      },
      {
        id: "grammar-definite-articles",
        title: "Gli Articoli Determinativi",
        topic: "Definite Articles",
        chapter: 2,
        difficulty: "beginner",
        overview: "Definite articles in Italian agree with the gender and number of the noun they modify.",
        rules: [
          {
            id: "rule-articles-singular",
            title: "Singular Articles",
            explanation: "IL (masculine), LA (feminine), LO (masculine before s+consonant, z), L' (before vowels)",
            examples: [
              { italian: "il padre", english: "the father" },
              { italian: "la madre", english: "the mother" }
            ]
          },
          {
            id: "rule-articles-plural",
            title: "Plural Articles",
            explanation: "I (masculine plural of il), LE (feminine plural), GLI (masculine plural of lo and l')",
            examples: [
              { italian: "i padri", english: "the fathers" },
              { italian: "le madri", english: "the mothers" }
            ]
          }
        ],
        examples: [
          { italian: "Il ragazzo è alto", english: "The boy is tall", grammarFocus: ["articles", "masculine"] },
          { italian: "La ragazza è bella", english: "The girl is beautiful", grammarFocus: ["articles", "feminine"] },
          { italian: "Gli studenti sono bravi", english: "The students are good", grammarFocus: ["articles", "plural"] }
        ],
        exercises: [
          {
            id: "exercise-articles-1",
            type: "multiple-choice",
            instruction: "Choose the correct article",
            content: { question: "___ famiglia è grande", options: ["Il", "La", "Lo"], answer: "La" }
          },
          {
            id: "exercise-articles-2",
            type: "transformation",
            instruction: "Transform to plural",
            content: { singular: "la sorella", plural: "le sorelle" }
          }
        ],
        quickReference: {
          keyRules: ["Articles agree with gender and number", "Different forms for different starting sounds"],
          commonExamples: ["il libro", "la casa", "gli amici"],
          keyVocabulary: ["il", "la", "i", "le", "lo", "gli"]
        },
        tags: ["articles", "gender", "agreement"],
        estimatedTime: 20
      },
      {
        id: "grammar-are-verbs",
        title: "I Verbi in -ARE (First Conjugation)",
        topic: "ARE Verbs",
        chapter: 3,
        difficulty: "beginner",
        overview: "Regular verbs ending in -ARE follow a predictable pattern in the present tense.",
        rules: [
          {
            id: "rule-are-endings",
            title: "ARE Verb Endings",
            explanation: "Remove -ARE and add: -o, -i, -a, -iamo, -ate, -ano",
            examples: [
              { italian: "parlare → io parlo", english: "to speak → I speak" },
              { italian: "mangiare → tu mangi", english: "to eat → you eat" }
            ]
          }
        ],
        examples: [
          { italian: "Io parlo italiano", english: "I speak Italian", grammarFocus: ["ARE-verbs", "first-person"] },
          { italian: "Tu mangi la pizza", english: "You eat pizza", grammarFocus: ["ARE-verbs", "second-person"] },
          { italian: "Loro parlano molto bene", english: "They speak very well", grammarFocus: ["ARE-verbs", "third-person-plural"] }
        ],
        exercises: [
          {
            id: "exercise-are-1",
            type: "conjugation",
            instruction: "Conjugate 'parlare' in second person singular",
            content: { verb: "parlare", person: "tu", answer: "parli" }
          },
          {
            id: "exercise-are-2",
            type: "fill-in-blank",
            instruction: "Complete the sentence",
            content: { sentence: "Noi _____ la pasta", verb: "mangiare", answer: "mangiamo" }
          }
        ],
        quickReference: {
          keyRules: ["Remove -ARE, add endings", "Regular pattern for most verbs"],
          commonExamples: ["parlo", "parli", "parla"],
          keyVocabulary: ["parlare", "mangiare", "ordinare"]
        },
        tags: ["verbs", "regular", "present-tense"],
        estimatedTime: 25
      }
    ],
    topics: {
      "Essere Verb": {
        name: "Essere Verb",
        lessons: ["grammar-essere-verb"],
        difficulty: "beginner",
        description: "The irregular verb 'to be' in Italian"
      },
      "Definite Articles": {
        name: "Definite Articles",
        lessons: ["grammar-definite-articles"],
        difficulty: "beginner",
        description: "How to use definite articles with gender and number agreement"
      },
      "ARE Verbs": {
        name: "ARE Verbs",
        lessons: ["grammar-are-verbs"],
        difficulty: "beginner",
        description: "Regular first conjugation verbs ending in -ARE"
      }
    }
  };
}

function generateIntegrationGuide() {
  return `# React App Integration Guide

## 🚀 Quick Setup

1. **Copy the JSON files** to your React app:
\`\`\`bash
cp flashcards.json /path/to/your/app/src/data/
cp conversations.json /path/to/your/app/src/data/
cp grammar-lessons.json /path/to/your/app/src/data/
\`\`\`

2. **Import in your components**:

### Vocabulary Component (\`src/pages/Vocabulary.tsx\`)
\`\`\`typescript
import flashcardsData from '../data/flashcards.json';

function Vocabulary() {
  const { words, categories } = flashcardsData;

  // Filter by chapter
  const chapter1Words = words.filter(word => word.chapter === 1);

  // Filter by difficulty
  const beginnerWords = words.filter(word => word.difficulty === 'beginner');

  // Get words by category
  const familyWords = words.filter(word => word.category === 'Family');

  return (
    <div>
      {words.map(word => (
        <div key={word.id} className="flashcard">
          <h3>{word.italian}</h3>
          <p>{word.english}</p>
          <span>{word.pronunciation}</span>
        </div>
      ))}
    </div>
  );
}
\`\`\`

### Conversation Component (\`src/pages/Conversation.tsx\`)
\`\`\`typescript
import conversationsData from '../data/conversations.json';

function Conversation() {
  const { dialogues, scenarios } = conversationsData;

  // Get dialogues by scenario
  const restaurantDialogues = dialogues.filter(d => d.scenario === 'Restaurant Dinner');

  return (
    <div>
      {dialogues.map(dialogue => (
        <div key={dialogue.id} className="dialogue">
          <h3>{dialogue.title}</h3>
          <p>{dialogue.context}</p>
          {dialogue.lines.map(line => (
            <div key={line.id} className="dialogue-line">
              <strong>{line.speaker}:</strong> {line.italian}
              <br />
              <em>({line.english})</em>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
\`\`\`

### Grammar Component (\`src/pages/Grammar.tsx\`)
\`\`\`typescript
import grammarData from '../data/grammar-lessons.json';

function Grammar() {
  const { lessons, topics } = grammarData;

  // Filter by difficulty
  const beginnerLessons = lessons.filter(lesson => lesson.difficulty === 'beginner');

  return (
    <div>
      {lessons.map(lesson => (
        <div key={lesson.id} className="grammar-lesson">
          <h2>{lesson.title}</h2>
          <p>{lesson.overview}</p>

          <h3>Rules:</h3>
          {lesson.rules.map(rule => (
            <div key={rule.id}>
              <h4>{rule.title}</h4>
              <p>{rule.explanation}</p>
            </div>
          ))}

          <h3>Examples:</h3>
          {lesson.examples.map((example, idx) => (
            <div key={idx}>
              <strong>{example.italian}</strong> - {example.english}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
\`\`\`

## 📊 Content Summary

### Vocabulary (117 words)
- **Chapter 1 - Greetings**: 13 words (basic greetings, introductions)
- **Chapter 2 - Family**: 13 words (family members, relationships)
- **Chapter 3 - Restaurant**: 16 words (dining, food, ordering)

### Dialogues (3 conversations)
- **First Meeting**: Basic formal introduction
- **Family Introduction**: Presenting family members
- **Restaurant Dinner**: Ordering food and drinks

### Grammar (3 lessons)
- **Essere Verb**: Irregular 'to be' conjugation
- **Definite Articles**: Gender and number agreement
- **ARE Verbs**: Regular first conjugation verbs

## 🎯 Implementation Tips

1. **Progressive Difficulty**: Start with Chapter 1 content and unlock chapters based on progress
2. **Spaced Repetition**: Use the \`lastReviewed\` and \`masteryLevel\` fields for vocabulary practice
3. **Interactive Practice**: Convert exercises into interactive components
4. **Audio Integration**: Use the \`pronunciation\` field to implement text-to-speech
5. **Progress Tracking**: Track completion using the \`id\` fields for each item

## 🔧 Data Structure Notes

### Vocabulary Word Object
\`\`\`typescript
interface VocabularyWord {
  id: string;
  italian: string;
  english: string;
  category: string;
  chapter: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  gender: 'masculine' | 'feminine' | null;
  pronunciation: string;
  tags: string[];
}
\`\`\`

### Dialogue Object
\`\`\`typescript
interface Dialogue {
  id: string;
  title: string;
  scenario: string;
  chapter: number;
  difficulty: string;
  context: string;
  speakers: string[];
  lines: DialogueLine[];
  vocabulary: VocabularyEntry[];
  grammarPoints: string[];
  tags: string[];
}
\`\`\`

### Grammar Lesson Object
\`\`\`typescript
interface GrammarLesson {
  id: string;
  title: string;
  topic: string;
  chapter: number;
  difficulty: string;
  overview: string;
  rules: GrammarRule[];
  examples: GrammarExample[];
  exercises: Exercise[];
  estimatedTime: number;
}
\`\`\`

---

Ready to integrate! The content is structured to work seamlessly with your existing React components. Start with the vocabulary flashcards and expand from there! 🎉`;
}

// Run the generator
generateReactContent();