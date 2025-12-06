import { useState } from 'react'
import { useUserProgress } from '../contexts/UserProgressContext'
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Target,
  Volume2,
  CheckCircle,
  Play,
  RotateCcw,
  Award,
  Grid3X3
} from 'lucide-react'

interface Slide {
  id: string
  type: 'title' | 'grammar' | 'conjugation' | 'vocabulary' | 'practice' | 'summary'
  title: string
  content?: string
  grammarRule?: {
    rule: string
    explanation: string
    examples: Array<{
      italian: string
      english: string
      highlight?: string
    }>
    memoryTip?: string
  }
  conjugationTable?: {
    verb: string
    infinitive: string
    type: string
    conjugations: Array<{
      pronoun: string
      italian: string
      english: string
      pronunciation: string
    }>
    notes?: string[]
  }
  vocabulary?: Array<{
    italian: string
    english: string
    pronunciation: string
    gender?: string
    notes?: string
  }>
  practiceItems?: Array<{
    question: string
    answer: string
    explanation: string
  }>
}

interface Chapter {
  id: string
  number: number
  title: string
  description: string
  slides: Slide[]
}

const tutorialChapters: Chapter[] = [
  {
    id: 'preliminary',
    number: 0,
    title: 'Lezione Preliminare - Foundation',
    description: 'Essential Italian fundamentals: numbers, articles, and basic vocabulary',
    slides: [
      {
        id: 'intro',
        type: 'title',
        title: 'Lezione Preliminare',
        content: 'Welcome to systematic Italian grammar! We\'ll start with the essential building blocks: numbers, articles, and fundamental vocabulary that form the foundation of Italian communication.'
      },
      {
        id: 'numbers-1-20',
        type: 'vocabulary',
        title: 'I Numeri 1-20',
        vocabulary: [
          { italian: 'uno', english: 'one', pronunciation: 'OO-no' },
          { italian: 'due', english: 'two', pronunciation: 'DOO-eh' },
          { italian: 'tre', english: 'three', pronunciation: 'TREH' },
          { italian: 'quattro', english: 'four', pronunciation: 'KWAH-tro' },
          { italian: 'cinque', english: 'five', pronunciation: 'CHEEN-kweh' },
          { italian: 'sei', english: 'six', pronunciation: 'SEH-ee' },
          { italian: 'sette', english: 'seven', pronunciation: 'SET-teh' },
          { italian: 'otto', english: 'eight', pronunciation: 'OH-tto' },
          { italian: 'nove', english: 'nine', pronunciation: 'NOH-veh' },
          { italian: 'dieci', english: 'ten', pronunciation: 'dee-EH-chee' },
          { italian: 'undici', english: 'eleven', pronunciation: 'OON-dee-chee' },
          { italian: 'dodici', english: 'twelve', pronunciation: 'DOH-dee-chee' },
          { italian: 'tredici', english: 'thirteen', pronunciation: 'TREH-dee-chee' },
          { italian: 'quattordici', english: 'fourteen', pronunciation: 'kwah-TOR-dee-chee' },
          { italian: 'quindici', english: 'fifteen', pronunciation: 'KWEEN-dee-chee' },
          { italian: 'sedici', english: 'sixteen', pronunciation: 'SEH-dee-chee' },
          { italian: 'diciassette', english: 'seventeen', pronunciation: 'dee-chas-SET-teh' },
          { italian: 'diciotto', english: 'eighteen', pronunciation: 'dee-CHOH-tto' },
          { italian: 'diciannove', english: 'nineteen', pronunciation: 'dee-chan-NOH-veh' },
          { italian: 'venti', english: 'twenty', pronunciation: 'VEN-tee' }
        ]
      },
      {
        id: 'definite-articles',
        type: 'grammar',
        title: 'Articoli Determinativi - Definite Articles',
        grammarRule: {
          rule: 'Italian definite articles change based on gender, number, and the first letter of the following word',
          explanation: 'Unlike English "the", Italian has multiple forms. The choice depends on: 1) Masculine/Feminine gender, 2) Singular/Plural number, 3) The first sound of the following word.',
          examples: [
            { italian: 'il libro', english: 'the book', highlight: 'il (masculine singular, before consonant)' },
            { italian: 'lo studente', english: 'the student', highlight: 'lo (masculine singular, before s+consonant, z, gn, ps)' },
            { italian: 'la casa', english: 'the house', highlight: 'la (feminine singular)' },
            { italian: "l'amico", english: 'the friend', highlight: "l' (before vowels, any gender)" },
            { italian: 'i libri', english: 'the books', highlight: 'i (masculine plural)' },
            { italian: 'gli studenti', english: 'the students', highlight: 'gli (masculine plural, special cases)' },
            { italian: 'le case', english: 'the houses', highlight: 'le (feminine plural)' }
          ],
          memoryTip: 'Think of IL as the default masculine, LO for "special" masculine words, LA for feminine, and add vowels for plurals!'
        }
      },
      {
        id: 'indefinite-articles',
        type: 'grammar',
        title: 'Articoli Indeterminativi - Indefinite Articles',
        grammarRule: {
          rule: 'Indefinite articles (a/an) also change based on gender and the following sound',
          explanation: 'Just like definite articles, indefinite articles must match the gender of the noun and adapt to the following sound.',
          examples: [
            { italian: 'un libro', english: 'a book', highlight: 'un (masculine, before consonants and vowels)' },
            { italian: 'uno studente', english: 'a student', highlight: 'uno (masculine, before s+consonant, z, gn, ps)' },
            { italian: 'una casa', english: 'a house', highlight: 'una (feminine, before consonants)' },
            { italian: "un'amica", english: 'a friend (f)', highlight: "un' (feminine, before vowels)" }
          ],
          memoryTip: 'UN is masculine (like English), UNA is feminine. Add apostrophes before vowels!'
        }
      }
    ]
  },
  {
    id: 'chapter-1',
    number: 1,
    title: 'I primi passi - First Steps',
    description: 'Master greetings, introductions, and the essential irregular verb "essere"',
    slides: [
      {
        id: 'ch1-intro',
        type: 'title',
        title: 'Capitolo 1: I primi passi',
        content: 'In this chapter, we focus on essential greetings and the most important verb in Italian: ESSERE (to be). This irregular verb is the foundation of Italian grammar.'
      },
      {
        id: 'greetings-vocab',
        type: 'vocabulary',
        title: 'Saluti - Greetings',
        vocabulary: [
          { italian: 'Ciao', english: 'Hi/Bye (informal)', pronunciation: 'chah-oh' },
          { italian: 'Buongiorno', english: 'Good morning/day', pronunciation: 'bwohn-jor-no' },
          { italian: 'Buonasera', english: 'Good evening', pronunciation: 'bwoh-nah-seh-rah' },
          { italian: 'Buonanotte', english: 'Good night', pronunciation: 'bwoh-nah-not-teh' },
          { italian: 'Salve', english: 'Hello (formal)', pronunciation: 'sahl-veh' },
          { italian: 'Arrivederci', english: 'Goodbye (formal)', pronunciation: 'ah-ree-veh-der-chee' },
          { italian: 'A presto', english: 'See you soon', pronunciation: 'ah pres-toh' },
          { italian: 'Come sta?', english: 'How are you? (formal)', pronunciation: 'koh-meh stah' },
          { italian: 'Come stai?', english: 'How are you? (informal)', pronunciation: 'koh-meh stah-ee' },
          { italian: 'Bene, grazie', english: 'Fine, thanks', pronunciation: 'beh-neh grah-tsee-eh' }
        ]
      },
      {
        id: 'essere-conjugation',
        type: 'conjugation',
        title: 'Il Verbo ESSERE - To Be',
        conjugationTable: {
          verb: 'essere',
          infinitive: 'essere (to be)',
          type: 'Irregular Verb - MUST BE MEMORIZED',
          conjugations: [
            { pronoun: 'io', italian: 'sono', english: 'I am', pronunciation: 'so-no' },
            { pronoun: 'tu', italian: 'sei', english: 'you are (informal)', pronunciation: 'seh-ee' },
            { pronoun: 'lui/lei/Lei', italian: 'è', english: 'he/she is, you are (formal)', pronunciation: 'eh' },
            { pronoun: 'noi', italian: 'siamo', english: 'we are', pronunciation: 'see-ah-mo' },
            { pronoun: 'voi', italian: 'siete', english: 'you all are', pronunciation: 'see-eh-teh' },
            { pronoun: 'loro', italian: 'sono', english: 'they are', pronunciation: 'so-no' }
          ],
          notes: [
            'ESSERE is completely irregular - each form must be memorized',
            'Notice: io sono = loro sono (same form for "I am" and "they are")',
            'è (he/she/it is) has an accent mark to distinguish from "e" (and)',
            'Lei (formal you) uses the same form as lui/lei (è)'
          ]
        }
      },
      {
        id: 'essere-usage',
        type: 'grammar',
        title: 'Using ESSERE - Key Functions',
        grammarRule: {
          rule: 'ESSERE is used for identity, characteristics, location, and origin',
          explanation: 'Unlike English "to be", Italian ESSERE has specific patterns. Learn these core uses to master Italian sentence structure.',
          examples: [
            { italian: 'Io sono Marco', english: 'I am Marco', highlight: 'Identity/Name' },
            { italian: 'Tu sei italiano', english: 'You are Italian', highlight: 'Nationality/Origin' },
            { italian: 'Lei è professoressa', english: 'She is a professor', highlight: 'Profession' },
            { italian: 'Noi siamo a casa', english: 'We are at home', highlight: 'Location (temporary)' },
            { italian: 'Il libro è di Maria', english: 'The book is Maria\'s', highlight: 'Possession' },
            { italian: 'Sono le otto', english: 'It is eight o\'clock', highlight: 'Time' }
          ],
          memoryTip: 'ESSERE = permanent characteristics and temporary locations. Think: "What IS true about someone/something?"'
        }
      },
      {
        id: 'introductions-practice',
        type: 'practice',
        title: 'Practice: Introductions',
        practiceItems: [
          {
            question: 'How do you say "I am a student" in Italian?',
            answer: 'Io sono studente/studentessa',
            explanation: 'Use "sono" (I am) + profession. Add -essa for feminine professions.'
          },
          {
            question: 'Complete: Tu _____ di Roma? (Are you from Rome?)',
            answer: 'sei',
            explanation: 'Tu sei = you are. "Di Roma" means "from Rome".'
          },
          {
            question: 'What\'s the formal way to ask "How are you?"',
            answer: 'Come sta?',
            explanation: 'Come sta? is formal (use with strangers, elders). Come stai? is informal.'
          }
        ]
      }
    ]
  },
  {
    id: 'chapter-2',
    number: 2,
    title: 'La famiglia italiana - The Italian Family',
    description: 'Learn family vocabulary, possessive adjectives, and article agreements',
    slides: [
      {
        id: 'ch2-intro',
        type: 'title',
        title: 'Capitolo 2: La famiglia italiana',
        content: 'Family is central to Italian culture. In this chapter, we\'ll learn family vocabulary and master possessive adjectives with proper article agreement.'
      },
      {
        id: 'family-vocab',
        type: 'vocabulary',
        title: 'La Famiglia - Family Members',
        vocabulary: [
          { italian: 'la famiglia', english: 'the family', pronunciation: 'fah-mee-lyah', gender: 'f' },
          { italian: 'il padre/papà', english: 'father/dad', pronunciation: 'pah-dreh/pah-pah', gender: 'm' },
          { italian: 'la madre/mamma', english: 'mother/mom', pronunciation: 'mah-dreh/mahm-mah', gender: 'f' },
          { italian: 'il figlio', english: 'son', pronunciation: 'fee-lyoh', gender: 'm' },
          { italian: 'la figlia', english: 'daughter', pronunciation: 'fee-lyah', gender: 'f' },
          { italian: 'il fratello', english: 'brother', pronunciation: 'frah-tel-loh', gender: 'm' },
          { italian: 'la sorella', english: 'sister', pronunciation: 'so-rel-lah', gender: 'f' },
          { italian: 'il nonno', english: 'grandfather', pronunciation: 'non-no', gender: 'm' },
          { italian: 'la nonna', english: 'grandmother', pronunciation: 'non-nah', gender: 'f' },
          { italian: 'lo zio', english: 'uncle', pronunciation: 'tsee-oh', gender: 'm' },
          { italian: 'la zia', english: 'aunt', pronunciation: 'tsee-ah', gender: 'f' },
          { italian: 'il cugino', english: 'cousin (m)', pronunciation: 'koo-jee-no', gender: 'm' },
          { italian: 'la cugina', english: 'cousin (f)', pronunciation: 'koo-jee-nah', gender: 'f' }
        ]
      },
      {
        id: 'possessive-adjectives',
        type: 'grammar',
        title: 'Aggettivi Possessivi - Possessive Adjectives',
        grammarRule: {
          rule: 'Italian possessive adjectives agree in gender and number with the THING possessed, not the possessor',
          explanation: 'This is different from English! The adjective changes based on what is owned, not who owns it. Plus, they usually require the definite article.',
          examples: [
            { italian: 'il mio libro', english: 'my book', highlight: 'mio agrees with libro (m.s.)' },
            { italian: 'la mia casa', english: 'my house', highlight: 'mia agrees with casa (f.s.)' },
            { italian: 'i miei libri', english: 'my books', highlight: 'miei agrees with libri (m.pl.)' },
            { italian: 'le mie case', english: 'my houses', highlight: 'mie agrees with case (f.pl.)' },
            { italian: 'tuo padre', english: 'your father', highlight: 'No article with singular family members!' },
            { italian: 'i tuoi fratelli', english: 'your brothers', highlight: 'Article returns with plural family' }
          ],
          memoryTip: 'Remember: Agreement is with the THING owned, not the person! Family members drop articles when singular.'
        }
      },
      {
        id: 'possessive-table',
        type: 'conjugation',
        title: 'Complete Possessive Adjective Chart',
        conjugationTable: {
          verb: 'possessives',
          infinitive: 'Possessive Adjectives',
          type: 'Agreement Pattern: Gender & Number of POSSESSED ITEM',
          conjugations: [
            { pronoun: 'my (m.s.)', italian: 'il mio', english: 'my (masculine singular)', pronunciation: 'mee-oh' },
            { pronoun: 'my (f.s.)', italian: 'la mia', english: 'my (feminine singular)', pronunciation: 'mee-ah' },
            { pronoun: 'my (m.pl.)', italian: 'i miei', english: 'my (masculine plural)', pronunciation: 'mee-eh-ee' },
            { pronoun: 'my (f.pl.)', italian: 'le mie', english: 'my (feminine plural)', pronunciation: 'mee-eh' },
            { pronoun: 'your (m.s.)', italian: 'il tuo', english: 'your (masculine singular)', pronunciation: 'too-oh' },
            { pronoun: 'your (f.s.)', italian: 'la tua', english: 'your (feminine singular)', pronunciation: 'too-ah' },
            { pronoun: 'his/her (m.s.)', italian: 'il suo', english: 'his/her (masculine singular)', pronunciation: 'soo-oh' },
            { pronoun: 'his/her (f.s.)', italian: 'la sua', english: 'his/her (feminine singular)', pronunciation: 'soo-ah' }
          ],
          notes: [
            'Drop the article with singular family members: mio padre, tua madre, suo fratello',
            'Keep the article with plural family: i miei fratelli, le tue sorelle',
            'Always keep the article with modified family: il mio caro padre',
            'Loro (their) never changes: la loro casa, i loro libri'
          ]
        }
      },
      {
        id: 'family-practice',
        type: 'practice',
        title: 'Practice: Family Relationships',
        practiceItems: [
          {
            question: 'How do you say "my sister" in Italian?',
            answer: 'mia sorella',
            explanation: 'No article needed with singular family members. "Sorella" is feminine, so use "mia".'
          },
          {
            question: 'Complete: _____ fratelli sono simpatici (Your brothers are nice)',
            answer: 'I tuoi',
            explanation: 'Plural family members need the article. "Fratelli" is masculine plural = "i tuoi".'
          },
          {
            question: 'Translate: "His mother and her father"',
            answer: 'sua madre e suo padre',
            explanation: 'Both drop articles (singular family). Gender agrees with family member, not possessor.'
          }
        ]
      }
    ]
  },
  {
    id: 'chapter-3',
    number: 3,
    title: 'Al ristorante - At the Restaurant',
    description: 'Explore dining culture, restaurant vocabulary, and master -ARE verb conjugations',
    slides: [
      {
        id: 'ch3-intro',
        type: 'title',
        title: 'Capitolo 3: Al ristorante',
        content: 'Italian dining is an art form! Learn restaurant vocabulary and master the largest group of Italian verbs: -ARE verbs. These follow a predictable pattern.'
      },
      {
        id: 'restaurant-vocab',
        type: 'vocabulary',
        title: 'Al Ristorante - Restaurant Vocabulary',
        vocabulary: [
          { italian: 'il ristorante', english: 'the restaurant', pronunciation: 'ree-sto-rahn-teh', gender: 'm' },
          { italian: 'il cameriere', english: 'the waiter', pronunciation: 'kah-meh-ree-eh-reh', gender: 'm' },
          { italian: 'la cameriera', english: 'the waitress', pronunciation: 'kah-meh-ree-eh-rah', gender: 'f' },
          { italian: 'il menu', english: 'the menu', pronunciation: 'meh-noo', gender: 'm' },
          { italian: 'il conto', english: 'the bill', pronunciation: 'kon-toh', gender: 'm' },
          { italian: 'la mancia', english: 'the tip', pronunciation: 'mahn-chah', gender: 'f' },
          { italian: 'il tavolo', english: 'the table', pronunciation: 'tah-vo-loh', gender: 'm' },
          { italian: 'la sedia', english: 'the chair', pronunciation: 'seh-dee-ah', gender: 'f' },
          { italian: 'il primo piatto', english: 'first course', pronunciation: 'pree-mo pee-ah-toh', gender: 'm' },
          { italian: 'il secondo piatto', english: 'second course', pronunciation: 'seh-kon-do pee-ah-toh', gender: 'm' },
          { italian: 'il dolce', english: 'dessert', pronunciation: 'dol-cheh', gender: 'm' },
          { italian: 'da bere', english: 'to drink', pronunciation: 'dah beh-reh' }
        ]
      },
      {
        id: 'are-verbs-pattern',
        type: 'grammar',
        title: 'Verbi in -ARE: The Regular Pattern',
        grammarRule: {
          rule: '-ARE verbs follow a predictable pattern - drop -ARE and add specific endings for each person',
          explanation: 'Unlike ESSERE (irregular), -ARE verbs are completely regular. Learn this pattern once and apply it to hundreds of verbs!',
          examples: [
            { italian: 'parlare → parl + o = parlo', english: 'to speak → I speak', highlight: 'io: -o ending' },
            { italian: 'mangiare → mangi + i = mangi', english: 'to eat → you eat', highlight: 'tu: -i ending' },
            { italian: 'studiare → studi + a = studia', english: 'to study → he/she studies', highlight: 'lui/lei: -a ending' },
            { italian: 'lavorare → lavor + iamo = lavoriamo', english: 'to work → we work', highlight: 'noi: -iamo ending' },
            { italian: 'cantare → cant + ate = cantate', english: 'to sing → you all sing', highlight: 'voi: -ate ending' },
            { italian: 'comprare → compr + ano = comprano', english: 'to buy → they buy', highlight: 'loro: -ano ending' }
          ],
          memoryTip: 'Remember the vowel pattern: O-I-A-IAMO-ATE-ANO. Practice with any -ARE verb!'
        }
      },
      {
        id: 'parlare-conjugation',
        type: 'conjugation',
        title: 'PARLARE (to speak) - Model -ARE Verb',
        conjugationTable: {
          verb: 'parlare',
          infinitive: 'parlare (to speak)',
          type: 'Regular -ARE Verb Pattern',
          conjugations: [
            { pronoun: 'io', italian: 'parlo', english: 'I speak', pronunciation: 'par-loh' },
            { pronoun: 'tu', italian: 'parli', english: 'you speak', pronunciation: 'par-lee' },
            { pronoun: 'lui/lei/Lei', italian: 'parla', english: 'he/she speaks, you speak (formal)', pronunciation: 'par-lah' },
            { pronoun: 'noi', italian: 'parliamo', english: 'we speak', pronunciation: 'par-lee-ah-mo' },
            { pronoun: 'voi', italian: 'parlate', english: 'you all speak', pronunciation: 'par-lah-teh' },
            { pronoun: 'loro', italian: 'parlano', english: 'they speak', pronunciation: 'par-lah-no' }
          ],
          notes: [
            'This pattern works for ALL regular -ARE verbs: mangiare, studiare, lavorare, comprare...',
            'Simply drop -ARE from infinitive and add: -o, -i, -a, -iamo, -ate, -ano',
            'Some verbs have spelling changes: mangiare → mangio (not mangiaro)',
            'Stress usually falls on the same syllable as the infinitive'
          ]
        }
      },
      {
        id: 'common-are-verbs',
        type: 'vocabulary',
        title: 'Common -ARE Verbs',
        vocabulary: [
          { italian: 'mangiare', english: 'to eat', pronunciation: 'man-jah-reh' },
          { italian: 'bere', english: 'to drink', pronunciation: 'beh-reh', notes: 'Irregular!' },
          { italian: 'ordinare', english: 'to order', pronunciation: 'or-dee-nah-reh' },
          { italian: 'pagare', english: 'to pay', pronunciation: 'pah-gah-reh' },
          { italian: 'prenotare', english: 'to reserve', pronunciation: 'preh-no-tah-reh' },
          { italian: 'aspettare', english: 'to wait', pronunciation: 'ah-spet-tah-reh' },
          { italian: 'portare', english: 'to bring/carry', pronunciation: 'por-tah-reh' },
          { italian: 'lasciare', english: 'to leave', pronunciation: 'lah-shah-reh' },
          { italian: 'chiamare', english: 'to call', pronunciation: 'kee-ah-mah-reh' },
          { italian: 'trovare', english: 'to find', pronunciation: 'tro-vah-reh' }
        ]
      },
      {
        id: 'restaurant-practice',
        type: 'practice',
        title: 'Practice: Restaurant Situations',
        practiceItems: [
          {
            question: 'How do you say "We eat pizza" in Italian?',
            answer: 'Noi mangiamo la pizza',
            explanation: 'Mangiare (to eat) → mangiamo (we eat). Don\'t forget the article "la" with pizza!'
          },
          {
            question: 'Complete: Il cameriere _____ il menu (The waiter brings the menu)',
            answer: 'porta',
            explanation: 'Portare (to bring) → porta (he brings). Third person singular -ARE ending is -a.'
          },
          {
            question: 'Translate: "They order wine"',
            answer: 'Loro ordinano il vino',
            explanation: 'Ordinare (to order) → ordinano (they order). Third person plural -ARE ending is -ano.'
          }
        ]
      },
      {
        id: 'ch3-summary',
        type: 'summary',
        title: 'Chapter 3 Summary',
        content: 'Excellent work! You\'ve mastered restaurant vocabulary and the fundamental -ARE verb pattern. This conjugation pattern applies to the majority of Italian verbs, giving you the ability to express hundreds of actions. Next, we\'ll explore more complex grammar structures and irregular verbs.'
      }
    ]
  }
]

const Tutorial = () => {
  const { state, dispatch } = useUserProgress()
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null)
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [completedSlides, setCompletedSlides] = useState<Set<string>>(new Set())

  const currentChapter = selectedChapter !== null ? tutorialChapters.find(c => c.number === selectedChapter) : null
  const currentSlide = currentChapter?.slides[currentSlideIndex]

  const goToNextSlide = () => {
    if (currentChapter && currentSlideIndex < currentChapter.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1)
    }
  }

  const goToPreviousSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1)
    }
  }

  const markSlideComplete = () => {
    if (currentSlide) {
      const newCompleted = new Set(completedSlides)
      newCompleted.add(currentSlide.id)
      setCompletedSlides(newCompleted)
      dispatch({ type: 'COMPLETE_LESSON', lessonId: currentSlide.id })
    }
  }

  const resetChapter = () => {
    setCurrentSlideIndex(0)
  }

  const goBackToChapters = () => {
    setSelectedChapter(null)
    setCurrentSlideIndex(0)
  }

  if (!selectedChapter || !currentChapter || !currentSlide) {
    return (
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">
            📚 Italian Grammar Tutorial
          </h1>
          <p className="text-xl text-gray-600">
            Systematic grammar-focused learning with slideshow progression
          </p>
        </div>

        {/* Chapter Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
            <BookOpen className="mr-3" size={28} />
            Choose Your Chapter
          </h2>
          <div className="grid gap-6">
            {tutorialChapters.map((chapter) => (
              <div
                key={chapter.id}
                className="p-6 rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all group"
                onClick={() => setSelectedChapter(chapter.number)}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 text-blue-800 rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                      {chapter.number === 0 ? 'P' : chapter.number}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-900">
                        {chapter.title}
                      </h3>
                      <p className="text-gray-600">{chapter.description}</p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {chapter.slides.length} slides
                  </div>
                </div>
                <div className="bg-gray-100 rounded-lg p-3">
                  <div className="text-sm text-gray-700">
                    <strong>Focus:</strong> {
                      chapter.number === 0 ? 'Numbers, Articles, Foundation Vocabulary' :
                      chapter.number === 1 ? 'ESSERE verb conjugation, Greetings, Introductions' :
                      chapter.number === 2 ? 'Possessive Adjectives, Family Vocabulary, Article Agreement' :
                      '-ARE Verb Conjugations, Restaurant Vocabulary, Regular Verb Patterns'
                    }
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Navigation Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={goBackToChapters}
            className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
          >
            <ChevronLeft size={16} className="mr-1" />
            Back to Chapters
          </button>
          <div className="text-sm text-gray-500">
            Slide {currentSlideIndex + 1} of {currentChapter.slides.length}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {currentChapter.title}
            </h1>
            <h2 className="text-lg text-blue-600 mt-1">{currentSlide.title}</h2>
          </div>
          <button
            onClick={resetChapter}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            title="Reset to beginning"
          >
            <RotateCcw size={20} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentSlideIndex + 1) / currentChapter.slides.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Slide Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[500px]">
        {currentSlide.type === 'title' && (
          <div className="p-12 text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-6">{currentSlide.title}</h1>
            <p className="text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              {currentSlide.content}
            </p>
          </div>
        )}

        {currentSlide.type === 'grammar' && currentSlide.grammarRule && (
          <div className="p-8 space-y-6">
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center">
                <Target className="mr-3" size={24} />
                Grammar Rule
              </h3>
              <div className="text-lg font-semibold text-blue-800 mb-3">
                {currentSlide.grammarRule.rule}
              </div>
              <p className="text-blue-700 leading-relaxed">
                {currentSlide.grammarRule.explanation}
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Examples:</h4>
              {currentSlide.grammarRule.examples.map((example, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="text-xl font-bold text-gray-900 mb-1">
                        {example.italian}
                      </div>
                      <div className="text-gray-700">{example.english}</div>
                    </div>
                    <button className="ml-4 p-2 text-blue-600 hover:bg-blue-100 rounded-full">
                      <Volume2 size={16} />
                    </button>
                  </div>
                  {example.highlight && (
                    <div className="text-sm text-blue-600 bg-blue-100 rounded p-2 mt-2">
                      💡 {example.highlight}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {currentSlide.grammarRule.memoryTip && (
              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="text-yellow-900 font-semibold mb-2">🧠 Memory Tip:</div>
                <div className="text-yellow-800">{currentSlide.grammarRule.memoryTip}</div>
              </div>
            )}
          </div>
        )}

        {currentSlide.type === 'conjugation' && currentSlide.conjugationTable && (
          <div className="p-8 space-y-6">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {currentSlide.conjugationTable.infinitive}
              </h3>
              <div className="text-lg text-blue-600">{currentSlide.conjugationTable.type}</div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentSlide.conjugationTable.conjugations.map((conj, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="text-sm text-gray-600 mb-1">{conj.pronoun}</div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{conj.italian}</div>
                    <div className="text-gray-700 mb-1">{conj.english}</div>
                    <div className="text-sm text-blue-600 italic">[{conj.pronunciation}]</div>
                  </div>
                ))}
              </div>
            </div>

            {currentSlide.conjugationTable.notes && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">📝 Important Notes:</h4>
                <ul className="space-y-2">
                  {currentSlide.conjugationTable.notes.map((note, index) => (
                    <li key={index} className="text-gray-700 flex items-start">
                      <span className="text-blue-600 mr-2">•</span>
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {currentSlide.type === 'vocabulary' && currentSlide.vocabulary && (
          <div className="p-8">
            <div className="grid gap-4">
              {currentSlide.vocabulary.map((item, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="text-2xl font-bold text-gray-900">{item.italian}</span>
                        {item.gender && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                            {item.gender}
                          </span>
                        )}
                      </div>
                      <div className="text-lg text-gray-700 mb-1">{item.english}</div>
                      <div className="text-sm text-blue-600 italic mb-2">[{item.pronunciation}]</div>
                      {item.notes && (
                        <div className="text-sm text-orange-600 bg-orange-100 rounded p-2">
                          💡 {item.notes}
                        </div>
                      )}
                    </div>
                    <button className="ml-4 p-2 text-blue-600 hover:bg-blue-100 rounded-full">
                      <Volume2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentSlide.type === 'practice' && currentSlide.practiceItems && (
          <div className="p-8 space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Grid3X3 className="mr-3" size={24} />
              Practice Exercises
            </h3>
            {currentSlide.practiceItems.map((item, index) => (
              <div key={index} className="bg-yellow-50 rounded-lg p-6">
                <div className="text-lg font-semibold text-yellow-900 mb-3">
                  {index + 1}. {item.question}
                </div>
                <div className="bg-white rounded-lg p-4 mb-3">
                  <div className="text-xl font-bold text-green-700 mb-2">
                    ✓ {item.answer}
                  </div>
                  <div className="text-gray-700">{item.explanation}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {currentSlide.type === 'summary' && (
          <div className="p-12 text-center">
            <Award className="mx-auto mb-6 text-green-600" size={64} />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">{currentSlide.title}</h3>
            <p className="text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto">
              {currentSlide.content}
            </p>
          </div>
        )}
      </div>

      {/* Navigation Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <button
            onClick={goToPreviousSlide}
            disabled={currentSlideIndex === 0}
            className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            <ChevronLeft size={20} className="mr-2" />
            Previous
          </button>

          <div className="flex items-center space-x-4">
            {!completedSlides.has(currentSlide.id) ? (
              <button
                onClick={markSlideComplete}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center"
              >
                <CheckCircle size={20} className="mr-2" />
                Mark Complete
              </button>
            ) : (
              <div className="flex items-center text-green-600">
                <CheckCircle size={20} className="mr-2" />
                Completed
              </div>
            )}
          </div>

          <button
            onClick={goToNextSlide}
            disabled={currentSlideIndex === currentChapter.slides.length - 1}
            className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            Next
            <ChevronRight size={20} className="ml-2" />
          </button>
        </div>

        {currentSlideIndex === currentChapter.slides.length - 1 && (
          <div className="mt-4 pt-4 border-t border-gray-200 text-center">
            <button
              onClick={() => {
                dispatch({ type: 'COMPLETE_LESSON', lessonId: currentChapter.id })
                goBackToChapters()
              }}
              className="px-8 py-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-semibold rounded-lg transition-all"
            >
              Complete Chapter & Return to Menu
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Tutorial