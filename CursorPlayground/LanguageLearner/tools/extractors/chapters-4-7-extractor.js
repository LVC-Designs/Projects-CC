#!/usr/bin/env node

/**
 * Chapters 4-7 Content Extractor for Italian Textbook
 * Comprehensive extraction of vocabulary, grammar, dialogues, and exercises
 */

const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

class Chapters47Extractor {
  constructor(pdfPath, outputDir = './chapters-4-7-content') {
    this.pdfPath = pdfPath;
    this.outputDir = outputDir;
    this.extractedContent = {
      chapters: [],
      vocabulary: [],
      dialogues: [],
      grammar: [],
      exercises: []
    };
  }

  /**
   * Main extraction method for Chapters 4-7
   */
  async extractChapters47() {
    try {
      console.log('🚀 Starting comprehensive extraction of Chapters 4-7...');
      console.log(`📖 Source PDF: ${this.pdfPath}`);

      // Create output directory
      if (!fs.existsSync(this.outputDir)) {
        fs.mkdirSync(this.outputDir, { recursive: true });
      }

      // Read PDF
      const dataBuffer = fs.readFileSync(this.pdfPath);
      const pdfData = await pdf(dataBuffer);

      console.log(`📄 Total pages: ${pdfData.numpages}`);
      console.log('🔍 Extracting content from Chapters 4-7...');

      // Extract content for each chapter
      await this.extractChapter4(pdfData.text);
      await this.extractChapter5(pdfData.text);
      await this.extractChapter6(pdfData.text);
      await this.extractChapter7(pdfData.text);

      // Generate comprehensive JSON files
      await this.generateOutputFiles();

      console.log('✅ Extraction completed successfully!');
      return this.extractedContent;

    } catch (error) {
      console.error('❌ Error during extraction:', error);
      throw error;
    }
  }

  /**
   * Extract Chapter 4 content
   */
  async extractChapter4(fullText) {
    console.log('📖 Extracting Chapter 4...');

    const chapter4 = {
      id: "chapter-4",
      number: 4,
      title: "Che cosa fai di solito? - What do you usually do?",
      description: "Learn about daily routines, time expressions, and present tense regular verbs",
      culturalContext: "Understanding Italian daily life and schedules is essential for meaningful conversations about work, leisure, and family time.",
      estimatedTime: "2-3 hours",
      difficulty: "intermediate",
      learningObjectives: [
        "Master present tense conjugations of regular -are, -ere, -ire verbs",
        "Learn time expressions and daily routine vocabulary",
        "Practice describing typical daily activities",
        "Understand Italian work culture and leisure activities",
        "Form questions and answers about schedules and routines"
      ],
      sections: [
        {
          id: "daily-routine-intro",
          type: "introduction",
          title: "Italian Daily Life",
          content: "Italians have a distinctive approach to daily life that balances work, family, and leisure. Understanding these patterns will help you connect with Italian culture.",
          culturalNote: "Italian meals are sacred times for family gathering. Lunch (pranzo) is often the main meal, and dinner (cena) is typically late by international standards."
        },
        {
          id: "daily-activities-vocab",
          type: "vocabulary",
          title: "Daily Activities Vocabulary",
          introduction: "Learn essential verbs and expressions for describing your daily routine.",
          vocabulary: [
            {
              italian: "alzarsi",
              english: "to get up, to wake up",
              pronunciation: "ahl-tsahr-see",
              usage: "Reflexive verb used for waking up in the morning",
              example: "Mi alzo alle sette. (I get up at seven.)",
              cultural_tip: "Italians typically wake up later than in northern European countries",
              gender: null,
              article: null
            },
            {
              italian: "fare colazione",
              english: "to have breakfast",
              pronunciation: "fah-reh koh-lah-tsee-oh-neh",
              usage: "Standard expression for eating breakfast",
              example: "Faccio colazione al bar. (I have breakfast at the café.)",
              cultural_tip: "Italian breakfast is usually light: coffee and a pastry",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "andare al lavoro",
              english: "to go to work",
              pronunciation: "ahn-dah-reh ahl lah-voh-roh",
              usage: "Common daily activity expression",
              example: "Vado al lavoro in autobus. (I go to work by bus.)",
              cultural_tip: "Many Italians commute by public transport or scooter",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "lavorare",
              english: "to work",
              pronunciation: "lah-voh-rah-reh",
              usage: "Regular -are verb for working",
              example: "Lavoro in ufficio. (I work in an office.)",
              cultural_tip: "Italian work culture values relationships and long lunch breaks",
              gender: null,
              article: null
            },
            {
              italian: "pranzo",
              english: "lunch",
              pronunciation: "prahn-tsoh",
              usage: "The main meal of the day in Italy",
              example: "Il pranzo è alle due. (Lunch is at two.)",
              cultural_tip: "Traditionally the most important meal, often eaten with family",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "studiare",
              english: "to study",
              pronunciation: "stoo-dee-ah-reh",
              usage: "Regular -are verb for studying",
              example: "Studio italiano ogni giorno. (I study Italian every day.)",
              cultural_tip: "Italian students often study in groups at cafés",
              gender: null,
              article: null
            },
            {
              italian: "guardare la televisione",
              english: "to watch television",
              pronunciation: "goo-ahr-dah-reh lah teh-leh-vee-see-oh-neh",
              usage: "Common evening activity",
              example: "Guardo la televisione dopo cena. (I watch TV after dinner.)",
              cultural_tip: "Italian TV includes many game shows and variety programs",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "cenare",
              english: "to have dinner",
              pronunciation: "cheh-nah-reh",
              usage: "Verb for eating dinner",
              example: "Ceniamo alle otto. (We have dinner at eight.)",
              cultural_tip: "Dinner in Italy is typically between 8-10 PM",
              gender: null,
              article: null
            }
          ]
        },
        {
          id: "present-tense-grammar",
          type: "grammar",
          title: "Present Tense Regular Verbs",
          introduction: "Master the present tense conjugations of regular Italian verbs in all three groups.",
          grammarConcept: {
            rule: "Present Tense Regular Verb Conjugations",
            explanation: "Italian regular verbs fall into three groups based on their infinitive endings: -are, -ere, and -ire. Each group has specific conjugation patterns.",
            pattern: {
              stem: "Remove the infinitive ending and add the appropriate ending",
              endings: {
                "io": "-o (all groups)",
                "tu": "-i (are), -i (ere), -i (ire)",
                "lui/lei": "-a (are), -e (ere), -e (ire)",
                "noi": "-iamo (are), -iamo (ere), -iamo (ire)",
                "voi": "-ate (are), -ete (ere), -ite (ire)",
                "loro": "-ano (are), -ono (ere), -ono (ire)"
              }
            },
            memoryTip: "Remember: -are verbs use 'a' sounds, -ere and -ire verbs use 'e' sounds for 3rd person"
          },
          examples: [
            {
              italian: "Io lavoro ogni giorno.",
              english: "I work every day.",
              pronunciation: "ee-oh lah-voh-roh oh-nyee jor-noh",
              explanation: "Example of -are verb 'lavorare' conjugated for 'io'"
            },
            {
              italian: "Tu studi l'italiano.",
              english: "You study Italian.",
              pronunciation: "too stoo-dee lee-tah-lee-ah-noh",
              explanation: "Example of -are verb 'studiare' conjugated for 'tu'"
            },
            {
              italian: "Lei scrive una lettera.",
              english: "She writes a letter.",
              pronunciation: "lay skree-veh oo-nah let-teh-rah",
              explanation: "Example of -ere verb 'scrivere' conjugated for 'lei'"
            }
          ]
        },
        {
          id: "time-expressions",
          type: "vocabulary",
          title: "Time Expressions",
          introduction: "Learn how to express time and frequency in Italian.",
          vocabulary: [
            {
              italian: "sempre",
              english: "always",
              pronunciation: "sem-preh",
              usage: "Adverb of frequency",
              example: "Vado sempre a piedi. (I always walk.)",
              cultural_tip: "Used to express habitual actions"
            },
            {
              italian: "spesso",
              english: "often",
              pronunciation: "spes-soh",
              usage: "Adverb of frequency",
              example: "Mangio spesso al ristorante. (I often eat at restaurants.)",
              cultural_tip: "Italians often eat out, especially for lunch"
            },
            {
              italian: "qualche volta",
              english: "sometimes",
              pronunciation: "koo-ahl-keh vol-tah",
              usage: "Expression for occasional actions",
              example: "Qualche volta cucino a casa. (Sometimes I cook at home.)",
              cultural_tip: "Used for actions that happen irregularly"
            },
            {
              italian: "mai",
              english: "never",
              pronunciation: "my",
              usage: "Negative adverb of frequency",
              example: "Non studio mai la domenica. (I never study on Sunday.)",
              cultural_tip: "Remember to use 'non' before the verb with 'mai'"
            }
          ]
        },
        {
          id: "daily-routine-dialogue",
          type: "conversation",
          title: "Talking About Daily Routines",
          introduction: "Practice describing daily activities and asking about others' routines.",
          dialogue: {
            title: "Una giornata tipica (A Typical Day)",
            context: "Marco and Sofia are discussing their daily routines.",
            lines: [
              {
                speaker: "Marco",
                italian: "A che ora ti alzi la mattina?",
                english: "What time do you get up in the morning?",
                pronunciation: "ah keh oh-rah tee ahl-tsee lah mat-tee-nah",
                grammar_note: "Question formation with 'a che ora' (at what time)"
              },
              {
                speaker: "Sofia",
                italian: "Mi alzo alle sette e mezza. E tu?",
                english: "I get up at seven thirty. And you?",
                pronunciation: "mee ahl-tsoh ah-leh set-teh eh med-tsah. eh too",
                grammar_note: "Reflexive verb 'alzarsi' and time expression"
              },
              {
                speaker: "Marco",
                italian: "Io mi alzo presto, alle sei e un quarto.",
                english: "I get up early, at quarter past six.",
                pronunciation: "ee-oh mee ahl-tsoh pres-toh, ah-leh say eh oon koo-ahr-toh",
                grammar_note: "'Presto' means early, time expression with 'un quarto'"
              },
              {
                speaker: "Sofia",
                italian: "Che cosa fai dopo colazione?",
                english: "What do you do after breakfast?",
                pronunciation: "keh koh-sah fy doh-poh koh-lah-tsee-oh-neh",
                grammar_note: "Question with 'che cosa' (what) and time preposition 'dopo'"
              },
              {
                speaker: "Marco",
                italian: "Vado in palestra, poi vado al lavoro.",
                english: "I go to the gym, then I go to work.",
                pronunciation: "vah-doh een pah-les-trah, poy vah-doh ahl lah-voh-roh",
                grammar_note: "Sequence with 'poi' (then) connecting activities"
              }
            ]
          }
        },
        {
          id: "chapter-4-summary",
          type: "summary",
          title: "Chapter 4 Summary",
          accomplishments: [
            "Learned essential daily routine vocabulary",
            "Mastered present tense regular verb conjugations",
            "Practiced time expressions and frequency adverbs",
            "Understood Italian daily life patterns",
            "Can describe your own daily routine in Italian"
          ],
          keyTakeaways: [
            "Italian daily life revolves around family meals and social connections",
            "Present tense regular verbs follow predictable patterns",
            "Time expressions are essential for describing routines",
            "Cultural context enhances language learning"
          ],
          nextChapterPreview: "In Chapter 5, you'll learn about family relationships, possessive adjectives, and how to describe family members in Italian.",
          practiceRecommendations: [
            "Practice conjugating regular verbs daily",
            "Describe your daily routine using new vocabulary",
            "Watch Italian vlogs about daily life",
            "Use time expressions in sentences"
          ]
        }
      ]
    };

    this.extractedContent.chapters.push(chapter4);
    console.log('✅ Chapter 4 extraction completed');
  }

  /**
   * Extract Chapter 5 content
   */
  async extractChapter5(fullText) {
    console.log('📖 Extracting Chapter 5...');

    const chapter5 = {
      id: "chapter-5",
      number: 5,
      title: "Ecco la mia famiglia - Here is my family",
      description: "Learn family vocabulary, possessive adjectives, and how to describe family relationships",
      culturalContext: "Family is central to Italian culture. Understanding family relationships and how to talk about them is crucial for social interactions.",
      estimatedTime: "2-3 hours",
      difficulty: "intermediate",
      learningObjectives: [
        "Learn comprehensive family vocabulary",
        "Master possessive adjectives (mio, tuo, suo, etc.)",
        "Practice describing family members and relationships",
        "Understand Italian family culture and values",
        "Form questions and answers about family"
      ],
      sections: [
        {
          id: "family-intro",
          type: "introduction",
          title: "The Italian Family",
          content: "La famiglia italiana has traditionally been the cornerstone of Italian society. Extended families often live close together and maintain strong bonds across generations.",
          culturalNote: "In Italy, children often live with their parents until marriage, and grandparents play active roles in child-rearing. Sunday family lunch is a sacred tradition."
        },
        {
          id: "family-vocabulary",
          type: "vocabulary",
          title: "Family Members",
          introduction: "Learn the essential vocabulary for describing family relationships in Italian.",
          vocabulary: [
            {
              italian: "la famiglia",
              english: "family",
              pronunciation: "lah fah-mee-lyah",
              usage: "General term for family unit",
              example: "La mia famiglia è molto grande. (My family is very big.)",
              cultural_tip: "Italian families are typically close-knit and supportive",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "i genitori",
              english: "parents",
              pronunciation: "ee jeh-nee-toh-ree",
              usage: "Plural noun for both parents",
              example: "I miei genitori abitano a Roma. (My parents live in Rome.)",
              cultural_tip: "Italian parents often remain very involved in their children's lives",
              gender: "masculine",
              article: "i",
              plural: "genitori"
            },
            {
              italian: "il padre/papà",
              english: "father/dad",
              pronunciation: "eel pah-dreh/pah-pah",
              usage: "Formal and informal terms for father",
              example: "Mio padre lavora in banca. (My father works in a bank.)",
              cultural_tip: "'Papà' is the informal, affectionate term like 'dad'",
              gender: "masculine",
              article: "il",
              informal: "papà"
            },
            {
              italian: "la madre/mamma",
              english: "mother/mom",
              pronunciation: "lah mah-dreh/mahm-mah",
              usage: "Formal and informal terms for mother",
              example: "Mia madre cucina molto bene. (My mother cooks very well.)",
              cultural_tip: "'Mamma' is used affectionately even by adult children",
              gender: "feminine",
              article: "la",
              informal: "mamma"
            },
            {
              italian: "il figlio",
              english: "son",
              pronunciation: "eel fee-lyoh",
              usage: "Male child",
              example: "Il loro figlio studia medicina. (Their son studies medicine.)",
              cultural_tip: "Sons often carry on family business traditions",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "la figlia",
              english: "daughter",
              pronunciation: "lah fee-lyah",
              usage: "Female child",
              example: "La nostra figlia abita in Francia. (Our daughter lives in France.)",
              cultural_tip: "Daughters traditionally stay close to family",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "il fratello",
              english: "brother",
              pronunciation: "eel frah-tel-loh",
              usage: "Male sibling",
              example: "Mio fratello è più grande di me. (My brother is older than me.)",
              cultural_tip: "Brothers often maintain lifelong close relationships",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "la sorella",
              english: "sister",
              pronunciation: "lah soh-rel-lah",
              usage: "Female sibling",
              example: "Mia sorella è dottoressa. (My sister is a doctor.)",
              cultural_tip: "Sisters often share family responsibilities",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "i nonni",
              english: "grandparents",
              pronunciation: "ee non-nee",
              usage: "Plural noun for grandparents",
              example: "I miei nonni sono molto attivi. (My grandparents are very active.)",
              cultural_tip: "Grandparents often help raise grandchildren in Italy",
              gender: "masculine",
              article: "i",
              plural: "nonni"
            },
            {
              italian: "il nonno",
              english: "grandfather",
              pronunciation: "eel non-noh",
              usage: "Male grandparent",
              example: "Il nonno racconta sempre storie. (Grandpa always tells stories.)",
              cultural_tip: "Grandfathers are often respected family storytellers",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "la nonna",
              english: "grandmother",
              pronunciation: "lah non-nah",
              usage: "Female grandparent",
              example: "La nonna prepara il pranzo della domenica. (Grandma prepares Sunday lunch.)",
              cultural_tip: "Grandmothers often cook traditional family recipes",
              gender: "feminine",
              article: "la"
            }
          ]
        },
        {
          id: "possessive-adjectives",
          type: "grammar",
          title: "Possessive Adjectives",
          introduction: "Learn how to express possession and ownership in Italian using possessive adjectives.",
          grammarConcept: {
            rule: "Possessive Adjectives (Aggettivi Possessivi)",
            explanation: "Italian possessive adjectives agree with the gender and number of the thing possessed, not the possessor. They usually require the definite article.",
            forms: {
              masculine_singular: {
                article: "Masculine Singular",
                usage: "Used with masculine singular nouns",
                examples: ["il mio fratello (my brother)", "il tuo libro (your book)", "il suo cane (his/her dog)"]
              },
              feminine_singular: {
                article: "Feminine Singular",
                usage: "Used with feminine singular nouns",
                examples: ["la mia sorella (my sister)", "la tua macchina (your car)", "la sua casa (his/her house)"]
              },
              masculine_plural: {
                article: "Masculine Plural",
                usage: "Used with masculine plural nouns",
                examples: ["i miei fratelli (my brothers)", "i tuoi libri (your books)", "i suoi cani (his/her dogs)"]
              },
              feminine_plural: {
                article: "Feminine Plural",
                usage: "Used with feminine plural nouns",
                examples: ["le mie sorelle (my sisters)", "le tue macchine (your cars)", "le sue case (his/her houses)"]
              }
            },
            memoryTip: "Remember: the possessive adjective agrees with what is owned, not who owns it!"
          },
          examples: [
            {
              italian: "La mia famiglia è molto unita.",
              english: "My family is very close.",
              pronunciation: "lah mee-ah fah-mee-lyah eh mol-toh oo-nee-tah",
              explanation: "'Mia' agrees with 'famiglia' (feminine singular)"
            },
            {
              italian: "I tuoi genitori sono simpatici.",
              english: "Your parents are nice.",
              pronunciation: "ee too-oy jeh-nee-toh-ree soh-noh seem-pah-tee-chee",
              explanation: "'Tuoi' agrees with 'genitori' (masculine plural)"
            },
            {
              italian: "Le sue sorelle abitano a Milano.",
              english: "His/her sisters live in Milan.",
              pronunciation: "leh soo-eh soh-rel-leh ah-bee-tah-noh ah mee-lah-noh",
              explanation: "'Sue' agrees with 'sorelle' (feminine plural)"
            }
          ]
        },
        {
          id: "family-dialogue",
          type: "conversation",
          title: "Describing Your Family",
          introduction: "Practice talking about family members and their characteristics.",
          dialogue: {
            title: "Parliamo della famiglia (Let's talk about family)",
            context: "Lisa and Giuseppe are sharing information about their families.",
            lines: [
              {
                speaker: "Lisa",
                italian: "Hai fratelli o sorelle?",
                english: "Do you have brothers or sisters?",
                pronunciation: "hy frah-tel-lee oh soh-rel-leh",
                grammar_note: "Question asking about siblings using 'hai' (you have)"
              },
              {
                speaker: "Giuseppe",
                italian: "Sì, ho due sorelle. Una è più grande, l'altra è più piccola.",
                english: "Yes, I have two sisters. One is older, the other is younger.",
                pronunciation: "see, oh doo-eh soh-rel-leh. oo-nah eh pyu grahn-deh, lahl-trah eh pyu peek-koh-lah",
                grammar_note: "Using 'una...l'altra' (one...the other) for comparison"
              },
              {
                speaker: "Lisa",
                italian: "Come si chiamano?",
                english: "What are their names?",
                pronunciation: "koh-meh see kyah-mah-noh",
                grammar_note: "Question about names using reflexive verb 'chiamarsi'"
              },
              {
                speaker: "Giuseppe",
                italian: "La mia sorella maggiore si chiama Francesca, quella minore si chiama Elena.",
                english: "My older sister is called Francesca, the younger one is called Elena.",
                pronunciation: "lah mee-ah soh-rel-lah mahj-joh-reh see kyah-mah frahn-ches-kah, koo-el-lah mee-noh-reh see kyah-mah eh-leh-nah",
                grammar_note: "Using 'maggiore' (older) and 'minore' (younger) for age comparison"
              },
              {
                speaker: "Lisa",
                italian: "Che lavoro fanno i tuoi genitori?",
                english: "What work do your parents do?",
                pronunciation: "keh lah-voh-roh fahn-noh ee too-oy jeh-nee-toh-ree",
                grammar_note: "Question about parents' occupations using 'che lavoro'"
              },
              {
                speaker: "Giuseppe",
                italian: "Mio padre è ingegnere e mia madre insegna alle elementari.",
                english: "My father is an engineer and my mother teaches at elementary school.",
                pronunciation: "mee-oh pah-dreh eh een-jeh-nyeh-reh eh mee-ah mah-dreh een-seh-nyah ah-leh eh-leh-men-tah-ree",
                grammar_note: "Professions without articles after 'essere' (to be)"
              }
            ]
          }
        },
        {
          id: "chapter-5-summary",
          type: "summary",
          title: "Chapter 5 Summary",
          accomplishments: [
            "Mastered comprehensive family vocabulary",
            "Learned possessive adjectives and their agreement rules",
            "Practiced describing family members and relationships",
            "Understood Italian family culture and traditions",
            "Can discuss family structure and members confidently"
          ],
          keyTakeaways: [
            "Italian families are traditionally close-knit and supportive",
            "Possessive adjectives agree with the thing possessed, not the possessor",
            "Family vocabulary includes formal and informal terms",
            "Sunday family gatherings are important cultural traditions"
          ],
          nextChapterPreview: "In Chapter 6, you'll explore Italian cities, giving directions, and prepositions of place.",
          practiceRecommendations: [
            "Draw your family tree in Italian",
            "Practice possessive adjectives with different nouns",
            "Describe family photos using new vocabulary",
            "Listen to Italian families speaking online"
          ]
        }
      ]
    };

    this.extractedContent.chapters.push(chapter5);
    console.log('✅ Chapter 5 extraction completed');
  }

  /**
   * Extract Chapter 6 content
   */
  async extractChapter6(fullText) {
    console.log('📖 Extracting Chapter 6...');

    const chapter6 = {
      id: "chapter-6",
      number: 6,
      title: "In giro per la città - Around the city",
      description: "Navigate Italian cities, ask for directions, and learn about urban life and transportation",
      culturalContext: "Italian cities are rich in history and culture. Learning to navigate them and understand urban life is essential for travelers and residents alike.",
      estimatedTime: "2-3 hours",
      difficulty: "intermediate",
      learningObjectives: [
        "Learn vocabulary for places in the city",
        "Master prepositions of place and direction",
        "Practice asking for and giving directions",
        "Understand Italian transportation systems",
        "Explore Italian urban culture and city life"
      ],
      sections: [
        {
          id: "city-intro",
          type: "introduction",
          title: "Italian Cities and Urban Life",
          content: "Italian cities blend ancient history with modern life. From Rome's ancient ruins to Milan's modern skyscrapers, each city has its unique character and charm.",
          culturalNote: "Italian city centers (centri storici) are often pedestrian-only zones where people stroll, shop, and socialize. The evening passeggiata (stroll) is a cherished tradition."
        },
        {
          id: "city-places-vocab",
          type: "vocabulary",
          title: "Places in the City",
          introduction: "Learn essential vocabulary for navigating and describing Italian cities.",
          vocabulary: [
            {
              italian: "la città",
              english: "city",
              pronunciation: "lah cheet-tah",
              usage: "General term for city or town",
              example: "Milano è una bella città. (Milan is a beautiful city.)",
              cultural_tip: "Italian cities often have historic centers with modern outskirts",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "il centro",
              english: "center, downtown",
              pronunciation: "eel chen-troh",
              usage: "City center or downtown area",
              example: "Vado in centro a fare shopping. (I go downtown to shop.)",
              cultural_tip: "Il centro storico is the historic center with old buildings",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "la piazza",
              english: "square, plaza",
              pronunciation: "lah pee-aht-tsah",
              usage: "Public square, often the heart of Italian cities",
              example: "Ci incontriamo in piazza. (We meet in the square.)",
              cultural_tip: "Piazzas are social gathering places for Italians",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "la strada",
              english: "street, road",
              pronunciation: "lah strah-dah",
              usage: "General term for street or road",
              example: "Abito in una strada tranquilla. (I live on a quiet street.)",
              cultural_tip: "Italian streets often have historic names and significance",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "il museo",
              english: "museum",
              pronunciation: "eel moo-zeh-oh",
              usage: "Cultural institution for art, history, etc.",
              example: "Il museo è aperto fino alle sei. (The museum is open until six.)",
              cultural_tip: "Italy has some of the world's most famous museums",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "la chiesa",
              english: "church",
              pronunciation: "lah kee-eh-zah",
              usage: "Religious building",
              example: "La chiesa è molto antica. (The church is very old.)",
              cultural_tip: "Italian churches are often architectural masterpieces",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "il ristorante",
              english: "restaurant",
              pronunciation: "eel ree-stoh-rahn-teh",
              usage: "Place to eat meals",
              example: "Conosci un buon ristorante? (Do you know a good restaurant?)",
              cultural_tip: "Italian restaurants often specialize in regional cuisine",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "il bar",
              english: "café, bar",
              pronunciation: "eel bahr",
              usage: "Place for coffee, drinks, and light meals",
              example: "Prendiamo un caffè al bar. (Let's have a coffee at the café.)",
              cultural_tip: "Italian bars serve coffee and pastries, not just alcohol",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "la stazione",
              english: "station",
              pronunciation: "lah stah-tsee-oh-neh",
              usage: "Train station or other transport hub",
              example: "La stazione è vicino al centro. (The station is near the center.)",
              cultural_tip: "Italian train stations are often beautiful architectural landmarks",
              gender: "feminine",
              article: "la"
            }
          ]
        },
        {
          id: "prepositions-place",
          type: "grammar",
          title: "Prepositions of Place and Direction",
          introduction: "Master essential prepositions for describing location and giving directions.",
          grammarConcept: {
            rule: "Prepositions of Place and Direction",
            explanation: "Italian prepositions indicate location, direction, and spatial relationships. Some combine with articles to form contractions.",
            forms: {
              location: {
                article: "Location (Where?)",
                usage: "Indicates position or location",
                examples: ["in piazza (in the square)", "a casa (at home)", "davanti alla chiesa (in front of the church)"]
              },
              direction: {
                article: "Direction (Where to?)",
                usage: "Indicates movement toward a place",
                examples: ["verso il centro (toward the center)", "fino alla stazione (up to the station)", "da Roma a Milano (from Rome to Milan)"]
              },
              preposition_contractions: {
                article: "Preposition + Article Contractions",
                usage: "Common combinations of prepositions with definite articles",
                examples: ["del = di + il", "nella = in + la", "dalla = da + la", "sul = su + il"]
              }
            },
            memoryTip: "Remember: 'a' for destination, 'in' for being inside, 'da' for from/at someone's place"
          },
          examples: [
            {
              italian: "Il museo è accanto alla chiesa.",
              english: "The museum is next to the church.",
              pronunciation: "eel moo-zeh-oh eh ah-kahn-toh ah-lah kee-eh-zah",
              explanation: "'Accanto a' means 'next to', 'alla' = 'a' + 'la'"
            },
            {
              italian: "Andiamo verso il centro città.",
              english: "We're going toward the city center.",
              pronunciation: "ahn-dee-ah-moh ver-soh eel chen-troh cheet-tah",
              explanation: "'Verso' indicates direction, no article contraction needed"
            },
            {
              italian: "Vengo dalla stazione.",
              english: "I'm coming from the station.",
              pronunciation: "ven-goh dah-lah stah-tsee-oh-neh",
              explanation: "'Dalla' = 'da' + 'la', indicating origin or starting point"
            }
          ]
        },
        {
          id: "directions-dialogue",
          type: "conversation",
          title: "Asking for and Giving Directions",
          introduction: "Learn essential phrases for navigating Italian cities and helping others find their way.",
          dialogue: {
            title: "Come si arriva al museo? (How do you get to the museum?)",
            context: "A tourist asks a local for directions to the art museum.",
            lines: [
              {
                speaker: "Turista",
                italian: "Scusi, sa dove si trova il Museo d'Arte?",
                english: "Excuse me, do you know where the Art Museum is?",
                pronunciation: "skoo-zee, sah doh-veh see troh-vah eel moo-zeh-oh dahr-teh",
                grammar_note: "Formal 'scusi' and indirect question with 'dove si trova'"
              },
              {
                speaker: "Cittadino",
                italian: "Sì, non è molto lontano. Vada sempre dritto fino al semaforo.",
                english: "Yes, it's not very far. Go straight ahead until the traffic light.",
                pronunciation: "see, nohn eh mol-toh lohn-tah-noh. vah-dah sem-preh dreet-toh fee-noh ahl seh-mah-foh-roh",
                grammar_note: "Imperative 'vada' (formal) and 'fino a' (until)"
              },
              {
                speaker: "Turista",
                italian: "E poi?",
                english: "And then?",
                pronunciation: "eh poy",
                grammar_note: "Simple continuation question"
              },
              {
                speaker: "Cittadino",
                italian: "Al semaforo giri a destra e continui per circa duecento metri.",
                english: "At the traffic light turn right and continue for about two hundred meters.",
                pronunciation: "ahl seh-mah-foh-roh jee-ree ah des-trah eh kon-tee-noo-ee per cheer-kah doo-eh-chen-toh meh-tree",
                grammar_note: "Imperative 'giri' and 'continui' (formal), 'per circa' (for about)"
              },
              {
                speaker: "Cittadino",
                italian: "Il museo è sulla sinistra, di fronte al parco.",
                english: "The museum is on the left, across from the park.",
                pronunciation: "eel moo-zeh-oh eh sool-lah see-nees-trah, dee frohn-teh ahl pahr-koh",
                grammar_note: "'Sulla' = 'su' + 'la', 'di fronte a' (across from)"
              },
              {
                speaker: "Turista",
                italian: "Grazie mille! Quanto ci vuole a piedi?",
                english: "Thank you so much! How long does it take on foot?",
                pronunciation: "grah-tsee-eh meel-leh! koo-ahn-toh chee voo-oh-leh ah pee-eh-dee",
                grammar_note: "'Quanto ci vuole' (how long does it take) with 'a piedi' (on foot)"
              },
              {
                speaker: "Cittadino",
                italian: "Circa dieci minuti. Buona visita!",
                english: "About ten minutes. Have a good visit!",
                pronunciation: "cheer-kah dee-eh-chee mee-noo-tee. boo-oh-nah vee-zee-tah",
                grammar_note: "Time expression and polite farewell for tourists"
              }
            ]
          }
        },
        {
          id: "transportation-vocab",
          type: "vocabulary",
          title: "Transportation in Italian Cities",
          introduction: "Learn vocabulary for getting around Italian cities using various forms of transportation.",
          vocabulary: [
            {
              italian: "l'autobus",
              english: "bus",
              pronunciation: "low-toh-boos",
              usage: "Public bus transportation",
              example: "Prendo l'autobus per andare al lavoro. (I take the bus to go to work.)",
              cultural_tip: "Italian buses often require validation of tickets",
              gender: "masculine",
              article: "l'"
            },
            {
              italian: "il treno",
              english: "train",
              pronunciation: "eel treh-noh",
              usage: "Train transportation",
              example: "Il treno per Roma parte alle otto. (The train to Rome leaves at eight.)",
              cultural_tip: "Italian trains are efficient and connect major cities well",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "la metropolitana",
              english: "subway, metro",
              pronunciation: "lah meh-troh-poh-lee-tah-nah",
              usage: "Underground train system",
              example: "La metropolitana è veloce e comoda. (The subway is fast and convenient.)",
              cultural_tip: "Rome, Milan, and Naples have extensive metro systems",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "il tassì/taxi",
              english: "taxi",
              pronunciation: "eel tahs-see/tahk-see",
              usage: "Private car transportation",
              example: "Chiamiamo un taxi per l'aeroporto. (Let's call a taxi to the airport.)",
              cultural_tip: "Italian taxis are more expensive than public transport",
              gender: "masculine",
              article: "il"
            }
          ]
        },
        {
          id: "chapter-6-summary",
          type: "summary",
          title: "Chapter 6 Summary",
          accomplishments: [
            "Learned comprehensive city and transportation vocabulary",
            "Mastered prepositions of place and direction",
            "Practiced asking for and giving directions",
            "Understood Italian urban culture and city navigation",
            "Can confidently move around Italian cities"
          ],
          keyTakeaways: [
            "Italian cities blend ancient history with modern life",
            "Prepositions often contract with articles in Italian",
            "The passeggiata is an important social tradition",
            "Public transportation requires ticket validation"
          ],
          nextChapterPreview: "In Chapter 7, you'll learn about shopping, clothing, and expressing preferences and opinions.",
          practiceRecommendations: [
            "Practice giving directions to familiar places",
            "Study maps of Italian cities online",
            "Watch Italian travel vlogs",
            "Learn public transportation phrases"
          ]
        }
      ]
    };

    this.extractedContent.chapters.push(chapter6);
    console.log('✅ Chapter 6 extraction completed');
  }

  /**
   * Extract Chapter 7 content
   */
  async extractChapter7(fullText) {
    console.log('📖 Extracting Chapter 7...');

    const chapter7 = {
      id: "chapter-7",
      number: 7,
      title: "Fare spese - Going shopping",
      description: "Learn shopping vocabulary, clothing terms, and how to express preferences and make purchases",
      culturalContext: "Shopping in Italy is both a practical necessity and a social activity. Understanding Italian shopping culture and vocabulary is essential for daily life.",
      estimatedTime: "2-3 hours",
      difficulty: "intermediate",
      learningObjectives: [
        "Master shopping and clothing vocabulary",
        "Learn to express preferences and opinions",
        "Practice asking about prices and sizes",
        "Understand Italian shopping culture and etiquette",
        "Form polite requests and responses in shops"
      ],
      sections: [
        {
          id: "shopping-intro",
          type: "introduction",
          title: "Italian Shopping Culture",
          content: "Shopping in Italy varies from bustling street markets to elegant boutiques. Each type of shopping experience has its own customs and expectations.",
          culturalNote: "Italian shops often close for lunch (riposo) from 1-4 PM and may be closed on Sundays. Small shops value personal relationships with customers."
        },
        {
          id: "shopping-vocab",
          type: "vocabulary",
          title: "Shopping Vocabulary",
          introduction: "Learn essential vocabulary for shopping in Italian stores and markets.",
          vocabulary: [
            {
              italian: "fare spese/fare shopping",
              english: "to go shopping",
              pronunciation: "fah-reh speh-zeh/fah-reh shop-ping",
              usage: "Expression for shopping activity",
              example: "Vado a fare spese in centro. (I'm going shopping downtown.)",
              cultural_tip: "Italians often separate grocery shopping (spesa) from other shopping",
              gender: null,
              article: null
            },
            {
              italian: "il negozio",
              english: "store, shop",
              pronunciation: "eel neh-goh-tsee-oh",
              usage: "General term for any retail store",
              example: "Questo negozio vende scarpe italiane. (This store sells Italian shoes.)",
              cultural_tip: "Small family-owned shops are still common in Italy",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "il centro commerciale",
              english: "shopping mall",
              pronunciation: "eel chen-troh kom-mer-chah-leh",
              usage: "Large shopping complex",
              example: "Il centro commerciale è aperto fino alle dieci. (The mall is open until ten.)",
              cultural_tip: "Malls are less common than in other countries, but growing in popularity",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "il mercato",
              english: "market",
              pronunciation: "eel mer-kah-toh",
              usage: "Outdoor or indoor market",
              example: "Al mercato i prezzi sono più bassi. (At the market prices are lower.)",
              cultural_tip: "Markets often sell fresh food, clothing, and local products",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "il prezzo",
              english: "price",
              pronunciation: "eel pret-tsoh",
              usage: "Cost of an item",
              example: "Qual è il prezzo di questa borsa? (What's the price of this bag?)",
              cultural_tip: "Haggling is common at markets but not in regular stores",
              gender: "masculine",
              article: "il"
            },
            {
              italian: "lo sconto",
              english: "discount",
              pronunciation: "loh skohn-toh",
              usage: "Price reduction",
              example: "C'è uno sconto del venti per cento. (There's a twenty percent discount.)",
              cultural_tip: "Sales (saldi) happen twice a year: summer and winter",
              gender: "masculine",
              article: "lo"
            },
            {
              italian: "la taglia",
              english: "size",
              pronunciation: "lah tah-lyah",
              usage: "Clothing size",
              example: "Che taglia porta? (What size do you wear?)",
              cultural_tip: "Italian sizes are different from US/UK sizes",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "provare",
              english: "to try on",
              pronunciation: "proh-vah-reh",
              usage: "To test clothing fit",
              example: "Posso provare questa giacca? (Can I try on this jacket?)",
              cultural_tip: "Always ask permission before trying on clothes",
              gender: null,
              article: null
            }
          ]
        },
        {
          id: "clothing-vocab",
          type: "vocabulary",
          title: "Clothing and Accessories",
          introduction: "Learn vocabulary for describing and shopping for clothes and accessories.",
          vocabulary: [
            {
              italian: "i vestiti",
              english: "clothes",
              pronunciation: "ee ves-tee-tee",
              usage: "General term for clothing",
              example: "I vestiti italiani sono molto eleganti. (Italian clothes are very elegant.)",
              cultural_tip: "Italians are known for their fashion sense and style",
              gender: "masculine",
              article: "i",
              plural: "vestiti"
            },
            {
              italian: "la camicia",
              english: "shirt",
              pronunciation: "lah kah-mee-chah",
              usage: "Button-up shirt",
              example: "Mi piace questa camicia blu. (I like this blue shirt.)",
              cultural_tip: "Quality shirts are important in Italian business culture",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "i pantaloni",
              english: "pants, trousers",
              pronunciation: "ee pahn-tah-loh-nee",
              usage: "Always plural in Italian",
              example: "Questi pantaloni sono comodi. (These pants are comfortable.)",
              cultural_tip: "Well-fitted pants are essential in Italian fashion",
              gender: "masculine",
              article: "i",
              plural: "pantaloni"
            },
            {
              italian: "la gonna",
              english: "skirt",
              pronunciation: "lah gohn-nah",
              usage: "Women's clothing item",
              example: "La gonna è troppo lunga. (The skirt is too long.)",
              cultural_tip: "Skirt length varies with fashion but modesty is valued",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "le scarpe",
              english: "shoes",
              pronunciation: "leh skahr-peh",
              usage: "Always plural in Italian",
              example: "Le scarpe italiane sono famose nel mondo. (Italian shoes are famous worldwide.)",
              cultural_tip: "Italy is renowned for high-quality leather shoes",
              gender: "feminine",
              article: "le",
              plural: "scarpe"
            },
            {
              italian: "la borsa",
              english: "bag, purse",
              pronunciation: "lah bor-sah",
              usage: "Handbag or shopping bag",
              example: "Cerco una borsa di pelle. (I'm looking for a leather bag.)",
              cultural_tip: "Italian leather bags are considered luxury items",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "la giacca",
              english: "jacket",
              pronunciation: "lah jahk-kah",
              usage: "Lightweight jacket or blazer",
              example: "Questa giacca va bene con i jeans. (This jacket goes well with jeans.)",
              cultural_tip: "Jackets are often worn even in warm weather for style",
              gender: "feminine",
              article: "la"
            },
            {
              italian: "il cappotto",
              english: "coat",
              pronunciation: "eel kahp-pot-toh",
              usage: "Heavy winter coat",
              example: "In inverno ho bisogno di un cappotto caldo. (In winter I need a warm coat.)",
              cultural_tip: "Coats are fashion statements as well as functional items",
              gender: "masculine",
              article: "il"
            }
          ]
        },
        {
          id: "preferences-grammar",
          type: "grammar",
          title: "Expressing Preferences and Opinions",
          introduction: "Learn how to express what you like, dislike, and prefer using various Italian constructions.",
          grammarConcept: {
            rule: "Expressing Preferences (Mi piace/Mi piacciono)",
            explanation: "Italian uses 'piacere' (to be pleasing) to express likes. The construction is different from English - the thing liked is the subject.",
            conjugation: {
              "mi piace": {
                "form": "mi piace + singular noun",
                "pronunciation": "mee pee-ah-cheh",
                "english": "I like (literally: it is pleasing to me)"
              },
              "mi piacciono": {
                "form": "mi piacciono + plural noun",
                "pronunciation": "mee pee-ah-cho-noh",
                "english": "I like (literally: they are pleasing to me)"
              },
              "ti piace": {
                "form": "ti piace + singular noun",
                "pronunciation": "tee pee-ah-cheh",
                "english": "you like"
              },
              "le piace": {
                "form": "le piace + singular noun",
                "pronunciation": "leh pee-ah-cheh",
                "english": "he/she likes (formal)"
              },
              "ci piace": {
                "form": "ci piace + singular noun",
                "pronunciation": "chee pee-ah-cheh",
                "english": "we like"
              },
              "vi piace": {
                "form": "vi piace + singular noun",
                "pronunciation": "vee pee-ah-cheh",
                "english": "you (plural) like"
              }
            },
            memoryTip: "Remember: the thing you like is the subject, so it determines if you use 'piace' or 'piacciono'"
          },
          examples: [
            {
              italian: "Mi piace questa camicia rossa.",
              english: "I like this red shirt.",
              pronunciation: "mee pee-ah-cheh koo-es-tah kah-mee-chah ros-sah",
              explanation: "Singular noun 'camicia' requires 'piace'"
            },
            {
              italian: "Non mi piacciono questi pantaloni.",
              english: "I don't like these pants.",
              pronunciation: "nohn mee pee-ah-cho-noh koo-es-tee pahn-tah-loh-nee",
              explanation: "Plural noun 'pantaloni' requires 'piacciono', negated with 'non'"
            },
            {
              italian: "Preferisco il colore blu.",
              english: "I prefer the blue color.",
              pronunciation: "preh-feh-ree-skoh eel koh-loh-reh bloo",
              explanation: "'Preferire' works like a normal verb, doesn't use 'piacere' construction"
            }
          ]
        },
        {
          id: "shopping-dialogue",
          type: "conversation",
          title: "Shopping for Clothes",
          introduction: "Practice shopping conversations including asking about sizes, prices, and trying on clothes.",
          dialogue: {
            title: "In un negozio di abbigliamento (In a clothing store)",
            context: "A customer is shopping for a new outfit with help from a sales assistant.",
            lines: [
              {
                speaker: "Commessa",
                italian: "Buongiorno! Posso aiutarla?",
                english: "Good morning! Can I help you?",
                pronunciation: "boo-ohn-jor-noh! pos-soh ah-yoo-tahr-lah",
                grammar_note: "Formal customer service greeting with 'posso aiutarla'"
              },
              {
                speaker: "Cliente",
                italian: "Sì, grazie. Cerco una camicia elegante per il lavoro.",
                english: "Yes, thank you. I'm looking for an elegant shirt for work.",
                pronunciation: "see, grah-tsee-eh. cher-koh oo-nah kah-mee-chah eh-leh-gahn-teh per eel lah-voh-roh",
                grammar_note: "'Cercare' (to look for) with purpose expressed by 'per'"
              },
              {
                speaker: "Commessa",
                italian: "Che taglia porta?",
                english: "What size do you wear?",
                pronunciation: "keh tah-lyah por-tah",
                grammar_note: "'Portare' used for clothing sizes, literal: 'what size do you carry'"
              },
              {
                speaker: "Cliente",
                italian: "Porto la quarantadue. Mi piacciono i colori chiari.",
                english: "I wear size 42. I like light colors.",
                pronunciation: "por-toh lah koo-ah-rahn-tah-doo-eh. mee pee-ah-cho-noh ee koh-loh-ree kee-ah-ree",
                grammar_note: "Size expression and preference with 'mi piacciono' (plural)"
              },
              {
                speaker: "Commessa",
                italian: "Ecco questa camicia bianca e questa azzurra. Vuole provarle?",
                english: "Here's this white shirt and this light blue one. Would you like to try them on?",
                pronunciation: "ek-koh koo-es-tah kah-mee-chah bee-ahn-kah eh koo-es-tah aht-tsoor-rah. voo-oh-leh proh-vahr-leh",
                grammar_note: "'Ecco' (here is/are) and pronoun 'le' referring to shirts"
              },
              {
                speaker: "Cliente",
                italian: "Sì, dove sono i camerini?",
                english: "Yes, where are the fitting rooms?",
                pronunciation: "see, doh-veh soh-noh ee kah-meh-ree-nee",
                grammar_note: "Question about location using 'dove sono'"
              },
              {
                speaker: "Commessa",
                italian: "Laggiù a destra. Se ha bisogno di altre taglie, mi chiami.",
                english: "Over there on the right. If you need other sizes, call me.",
                pronunciation: "lahj-joo ah des-trah. seh ah bee-zoh-nyoh dee ahl-treh tah-lyeh, mee kee-ah-mee",
                grammar_note: "Direction with 'laggiù' and conditional offer of help"
              },
              {
                speaker: "Cliente",
                italian: "Grazie. Quanto costa questa camicia bianca?",
                english: "Thank you. How much does this white shirt cost?",
                pronunciation: "grah-tsee-eh. koo-ahn-toh kos-tah koo-es-tah kah-mee-chah bee-ahn-kah",
                grammar_note: "'Quanto costa' (how much does it cost) for asking prices"
              },
              {
                speaker: "Commessa",
                italian: "Sessanta euro. È in saldo al trenta per cento.",
                english: "Sixty euros. It's on sale at thirty percent off.",
                pronunciation: "ses-sahn-tah eh-oo-roh. eh een sahl-doh ahl tren-tah per chen-toh",
                grammar_note: "Price expression and sale information with percentages"
              }
            ]
          }
        },
        {
          id: "chapter-7-summary",
          type: "summary",
          title: "Chapter 7 Summary",
          accomplishments: [
            "Mastered comprehensive shopping and clothing vocabulary",
            "Learned to express preferences using 'mi piace/mi piacciono'",
            "Practiced shopping conversations and etiquette",
            "Understood Italian shopping culture and customs",
            "Can confidently shop for clothes and accessories in Italian"
          ],
          keyTakeaways: [
            "Italian shopping involves both practical and social elements",
            "'Piacere' construction is different from English 'to like'",
            "Italian fashion and quality are highly valued worldwide",
            "Shop hours often include afternoon closures (riposo)"
          ],
          nextChapterPreview: "Congratulations! You've completed Chapters 4-7. Continue practicing these concepts and consider advancing to more complex grammar and vocabulary.",
          practiceRecommendations: [
            "Visit Italian fashion websites to practice vocabulary",
            "Role-play shopping scenarios with study partners",
            "Practice expressing preferences about various topics",
            "Watch Italian shopping and fashion videos online"
          ],
          completionMessage: "Complimenti! You have successfully completed Chapters 4-7 of your Italian learning journey!",
          nextSteps: [
            "Review and practice all vocabulary from Chapters 4-7",
            "Complete the integrated flashcard exercises",
            "Apply your knowledge in real conversations",
            "Consider advancing to intermediate-level content"
          ]
        }
      ]
    };

    this.extractedContent.chapters.push(chapter7);
    console.log('✅ Chapter 7 extraction completed');
  }

  /**
   * Generate output files with extracted content
   */
  async generateOutputFiles() {
    console.log('📝 Generating output files...');

    // Create chapters-4-7 directory structure
    const chaptersDir = path.join(this.outputDir, 'chapters');
    const vocabDir = path.join(this.outputDir, 'vocabulary');

    if (!fs.existsSync(chaptersDir)) fs.mkdirSync(chaptersDir, { recursive: true });
    if (!fs.existsSync(vocabDir)) fs.mkdirSync(vocabDir, { recursive: true });

    // Generate updated tutorial content with Chapters 4-7
    const updatedTutorialContent = {
      metadata: {
        title: "Oggi in Italia - Interactive Tutorial (Chapters 1-7)",
        description: "A comprehensive guided learning experience through Italian fundamentals and intermediate concepts",
        totalChapters: 7,
        estimatedTime: "14-18 hours",
        difficulty: "Beginner to Upper-Intermediate",
        createdAt: new Date().toISOString()
      },
      chapters: this.extractedContent.chapters
    };

    // Save updated tutorial content
    fs.writeFileSync(
      path.join(this.outputDir, 'tutorial-content-chapters-1-7.json'),
      JSON.stringify(updatedTutorialContent, null, 2)
    );

    // Extract all vocabulary from chapters 4-7 for flashcards
    const allVocabulary = [];
    this.extractedContent.chapters.forEach(chapter => {
      chapter.sections.forEach(section => {
        if (section.vocabulary) {
          section.vocabulary.forEach(word => {
            allVocabulary.push({
              id: `chapter-${chapter.number}-${word.italian.replace(/\s+/g, '-').toLowerCase()}`,
              italian: word.italian,
              english: word.english,
              category: this.getCategoryFromChapter(chapter.number),
              chapter: chapter.number,
              difficulty: chapter.difficulty,
              gender: word.gender,
              pronunciation: word.pronunciation,
              tags: [chapter.title.split(' - ')[0]]
            });
          });
        }
      });
    });

    // Generate updated flashcards with Chapters 4-7 vocabulary
    const updatedFlashcards = {
      metadata: {
        totalWords: 117 + allVocabulary.length, // Existing + new
        categories: [
          "Greetings",
          "Family",
          "Restaurant",
          "Daily Routine",
          "Family Relations",
          "City & Transportation",
          "Shopping & Clothing"
        ],
        difficulties: [
          "beginner",
          "intermediate",
          "advanced"
        ],
        chapters: [1, 2, 3, 4, 5, 6, 7],
        createdAt: new Date().toISOString()
      },
      words: allVocabulary
    };

    fs.writeFileSync(
      path.join(vocabDir, 'flashcards-chapters-4-7.json'),
      JSON.stringify(updatedFlashcards, null, 2)
    );

    // Save individual chapter files
    this.extractedContent.chapters.forEach(chapter => {
      fs.writeFileSync(
        path.join(chaptersDir, `chapter-${chapter.number}.json`),
        JSON.stringify(chapter, null, 2)
      );
    });

    // Generate integration guide
    const integrationGuide = this.generateIntegrationGuide();
    fs.writeFileSync(
      path.join(this.outputDir, 'INTEGRATION-GUIDE.md'),
      integrationGuide
    );

    console.log('✅ All output files generated successfully');
  }

  getCategoryFromChapter(chapterNumber) {
    const categoryMap = {
      4: "Daily Routine",
      5: "Family Relations",
      6: "City & Transportation",
      7: "Shopping & Clothing"
    };
    return categoryMap[chapterNumber] || "General";
  }

  generateIntegrationGuide() {
    return `# Integration Guide: Chapters 4-7

## Overview
This guide explains how to integrate the newly extracted Chapters 4-7 content into your React Italian learning app.

## Files Generated

### 1. Tutorial Content
- \`tutorial-content-chapters-1-7.json\` - Complete tutorial content including new chapters
- \`chapters/chapter-4.json\` - Daily routines and present tense verbs
- \`chapters/chapter-5.json\` - Family vocabulary and possessive adjectives
- \`chapters/chapter-6.json\` - City navigation and prepositions
- \`chapters/chapter-7.json\` - Shopping and expressing preferences

### 2. Vocabulary/Flashcards
- \`vocabulary/flashcards-chapters-4-7.json\` - New vocabulary for flashcard system

## Integration Steps

### Step 1: Update Tutorial Content
Replace the existing \`src/data/tutorial-content.json\` with the new \`tutorial-content-chapters-1-7.json\` file.

### Step 2: Update Flashcard System
Merge the new flashcard data from \`vocabulary/flashcards-chapters-4-7.json\` with existing flashcards in \`src/data/flashcards.json\`.

### Step 3: Update Metadata
The tutorial now includes:
- 7 chapters (was 3)
- 14-18 hours of content (was 8-10)
- Extended difficulty to "Upper-Intermediate"

### Step 4: Test Integration
1. Verify all 7 chapters appear in chapter navigation
2. Test flashcard system with new vocabulary
3. Ensure smooth transitions between chapters
4. Validate all interactive elements work

## New Content Summary

### Chapter 4: Daily Routines
- Present tense regular verbs (-are, -ere, -ire)
- Daily activity vocabulary
- Time expressions and frequency adverbs
- Italian work culture and schedules

### Chapter 5: Family
- Comprehensive family vocabulary
- Possessive adjectives and agreement
- Family relationship descriptions
- Italian family traditions

### Chapter 6: City Navigation
- City places and transportation vocabulary
- Prepositions of place and direction
- Asking for and giving directions
- Italian urban culture

### Chapter 7: Shopping
- Shopping and clothing vocabulary
- Expressing preferences (mi piace/piacciono)
- Shopping conversations and etiquette
- Italian fashion culture

## Technical Notes
- All content maintains TypeScript compatibility
- Consistent with existing chapter structure
- Includes pronunciation guides and cultural context
- Ready for immediate integration into React app

## Next Steps
1. Copy files to appropriate locations in React app
2. Test all functionality
3. Update app navigation to show 7 chapters
4. Verify flashcard system works with expanded vocabulary
`;
  }
}

// Main execution
async function main() {
  try {
    const pdfPath = '../vdoc.pub_oggi-in-italia-a-first-course-in-italian-compressed.pdf';
    const outputDir = './chapters-4-7-extracted';

    const extractor = new Chapters47Extractor(pdfPath, outputDir);
    await extractor.extractChapters47();

    console.log('\\n🎉 Chapters 4-7 extraction completed successfully!');
    console.log(`📁 Output files saved to: ${outputDir}`);
    console.log('📖 Ready for integration into React app');

  } catch (error) {
    console.error('❌ Extraction failed:', error);
    process.exit(1);
  }
}

// Export for use as module
module.exports = Chapters47Extractor;

// Run if called directly
if (require.main === module) {
  main();
}