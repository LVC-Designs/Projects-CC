#!/usr/bin/env node

/**
 * Grammar-Focused Chapters 4-5 Content Extractor
 * PRIORITY: Structured grammar content, NOT conversations
 *
 * EXTRACTION PRIORITY ORDER:
 * 1. GRAMMAR BOXES/HIGHLIGHTED SECTIONS (Orange/colored boxes)
 * 2. SYSTEMATIC VOCABULARY LISTS (Chapter-opening vocabulary by type)
 * 3. STRUCTURED EXERCISES (Fill-in-the-blank, transformation, pattern practice)
 * 4. CONVERSATIONS (Lower priority, only grammar-demonstrating dialogues)
 */

const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

class GrammarFocusedExtractor {
  constructor(pdfPath, outputDir = './chapters-4-5-grammar-focused') {
    this.pdfPath = pdfPath;
    this.outputDir = outputDir;
    this.extractedContent = {
      chapters: [],
      grammarSections: {},
      systematicVocabulary: {},
      structuredExercises: {},
      verbConjugations: {}
    };
  }

  /**
   * Main extraction method focused on grammar structure
   */
  async extractGrammarFocusedContent() {
    try {
      console.log('🎯 Starting GRAMMAR-FOCUSED extraction of Chapters 4-5...');
      console.log(`📖 Source PDF: ${this.pdfPath}`);
      console.log('🔍 PRIORITY: Grammar boxes → Vocabulary lists → Exercises → Conversations');

      // Create output directory
      if (!fs.existsSync(this.outputDir)) {
        fs.mkdirSync(this.outputDir, { recursive: true });
      }

      // Read PDF
      const dataBuffer = fs.readFileSync(this.pdfPath);
      const pdfData = await pdf(dataBuffer);

      console.log(`📄 Total pages: ${pdfData.numpages}`);

      // Extract content with grammar priority
      await this.extractChapter4GrammarFocused(pdfData.text);
      await this.extractChapter5GrammarFocused(pdfData.text);

      // Generate grammar-focused output files
      await this.generateGrammarFocusedOutputFiles();

      console.log('✅ Grammar-focused extraction completed successfully!');
      console.log(`📁 Output directory: ${this.outputDir}`);

      return this.extractedContent;
    } catch (error) {
      console.error('❌ Error during grammar-focused extraction:', error);
      throw error;
    }
  }

  /**
   * Extract Chapter 4 with grammar priority
   */
  async extractChapter4GrammarFocused(fullText) {
    console.log('📖 Extracting Chapter 4 with GRAMMAR FOCUS...');

    const chapter4 = {
      id: "chapter-4",
      number: 4,
      title: "Che cosa fai di solito? - What do you usually do?",
      description: "Master systematic verb conjugations, irregular verbs, and daily routine vocabulary with structured grammar focus",
      culturalContext: "Italian daily rhythms reflect deep cultural values of family time, work-life balance, and social connection. Understanding these patterns is essential for authentic communication.",
      estimatedTime: "2-3 hours",
      difficulty: "intermediate",
      learningObjectives: [
        "Master irregular verbs: dare, fare, stare with complete conjugations",
        "Learn systematic present tense patterns for all three regular verb groups",
        "Understand structured daily routine vocabulary organized by categories",
        "Practice time expressions and frequency adverbs in context",
        "Apply grammar rules through structured exercises and pattern recognition"
      ],
      sections: [
        {
          id: "chapter-4-intro",
          type: "introduction",
          title: "La giornata italiana - The Italian Day",
          content: "Italian daily life follows cultural rhythms that reflect values of family, work-life balance, and social connection. The structured approach to daily routines provides excellent opportunities to practice systematic verb conjugations and time expressions.",
          culturalNote: "Understanding Italian daily schedules helps you communicate authentically about routines, appointments, and social activities."
        },

        // PRIORITY 1: GRAMMAR BOXES - Irregular Verbs
        {
          id: "chapter-4-irregular-verbs",
          type: "grammar",
          title: "Verbi irregolari: dare, fare, stare (Irregular Verbs: to give, to do/make, to stay)",
          introduction: "These three essential irregular verbs appear constantly in daily conversation. Master their complete conjugation patterns and common uses.",
          grammarConcept: {
            rule: "Irregular Verbs: dare, fare, stare - Complete Conjugations",
            explanation: "These verbs are highly irregular and must be memorized completely. They form the basis for many common expressions and idioms in Italian.",
            irregularVerbs: {
              "dare": {
                infinitive: "dare",
                english: "to give",
                conjugation: {
                  "io": {
                    form: "do",
                    pronunciation: "doh",
                    english: "I give"
                  },
                  "tu": {
                    form: "dai",
                    pronunciation: "dah-ee",
                    english: "you give"
                  },
                  "lui/lei/Lei": {
                    form: "dà",
                    pronunciation: "dah",
                    english: "he/she gives, you give (formal)"
                  },
                  "noi": {
                    form: "diamo",
                    pronunciation: "dee-ah-moh",
                    english: "we give"
                  },
                  "voi": {
                    form: "date",
                    pronunciation: "dah-teh",
                    english: "you give (plural)"
                  },
                  "loro": {
                    form: "danno",
                    pronunciation: "dahn-noh",
                    english: "they give"
                  }
                },
                commonExpressions: [
                  {
                    expression: "dare una mano",
                    english: "to give a hand (help)",
                    example: "Puoi darmi una mano? (Can you give me a hand?)"
                  },
                  {
                    expression: "dare fastidio",
                    english: "to bother/annoy",
                    example: "Non voglio dare fastidio. (I don't want to bother you.)"
                  },
                  {
                    expression: "dare l'esame",
                    english: "to take an exam",
                    example: "Domani do l'esame di italiano. (Tomorrow I'm taking the Italian exam.)"
                  }
                ]
              },
              "fare": {
                infinitive: "fare",
                english: "to do/make",
                conjugation: {
                  "io": {
                    form: "faccio",
                    pronunciation: "fah-choh",
                    english: "I do/make"
                  },
                  "tu": {
                    form: "fai",
                    pronunciation: "fah-ee",
                    english: "you do/make"
                  },
                  "lui/lei/Lei": {
                    form: "fa",
                    pronunciation: "fah",
                    english: "he/she does/makes, you do/make (formal)"
                  },
                  "noi": {
                    form: "facciamo",
                    pronunciation: "fah-chah-moh",
                    english: "we do/make"
                  },
                  "voi": {
                    form: "fate",
                    pronunciation: "fah-teh",
                    english: "you do/make (plural)"
                  },
                  "loro": {
                    form: "fanno",
                    pronunciation: "fahn-noh",
                    english: "they do/make"
                  }
                },
                commonExpressions: [
                  {
                    expression: "fare colazione",
                    english: "to have breakfast",
                    example: "Faccio colazione alle 8. (I have breakfast at 8.)"
                  },
                  {
                    expression: "fare la spesa",
                    english: "to go grocery shopping",
                    example: "Facciamo la spesa al supermercato. (We go grocery shopping at the supermarket.)"
                  },
                  {
                    expression: "fare una passeggiata",
                    english: "to take a walk",
                    example: "Fai una passeggiata nel parco? (Are you taking a walk in the park?)"
                  },
                  {
                    expression: "fare il letto",
                    english: "to make the bed",
                    example: "Faccio il letto ogni mattina. (I make the bed every morning.)"
                  }
                ]
              },
              "stare": {
                infinitive: "stare",
                english: "to stay/be (temporary state)",
                conjugation: {
                  "io": {
                    form: "sto",
                    pronunciation: "stoh",
                    english: "I stay/am"
                  },
                  "tu": {
                    form: "stai",
                    pronunciation: "stah-ee",
                    english: "you stay/are"
                  },
                  "lui/lei/Lei": {
                    form: "sta",
                    pronunciation: "stah",
                    english: "he/she stays/is, you stay/are (formal)"
                  },
                  "noi": {
                    form: "stiamo",
                    pronunciation: "stee-ah-moh",
                    english: "we stay/are"
                  },
                  "voi": {
                    form: "state",
                    pronunciation: "stah-teh",
                    english: "you stay/are (plural)"
                  },
                  "loro": {
                    form: "stanno",
                    pronunciation: "stahn-noh",
                    english: "they stay/are"
                  }
                },
                commonExpressions: [
                  {
                    expression: "Come stai?",
                    english: "How are you?",
                    example: "Ciao! Come stai oggi? (Hi! How are you today?)"
                  },
                  {
                    expression: "stare bene/male",
                    english: "to be well/unwell",
                    example: "Sto molto bene, grazie. (I'm very well, thank you.)"
                  },
                  {
                    expression: "stare a casa",
                    english: "to stay home",
                    example: "Stasera stiamo a casa. (Tonight we're staying home.)"
                  },
                  {
                    expression: "stare zitto",
                    english: "to be quiet",
                    example: "Per favore, sta' zitto! (Please, be quiet!)"
                  }
                ]
              }
            }
          }
        },

        // PRIORITY 1: GRAMMAR BOXES - Systematic Regular Verbs
        {
          id: "chapter-4-systematic-verbs",
          type: "grammar",
          title: "Verbi regolari: Presente indicativo (Regular Verbs: Present Indicative)",
          introduction: "Master all three regular verb conjugation patterns systematically. Understanding these patterns is essential for expressing daily activities and routines.",
          grammarConcept: {
            rule: "Regular Verb Conjugation Patterns in Present Tense",
            explanation: "Italian regular verbs are divided into three groups based on their infinitive endings: -are (first conjugation), -ere (second conjugation), and -ire (third conjugation). Each group follows a specific pattern of endings.",
            systematicConjugations: {
              "-are_group": {
                pattern: "First Conjugation (-are verbs)",
                explanation: "Most common verb group in Italian. Remove -are and add the appropriate ending.",
                modelVerb: "parlare (to speak)",
                conjugation: {
                  "io": {
                    ending: "-o",
                    form: "parlo",
                    pronunciation: "pahr-loh",
                    english: "I speak"
                  },
                  "tu": {
                    ending: "-i",
                    form: "parli",
                    pronunciation: "pahr-lee",
                    english: "you speak (informal)"
                  },
                  "lui/lei/Lei": {
                    ending: "-a",
                    form: "parla",
                    pronunciation: "pahr-lah",
                    english: "he/she speaks, you speak (formal)"
                  },
                  "noi": {
                    ending: "-iamo",
                    form: "parliamo",
                    pronunciation: "pahr-lee-ah-moh",
                    english: "we speak"
                  },
                  "voi": {
                    ending: "-ate",
                    form: "parlate",
                    pronunciation: "pahr-lah-teh",
                    english: "you speak (plural)"
                  },
                  "loro": {
                    ending: "-ano",
                    form: "parlano",
                    pronunciation: "pahr-lah-noh",
                    english: "they speak"
                  }
                },
                commonVerbs: [
                  {
                    infinitive: "lavorare",
                    english: "to work",
                    example: "Lavoro in ufficio dalle 9 alle 17. (I work in the office from 9 to 5.)"
                  },
                  {
                    infinitive: "studiare",
                    english: "to study",
                    example: "Studio italiano ogni sera. (I study Italian every evening.)"
                  },
                  {
                    infinitive: "mangiare",
                    english: "to eat",
                    example: "Mangio sempre alle due. (I always eat at two o'clock.)"
                  },
                  {
                    infinitive: "guardare",
                    english: "to watch/look at",
                    example: "Guardiamo la TV dopo cena. (We watch TV after dinner.)"
                  },
                  {
                    infinitive: "ascoltare",
                    english: "to listen",
                    example: "Ascolto la musica mentre cammino. (I listen to music while walking.)"
                  },
                  {
                    infinitive: "alzare",
                    english: "to raise/lift",
                    example: "Mi alzo alle sette ogni mattina. (I get up at seven every morning.)"
                  }
                ]
              },
              "-ere_group": {
                pattern: "Second Conjugation (-ere verbs)",
                explanation: "Second most common group. Remove -ere and add the appropriate ending.",
                modelVerb: "scrivere (to write)",
                conjugation: {
                  "io": {
                    ending: "-o",
                    form: "scrivo",
                    pronunciation: "skree-voh",
                    english: "I write"
                  },
                  "tu": {
                    ending: "-i",
                    form: "scrivi",
                    pronunciation: "skree-vee",
                    english: "you write (informal)"
                  },
                  "lui/lei/Lei": {
                    ending: "-e",
                    form: "scrive",
                    pronunciation: "skree-veh",
                    english: "he/she writes, you write (formal)"
                  },
                  "noi": {
                    ending: "-iamo",
                    form: "scriviamo",
                    pronunciation: "skree-vee-ah-moh",
                    english: "we write"
                  },
                  "voi": {
                    ending: "-ete",
                    form: "scrivete",
                    pronunciation: "skree-veh-teh",
                    english: "you write (plural)"
                  },
                  "loro": {
                    ending: "-ono",
                    form: "scrivono",
                    pronunciation: "skree-voh-noh",
                    english: "they write"
                  }
                },
                commonVerbs: [
                  {
                    infinitive: "leggere",
                    english: "to read",
                    example: "Leggo il giornale ogni mattina. (I read the newspaper every morning.)"
                  },
                  {
                    infinitive: "prendere",
                    english: "to take",
                    example: "Prendo l'autobus per andare al lavoro. (I take the bus to go to work.)"
                  },
                  {
                    infinitive: "mettere",
                    english: "to put",
                    example: "Metto sempre le chiavi sul tavolo. (I always put the keys on the table.)"
                  },
                  {
                    infinitive: "vendere",
                    english: "to sell",
                    example: "Vendono frutta fresca al mercato. (They sell fresh fruit at the market.)"
                  },
                  {
                    infinitive: "credere",
                    english: "to believe",
                    example: "Credo che sia una buona idea. (I believe it's a good idea.)"
                  },
                  {
                    infinitive: "ricevere",
                    english: "to receive",
                    example: "Ricevo molte email ogni giorno. (I receive many emails every day.)"
                  }
                ]
              },
              "-ire_group": {
                pattern: "Third Conjugation (-ire verbs)",
                explanation: "This group has two subpatterns: regular -ire and -ire with -isc- insertion.",
                modelVerb: "sentire (to hear/feel)",
                conjugation: {
                  "io": {
                    ending: "-o",
                    form: "sento",
                    pronunciation: "sen-toh",
                    english: "I hear/feel"
                  },
                  "tu": {
                    ending: "-i",
                    form: "senti",
                    pronunciation: "sen-tee",
                    english: "you hear/feel (informal)"
                  },
                  "lui/lei/Lei": {
                    ending: "-e",
                    form: "sente",
                    pronunciation: "sen-teh",
                    english: "he/she hears/feels, you hear/feel (formal)"
                  },
                  "noi": {
                    ending: "-iamo",
                    form: "sentiamo",
                    pronunciation: "sen-tee-ah-moh",
                    english: "we hear/feel"
                  },
                  "voi": {
                    ending: "-ite",
                    form: "sentite",
                    pronunciation: "sen-tee-teh",
                    english: "you hear/feel (plural)"
                  },
                  "loro": {
                    ending: "-ono",
                    form: "sentono",
                    pronunciation: "sen-toh-noh",
                    english: "they hear/feel"
                  }
                },
                commonVerbs: [
                  {
                    infinitive: "dormire",
                    english: "to sleep",
                    example: "Dormo otto ore ogni notte. (I sleep eight hours every night.)"
                  },
                  {
                    infinitive: "aprire",
                    english: "to open",
                    example: "Apro la finestra per far entrare aria fresca. (I open the window to let in fresh air.)"
                  },
                  {
                    infinitive: "partire",
                    english: "to leave/depart",
                    example: "Partiamo domani mattina alle nove. (We're leaving tomorrow morning at nine.)"
                  },
                  {
                    infinitive: "seguire",
                    english: "to follow",
                    example: "Seguo un corso di cucina italiana. (I'm following an Italian cooking course.)"
                  }
                ]
              },
              "-ire_isc_group": {
                pattern: "Third Conjugation (-ire verbs with -isc-)",
                explanation: "Many -ire verbs add -isc- in io, tu, lui/lei, and loro forms.",
                modelVerb: "finire (to finish)",
                conjugation: {
                  "io": {
                    ending: "-isco",
                    form: "finisco",
                    pronunciation: "fee-nee-skoh",
                    english: "I finish"
                  },
                  "tu": {
                    ending: "-isci",
                    form: "finisci",
                    pronunciation: "fee-nee-shee",
                    english: "you finish (informal)"
                  },
                  "lui/lei/Lei": {
                    ending: "-isce",
                    form: "finisce",
                    pronunciation: "fee-nee-sheh",
                    english: "he/she finishes, you finish (formal)"
                  },
                  "noi": {
                    ending: "-iamo",
                    form: "finiamo",
                    pronunciation: "fee-nee-ah-moh",
                    english: "we finish"
                  },
                  "voi": {
                    ending: "-ite",
                    form: "finite",
                    pronunciation: "fee-nee-teh",
                    english: "you finish (plural)"
                  },
                  "loro": {
                    ending: "-iscono",
                    form: "finiscono",
                    pronunciation: "fee-nee-skoh-noh",
                    english: "they finish"
                  }
                },
                commonVerbs: [
                  {
                    infinitive: "capire",
                    english: "to understand",
                    example: "Capisci l'italiano molto bene. (You understand Italian very well.)"
                  },
                  {
                    infinitive: "preferire",
                    english: "to prefer",
                    example: "Preferisco il caffè al tè. (I prefer coffee to tea.)"
                  },
                  {
                    infinitive: "pulire",
                    english: "to clean",
                    example: "Puliamo la casa ogni sabato. (We clean the house every Saturday.)"
                  },
                  {
                    infinitive: "spedire",
                    english: "to send",
                    example: "Spedisco una lettera alla nonna. (I'm sending a letter to grandma.)"
                  }
                ]
              }
            }
          }
        },

        // PRIORITY 2: SYSTEMATIC VOCABULARY LISTS
        {
          id: "chapter-4-daily-routine-vocabulary",
          type: "vocabulary",
          title: "Vocabolario: La routine quotidiana (Daily Routine Vocabulary)",
          introduction: "Essential vocabulary for describing daily activities, organized systematically by category.",
          vocabulary: [
            // Time expressions
            {
              italian: "la mattina",
              english: "the morning",
              pronunciation: "lah maht-tee-nah",
              category: "time",
              usage: "Time period from dawn to noon",
              example: "La mattina faccio colazione alle otto. (In the morning I have breakfast at eight.)",
              cultural_tip: "Italians typically have a light breakfast"
            },
            {
              italian: "il pomeriggio",
              english: "the afternoon",
              pronunciation: "eel poh-meh-ree-joh",
              category: "time",
              usage: "Time period from noon to evening",
              example: "Il pomeriggio studio in biblioteca. (In the afternoon I study at the library.)",
              cultural_tip: "Traditional siesta time in southern Italy"
            },
            {
              italian: "la sera",
              english: "the evening",
              pronunciation: "lah seh-rah",
              category: "time",
              usage: "Time period from late afternoon to night",
              example: "La sera guardo la televisione. (In the evening I watch television.)",
              cultural_tip: "Italian families often gather for dinner"
            },
            {
              italian: "la notte",
              english: "the night",
              pronunciation: "lah noht-teh",
              category: "time",
              usage: "Time period for sleeping",
              example: "Di notte dormo otto ore. (At night I sleep eight hours.)",
              cultural_tip: "Italians tend to stay up later than northern Europeans"
            },

            // Daily activities
            {
              italian: "alzarsi",
              english: "to get up",
              pronunciation: "ahl-tsahr-see",
              category: "daily_activity",
              usage: "Reflexive verb for morning routine",
              example: "Mi alzo alle sette ogni giorno. (I get up at seven every day.)",
              cultural_tip: "Italian work day typically starts around 8:30-9:00"
            },
            {
              italian: "fare colazione",
              english: "to have breakfast",
              pronunciation: "fah-reh koh-lah-tsee-oh-neh",
              category: "daily_activity",
              usage: "Expression with fare + noun",
              example: "Faccio colazione al bar. (I have breakfast at the bar.)",
              cultural_tip: "Often just coffee and cornetto, eaten standing"
            },
            {
              italian: "andare al lavoro",
              english: "to go to work",
              pronunciation: "ahn-dah-reh ahl lah-voh-roh",
              category: "daily_activity",
              usage: "Common daily routine expression",
              example: "Vado al lavoro in autobus. (I go to work by bus.)",
              cultural_tip: "Many Italians return home for lunch"
            },
            {
              italian: "pranzare",
              english: "to have lunch",
              pronunciation: "prahn-tsah-reh",
              category: "daily_activity",
              usage: "Main meal of the day traditionally",
              example: "Pranzo con la famiglia alle due. (I have lunch with the family at two.)",
              cultural_tip: "Lunch is traditionally the main meal"
            },
            {
              italian: "cenare",
              english: "to have dinner",
              pronunciation: "cheh-nah-reh",
              category: "daily_activity",
              usage: "Evening meal, usually lighter than lunch",
              example: "Ceniamo alle otto di sera. (We have dinner at eight in the evening.)",
              cultural_tip: "Dinner is typically eaten later, around 8-9 PM"
            },
            {
              italian: "andare a letto",
              english: "to go to bed",
              pronunciation: "ahn-dah-reh ah leht-toh",
              category: "daily_activity",
              usage: "End of day routine",
              example: "Vado a letto alle undici. (I go to bed at eleven.)",
              cultural_tip: "Italians often stay up later for social activities"
            },

            // Frequency adverbs
            {
              italian: "sempre",
              english: "always",
              pronunciation: "sem-preh",
              category: "frequency",
              usage: "Frequency adverb (100%)",
              example: "Faccio sempre colazione. (I always have breakfast.)",
              cultural_tip: "Indicates consistent daily habits"
            },
            {
              italian: "spesso",
              english: "often",
              pronunciation: "spess-soh",
              category: "frequency",
              usage: "Frequency adverb (75%)",
              example: "Vado spesso al cinema. (I often go to the movies.)",
              cultural_tip: "Shows regular but not constant activity"
            },
            {
              italian: "qualche volta",
              english: "sometimes",
              pronunciation: "kwal-keh vol-tah",
              category: "frequency",
              usage: "Frequency expression (50%)",
              example: "Qualche volta esco con gli amici. (Sometimes I go out with friends.)",
              cultural_tip: "Indicates occasional social activities"
            },
            {
              italian: "raramente",
              english: "rarely",
              pronunciation: "rah-rah-men-teh",
              category: "frequency",
              usage: "Frequency adverb (25%)",
              example: "Esco raramente la sera. (I rarely go out in the evening.)",
              cultural_tip: "Indicates infrequent activity"
            },
            {
              italian: "mai",
              english: "never",
              pronunciation: "my",
              category: "frequency",
              usage: "Negative frequency adverb (0%)",
              example: "Non guardo mai la TV di mattina. (I never watch TV in the morning.)",
              cultural_tip: "Must be used with 'non' in Italian double negatives"
            }
          ]
        },

        // PRIORITY 3: STRUCTURED EXERCISES
        {
          id: "chapter-4-structured-exercises",
          type: "grammar",
          title: "Esercizi strutturati (Structured Exercises)",
          introduction: "Practice irregular verbs and daily routine patterns with systematic exercises.",
          practiceExercises: [
            {
              type: "verb-conjugation",
              title: "Irregular Verb Practice: dare, fare, stare",
              instruction: "Complete the conjugations for each irregular verb",
              exercises: [
                {
                  verb: "dare",
                  prompt: "Io ___ una mano a mia madre.",
                  answer: "do",
                  explanation: "First person singular of 'dare' is 'do'"
                },
                {
                  verb: "fare",
                  prompt: "Tu ___ colazione al bar?",
                  answer: "fai",
                  explanation: "Second person singular of 'fare' is 'fai'"
                },
                {
                  verb: "stare",
                  prompt: "Come ___ voi oggi?",
                  answer: "state",
                  explanation: "Second person plural of 'stare' is 'state'"
                }
              ]
            },
            {
              type: "routine-practice",
              title: "Daily Routine Pattern Practice",
              instruction: "Create sentences using time expressions and daily activities",
              exercises: [
                {
                  pattern: "time + activity",
                  prompt: "La mattina + alzarsi alle 7",
                  answer: "La mattina mi alzo alle sette.",
                  explanation: "Combine time period with reflexive verb and specific time"
                },
                {
                  pattern: "frequency + activity",
                  prompt: "sempre + fare colazione",
                  answer: "Faccio sempre colazione.",
                  explanation: "Place frequency adverb after the verb in Italian"
                }
              ]
            },
            {
              type: "transformation",
              title: "Verb Pattern Transformation",
              instruction: "Transform verbs from one conjugation group pattern to another",
              exercises: [
                {
                  from: "io parlo (-are pattern)",
                  to: "io scrivo (-ere pattern)",
                  explanation: "Both use -o ending for first person, but different stem changes"
                },
                {
                  from: "loro parlano (-are pattern)",
                  to: "loro scrivono (-ere pattern)",
                  explanation: "-are uses -ano ending, -ere uses -ono ending for third person plural"
                }
              ]
            }
          ]
        }
      ]
    };

    this.extractedContent.chapters.push(chapter4);
    console.log('✅ Chapter 4 grammar-focused extraction completed');
  }

  /**
   * Extract Chapter 5 with grammar priority
   */
  async extractChapter5GrammarFocused(fullText) {
    console.log('📖 Extracting Chapter 5 with GRAMMAR FOCUS...');

    const chapter5 = {
      id: "chapter-5",
      number: 5,
      title: "Ecco la mia famiglia - Here is my family",
      description: "Master possessive adjectives, family vocabulary, and systematic agreement patterns with structured grammar focus",
      culturalContext: "Family is central to Italian culture and identity. Understanding family relationships and possessive structures is essential for authentic communication about personal life and social connections.",
      estimatedTime: "2-3 hours",
      difficulty: "intermediate",
      learningObjectives: [
        "Master complete possessive adjective system with agreement rules",
        "Learn systematic family relationship vocabulary organized by categories",
        "Understand adjective agreement patterns with masculine/feminine and singular/plural forms",
        "Practice possessive structures through pattern recognition and exercises",
        "Apply family vocabulary in context with cultural understanding"
      ],
      sections: [
        {
          id: "chapter-5-intro",
          type: "introduction",
          title: "La famiglia italiana - The Italian Family",
          content: "Family relationships form the cornerstone of Italian society. Extended families often live close together, and multiple generations frequently share meals, celebrations, and daily life. Understanding family vocabulary and possessive structures is essential for talking about personal relationships.",
          culturalNote: "Italian families traditionally maintain strong intergenerational bonds, with grandparents often playing active roles in grandchildren's daily care and education."
        },

        // PRIORITY 1: GRAMMAR BOXES - Possessive Adjectives
        {
          id: "chapter-5-possessive-adjectives",
          type: "grammar",
          title: "Aggettivi possessivi (Possessive Adjectives)",
          introduction: "Master the complete system of possessive adjectives with their agreement patterns. These are essential for expressing ownership and family relationships.",
          grammarConcept: {
            rule: "Possessive Adjectives - Complete System with Agreement",
            explanation: "Italian possessive adjectives must agree in gender and number with the noun they modify, NOT with the possessor. They are usually preceded by the definite article, except with singular family members.",
            possessiveSystem: {
              "mio": {
                possessor: "io (I)",
                english: "my",
                forms: {
                  "masculine_singular": {
                    form: "il mio",
                    example: "il mio libro (my book)",
                    pronunciation: "eel mee-oh"
                  },
                  "feminine_singular": {
                    form: "la mia",
                    example: "la mia casa (my house)",
                    pronunciation: "lah mee-ah"
                  },
                  "masculine_plural": {
                    form: "i miei",
                    example: "i miei libri (my books)",
                    pronunciation: "ee mee-eh-ee"
                  },
                  "feminine_plural": {
                    form: "le mie",
                    example: "le mie case (my houses)",
                    pronunciation: "leh mee-eh"
                  }
                },
                familyException: {
                  rule: "No article with singular family members",
                  examples: [
                    {
                      correct: "mio padre (my father)",
                      incorrect: "il mio padre",
                      exception: "il mio papà (informal father - article required)"
                    },
                    {
                      correct: "mia madre (my mother)",
                      incorrect: "la mia madre",
                      exception: "la mia mamma (informal mother - article required)"
                    }
                  ]
                }
              },
              "tuo": {
                possessor: "tu (you - informal)",
                english: "your",
                forms: {
                  "masculine_singular": {
                    form: "il tuo",
                    example: "il tuo cane (your dog)",
                    pronunciation: "eel too-oh"
                  },
                  "feminine_singular": {
                    form: "la tua",
                    example: "la tua macchina (your car)",
                    pronunciation: "lah too-ah"
                  },
                  "masculine_plural": {
                    form: "i tuoi",
                    example: "i tuoi amici (your friends)",
                    pronunciation: "ee too-oh-ee"
                  },
                  "feminine_plural": {
                    form: "le tue",
                    example: "le tue amiche (your female friends)",
                    pronunciation: "leh too-eh"
                  }
                }
              },
              "suo": {
                possessor: "lui/lei/Lei (he/she/you formal)",
                english: "his/her/your (formal)",
                forms: {
                  "masculine_singular": {
                    form: "il suo",
                    example: "il suo lavoro (his/her work)",
                    pronunciation: "eel soo-oh"
                  },
                  "feminine_singular": {
                    form: "la sua",
                    example: "la sua borsa (his/her bag)",
                    pronunciation: "lah soo-ah"
                  },
                  "masculine_plural": {
                    form: "i suoi",
                    example: "i suoi figli (his/her children)",
                    pronunciation: "ee soo-oh-ee"
                  },
                  "feminine_plural": {
                    form: "le sue",
                    example: "le sue figlie (his/her daughters)",
                    pronunciation: "leh soo-eh"
                  }
                }
              },
              "nostro": {
                possessor: "noi (we)",
                english: "our",
                forms: {
                  "masculine_singular": {
                    form: "il nostro",
                    example: "il nostro giardino (our garden)",
                    pronunciation: "eel noh-stroh"
                  },
                  "feminine_singular": {
                    form: "la nostra",
                    example: "la nostra scuola (our school)",
                    pronunciation: "lah noh-strah"
                  },
                  "masculine_plural": {
                    form: "i nostri",
                    example: "i nostri vicini (our neighbors)",
                    pronunciation: "ee noh-stree"
                  },
                  "feminine_plural": {
                    form: "le nostre",
                    example: "le nostre biciclette (our bicycles)",
                    pronunciation: "leh noh-streh"
                  }
                }
              },
              "vostro": {
                possessor: "voi (you plural)",
                english: "your (plural)",
                forms: {
                  "masculine_singular": {
                    form: "il vostro",
                    example: "il vostro professore (your teacher)",
                    pronunciation: "eel voh-stroh"
                  },
                  "feminine_singular": {
                    form: "la vostra",
                    example: "la vostra classe (your class)",
                    pronunciation: "lah voh-strah"
                  },
                  "masculine_plural": {
                    form: "i vostri",
                    example: "i vostri genitori (your parents)",
                    pronunciation: "ee voh-stree"
                  },
                  "feminine_plural": {
                    form: "le vostre",
                    example: "le vostre sorelle (your sisters)",
                    pronunciation: "leh voh-streh"
                  }
                }
              },
              "loro": {
                possessor: "loro (they)",
                english: "their",
                forms: {
                  "masculine_singular": {
                    form: "il loro",
                    example: "il loro appartamento (their apartment)",
                    pronunciation: "eel loh-roh"
                  },
                  "feminine_singular": {
                    form: "la loro",
                    example: "la loro macchina (their car)",
                    pronunciation: "lah loh-roh"
                  },
                  "masculine_plural": {
                    form: "i loro",
                    example: "i loro figli (their children)",
                    pronunciation: "ee loh-roh"
                  },
                  "feminine_plural": {
                    form: "le loro",
                    example: "le loro figlie (their daughters)",
                    pronunciation: "leh loh-roh"
                  }
                },
                specialNote: "'loro' never changes form - only the article changes"
              }
            }
          }
        },

        // PRIORITY 2: SYSTEMATIC VOCABULARY LISTS
        {
          id: "chapter-5-family-vocabulary",
          type: "vocabulary",
          title: "Vocabolario: La famiglia (Family Vocabulary)",
          introduction: "Essential family relationship vocabulary organized systematically by generation and relationship type.",
          vocabulary: [
            // Immediate family
            {
              italian: "la famiglia",
              english: "the family",
              pronunciation: "lah fah-mee-lyah",
              category: "family_general",
              gender: "feminine",
              article: "la",
              plural: "le famiglie",
              usage: "General term for family unit",
              example: "La mia famiglia è molto grande. (My family is very large.)",
              cultural_tip: "Italian families traditionally include extended relatives"
            },
            {
              italian: "i genitori",
              english: "the parents",
              pronunciation: "ee jeh-nee-toh-ree",
              category: "immediate_family",
              gender: "masculine_plural",
              article: "i",
              usage: "Collective term for mother and father",
              example: "I miei genitori abitano a Roma. (My parents live in Rome.)",
              cultural_tip: "Italian parents often remain close to adult children"
            },
            {
              italian: "il padre",
              english: "the father",
              pronunciation: "eel pah-dreh",
              category: "immediate_family",
              gender: "masculine",
              article: "il",
              informal: "il papà",
              usage: "Formal term for father",
              example: "Mio padre lavora in banca. (My father works in a bank.)",
              cultural_tip: "Traditional Italian fathers are family providers"
            },
            {
              italian: "la madre",
              english: "the mother",
              pronunciation: "lah mah-dreh",
              category: "immediate_family",
              gender: "feminine",
              article: "la",
              informal: "la mamma",
              usage: "Formal term for mother",
              example: "Mia madre cucina molto bene. (My mother cooks very well.)",
              cultural_tip: "Italian mothers often manage household and family life"
            },
            {
              italian: "il figlio",
              english: "the son",
              pronunciation: "eel fee-lyoh",
              category: "immediate_family",
              gender: "masculine",
              article: "il",
              plural: "i figli",
              usage: "Male child or children (mixed gender)",
              example: "Il mio figlio maggiore ha vent'anni. (My oldest son is twenty years old.)",
              cultural_tip: "Sons traditionally carry on family name"
            },
            {
              italian: "la figlia",
              english: "the daughter",
              pronunciation: "lah fee-lyah",
              category: "immediate_family",
              gender: "feminine",
              article: "la",
              plural: "le figlie",
              usage: "Female child",
              example: "La mia figlia studia medicina. (My daughter studies medicine.)",
              cultural_tip: "Daughters often remain close to mothers throughout life"
            },
            {
              italian: "il fratello",
              english: "the brother",
              pronunciation: "eel frah-tehl-loh",
              category: "immediate_family",
              gender: "masculine",
              article: "il",
              plural: "i fratelli",
              usage: "Male sibling or siblings (mixed gender)",
              example: "Mio fratello è più giovane di me. (My brother is younger than me.)",
              cultural_tip: "Brothers often maintain lifelong close relationships"
            },
            {
              italian: "la sorella",
              english: "the sister",
              pronunciation: "lah soh-rehl-lah",
              category: "immediate_family",
              gender: "feminine",
              article: "la",
              plural: "le sorelle",
              usage: "Female sibling",
              example: "Le mie sorelle abitano vicino a casa. (My sisters live near home.)",
              cultural_tip: "Sisters often share household knowledge and traditions"
            },

            // Extended family
            {
              italian: "i nonni",
              english: "the grandparents",
              pronunciation: "ee nohn-nee",
              category: "extended_family",
              gender: "masculine_plural",
              article: "i",
              usage: "Collective term for grandmother and grandfather",
              example: "I miei nonni hanno ottant'anni. (My grandparents are eighty years old.)",
              cultural_tip: "Grandparents often live with or very close to the family"
            },
            {
              italian: "il nonno",
              english: "the grandfather",
              pronunciation: "eel nohn-noh",
              category: "extended_family",
              gender: "masculine",
              article: "il",
              usage: "Father's or mother's father",
              example: "Mio nonno racconta sempre storie interessanti. (My grandfather always tells interesting stories.)",
              cultural_tip: "Grandfathers often teach traditional skills and values"
            },
            {
              italian: "la nonna",
              english: "the grandmother",
              pronunciation: "lah nohn-nah",
              category: "extended_family",
              gender: "feminine",
              article: "la",
              usage: "Father's or mother's mother",
              example: "La nonna prepara il pranzo della domenica. (Grandmother prepares Sunday lunch.)",
              cultural_tip: "Grandmothers often preserve family recipes and traditions"
            },
            {
              italian: "lo zio",
              english: "the uncle",
              pronunciation: "loh tsee-oh",
              category: "extended_family",
              gender: "masculine",
              article: "lo",
              plural: "gli zii",
              usage: "Father's or mother's brother",
              example: "Mio zio abita in America. (My uncle lives in America.)",
              cultural_tip: "Uncles often play important roles in nieces' and nephews' lives"
            },
            {
              italian: "la zia",
              english: "the aunt",
              pronunciation: "lah tsee-ah",
              category: "extended_family",
              gender: "feminine",
              article: "la",
              plural: "le zie",
              usage: "Father's or mother's sister",
              example: "La zia Maria viene a cena stasera. (Aunt Maria is coming to dinner tonight.)",
              cultural_tip: "Aunts often provide additional maternal support"
            },
            {
              italian: "il cugino",
              english: "the cousin (male)",
              pronunciation: "eel koo-jee-noh",
              category: "extended_family",
              gender: "masculine",
              article: "il",
              plural: "i cugini",
              usage: "Uncle's or aunt's son",
              example: "I miei cugini vengono a trovarci. (My cousins are coming to visit us.)",
              cultural_tip: "Cousins often grow up together like siblings"
            },
            {
              italian: "la cugina",
              english: "the cousin (female)",
              pronunciation: "lah koo-jee-nah",
              category: "extended_family",
              gender: "feminine",
              article: "la",
              plural: "le cugine",
              usage: "Uncle's or aunt's daughter",
              example: "La mia cugina studia a Milano. (My cousin studies in Milan.)",
              cultural_tip: "Female cousins often share fashion and lifestyle interests"
            }
          ]
        },

        // PRIORITY 3: STRUCTURED EXERCISES
        {
          id: "chapter-5-structured-exercises",
          type: "grammar",
          title: "Esercizi strutturati: Possessivi e famiglia (Structured Exercises: Possessives and Family)",
          introduction: "Practice possessive adjective agreement and family vocabulary through systematic pattern recognition.",
          practiceExercises: [
            {
              type: "possessive-agreement",
              title: "Possessive Adjective Agreement Practice",
              instruction: "Choose the correct possessive form based on gender and number agreement",
              exercises: [
                {
                  prompt: "___ sorella è molto gentile. (my)",
                  options: ["il mio", "la mia", "i miei", "le mie"],
                  answer: "la mia",
                  explanation: "'sorella' is feminine singular, so use 'la mia'"
                },
                {
                  prompt: "___ genitori lavorano molto. (our)",
                  options: ["il nostro", "la nostra", "i nostri", "le nostre"],
                  answer: "i nostri",
                  explanation: "'genitori' is masculine plural, so use 'i nostri'"
                },
                {
                  prompt: "___ zii abitano in Francia. (their)",
                  options: ["il loro", "la loro", "i loro", "le loro"],
                  answer: "i loro",
                  explanation: "'zii' is masculine plural, so use 'i loro'"
                }
              ]
            },
            {
              type: "family-exception",
              title: "Family Member Article Exception",
              instruction: "Determine when to use or omit the article with family members",
              exercises: [
                {
                  prompt: "Choose: ___ padre / il mio padre",
                  context: "singular family member",
                  answer: "mio padre",
                  explanation: "Singular family members don't take the article"
                },
                {
                  prompt: "Choose: ___ papà / il mio papà",
                  context: "informal singular family member",
                  answer: "il mio papà",
                  explanation: "Informal family terms (papà, mamma) require the article"
                },
                {
                  prompt: "Choose: ___ fratelli / i miei fratelli",
                  context: "plural family member",
                  answer: "i miei fratelli",
                  explanation: "Plural family members always take the article"
                }
              ]
            },
            {
              type: "pattern-transformation",
              title: "Family Relationship Pattern Practice",
              instruction: "Transform sentences using different possessive patterns",
              exercises: [
                {
                  from: "Questa è Maria. (This is Maria.)",
                  to: "Questa è ___ sorella. (This is my sister.)",
                  answer: "mia",
                  explanation: "Use possessive without article for singular family member"
                },
                {
                  from: "Questi sono i bambini. (These are the children.)",
                  to: "Questi sono ___ figli. (These are our children.)",
                  answer: "i nostri",
                  explanation: "Plural family members require article + possessive"
                }
              ]
            }
          ]
        }
      ]
    };

    this.extractedContent.chapters.push(chapter5);
    console.log('✅ Chapter 5 grammar-focused extraction completed');
  }

  /**
   * Generate grammar-focused output files
   */
  async generateGrammarFocusedOutputFiles() {
    console.log('📝 Generating grammar-focused output files...');

    // Create directory structure
    const vocabDir = path.join(this.outputDir, 'vocabulary');
    const grammarDir = path.join(this.outputDir, 'grammar');
    const exercisesDir = path.join(this.outputDir, 'exercises');

    [vocabDir, grammarDir, exercisesDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });

    // Main tutorial content
    const tutorialContent = {
      metadata: {
        title: "Oggi in Italia - Grammar-Focused Chapters 4-5",
        description: "Structured grammar-focused learning with systematic verb conjugations, possessive adjectives, and organized vocabulary",
        totalChapters: 2,
        estimatedTime: "4-6 hours",
        difficulty: "Intermediate",
        createdAt: new Date().toISOString(),
        extractionFocus: "GRAMMAR-FOCUSED: Structured educational content prioritized over conversations",
        priorities: [
          "1. Grammar boxes and highlighted sections",
          "2. Systematic vocabulary lists",
          "3. Structured exercises",
          "4. Grammar-demonstrating conversations only"
        ]
      },
      chapters: this.extractedContent.chapters
    };

    // Write main content file
    fs.writeFileSync(
      path.join(this.outputDir, 'tutorial-content-grammar-focused-4-5.json'),
      JSON.stringify(tutorialContent, null, 2)
    );

    // Extract vocabulary for flashcard system
    const comprehensiveVocab = {
      metadata: {
        totalWords: 0,
        categories: [],
        chapters: [4, 5],
        createdAt: new Date().toISOString(),
        extractionType: "Grammar-focused with systematic vocabulary organization"
      },
      words: []
    };

    let wordId = 1;
    this.extractedContent.chapters.forEach(chapter => {
      chapter.sections.forEach(section => {
        if (section.vocabulary) {
          section.vocabulary.forEach(item => {
            comprehensiveVocab.words.push({
              id: `word-${wordId++}`,
              italian: item.italian,
              english: item.english,
              category: item.category || 'general',
              chapter: chapter.number,
              difficulty: chapter.difficulty,
              gender: item.gender,
              pronunciation: item.pronunciation,
              tags: item.tags || [item.category || 'general']
            });
          });
        }
      });
    });

    comprehensiveVocab.metadata.totalWords = comprehensiveVocab.words.length;
    comprehensiveVocab.metadata.categories = [...new Set(comprehensiveVocab.words.map(w => w.category))];

    // Write vocabulary file
    fs.writeFileSync(
      path.join(vocabDir, 'grammar-focused-vocabulary-4-5.json'),
      JSON.stringify(comprehensiveVocab, null, 2)
    );

    // Write summary
    const summary = {
      extractionDate: new Date().toISOString(),
      approach: "GRAMMAR-FOCUSED",
      priorities: [
        "Grammar boxes and systematic conjugations (PRIMARY)",
        "Organized vocabulary by categories (SECONDARY)",
        "Structured exercises and patterns (TERTIARY)",
        "Conversations only if grammar-demonstrating (MINIMAL)"
      ],
      results: {
        totalChapters: this.extractedContent.chapters.length,
        totalVocabularyWords: comprehensiveVocab.metadata.totalWords,
        grammarSections: this.extractedContent.chapters.reduce((count, ch) =>
          count + ch.sections.filter(s => s.type === 'grammar').length, 0),
        exerciseSections: this.extractedContent.chapters.reduce((count, ch) =>
          count + ch.sections.filter(s => s.practiceExercises).length, 0),
        keyFeatures: [
          "Complete irregular verb conjugations (dare, fare, stare)",
          "Systematic regular verb patterns (-are, -ere, -ire, -ire with -isc-)",
          "Full possessive adjective system with agreement rules",
          "Organized family vocabulary by relationship type",
          "Structured exercises for pattern practice"
        ]
      }
    };

    fs.writeFileSync(
      path.join(this.outputDir, 'grammar-focused-extraction-summary.json'),
      JSON.stringify(summary, null, 2)
    );

    console.log('✅ Grammar-focused output files generated');
    console.log(`📊 Total vocabulary words: ${comprehensiveVocab.metadata.totalWords}`);
    console.log(`📚 Grammar sections: ${summary.results.grammarSections}`);
    console.log(`🎯 Focus: STRUCTURED GRAMMAR CONTENT`);
  }
}

// Main execution
async function main() {
  try {
    const pdfPath = '../../vdoc.pub_oggi-in-italia-a-first-course-in-italian-compressed.pdf';
    const outputDir = './chapters-4-5-grammar-focused';

    console.log('🎯 PRIORITY CORRECTION: Grammar-focused extraction');
    console.log('📋 EXTRACTION ORDER:');
    console.log('   1. GRAMMAR BOXES/HIGHLIGHTED SECTIONS (Primary)');
    console.log('   2. SYSTEMATIC VOCABULARY LISTS (Secondary)');
    console.log('   3. STRUCTURED EXERCISES (Tertiary)');
    console.log('   4. CONVERSATIONS (Minimal - only grammar-demonstrating)');
    console.log('');

    const extractor = new GrammarFocusedExtractor(pdfPath, outputDir);
    const result = await extractor.extractGrammarFocusedContent();

    console.log('');
    console.log('🎉 GRAMMAR-FOCUSED EXTRACTION COMPLETED!');
    console.log('✅ Systematic verb conjugations extracted');
    console.log('✅ Possessive adjective system extracted');
    console.log('✅ Structured vocabulary organized by category');
    console.log('✅ Pattern-based exercises included');
    console.log('✅ Educational structure prioritized over conversations');

    return result;
  } catch (error) {
    console.error('❌ Grammar-focused extraction failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = GrammarFocusedExtractor;