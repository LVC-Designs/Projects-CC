import { useState } from 'react'
import { Check, X, ArrowRight, BookOpen, Target, Trophy, Info, ChevronDown, ChevronRight } from 'lucide-react'
import { useUserProgress } from '../contexts/UserProgressContext'

interface Verb {
  infinitive: string
  meaning: string
  type: 'regular' | 'irregular'
  pattern: '-are' | '-ere' | '-ire'
  conjugations: {
    present: string[]
    imperfect: string[]
    future: string[]
    conditional: string[]
  }
}

const VerbConjugation = () => {
  const { state, dispatch } = useUserProgress()
  const [currentVerbIndex, setCurrentVerbIndex] = useState(0)
  const [currentTense, setCurrentTense] = useState<'present' | 'imperfect' | 'future' | 'conditional'>('present')
  const [userAnswers, setUserAnswers] = useState<string[]>(['', '', '', '', '', ''])
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [showPattern, setShowPattern] = useState(false)
  const [selectedPattern, setSelectedPattern] = useState<'are' | 'ere' | 'ire' | null>(null)

  const verbs: Verb[] = [
    // -are verbs (regular)
    {
      infinitive: 'parlare',
      meaning: 'to speak',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['parlo', 'parli', 'parla', 'parliamo', 'parlate', 'parlano'],
        imperfect: ['parlavo', 'parlavi', 'parlava', 'parlavamo', 'parlavate', 'parlavano'],
        future: ['parlerò', 'parlerai', 'parlerà', 'parleremo', 'parlerete', 'parleranno'],
        conditional: ['parlerei', 'parleresti', 'parlerebbe', 'parleremmo', 'parlereste', 'parlerebbero']
      }
    },
    {
      infinitive: 'mangiare',
      meaning: 'to eat',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['mangio', 'mangi', 'mangia', 'mangiamo', 'mangiate', 'mangiano'],
        imperfect: ['mangiavo', 'mangiavi', 'mangiava', 'mangiavamo', 'mangiavate', 'mangiavano'],
        future: ['mangerò', 'mangerai', 'mangerà', 'mangeremo', 'mangerete', 'mangeranno'],
        conditional: ['mangerei', 'mangeresti', 'mangerebbe', 'mangeremmo', 'mangereste', 'mangerebbero']
      }
    },
    {
      infinitive: 'lavorare',
      meaning: 'to work',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['lavoro', 'lavori', 'lavora', 'lavoriamo', 'lavorate', 'lavorano'],
        imperfect: ['lavoravo', 'lavoravi', 'lavorava', 'lavoravamo', 'lavoravate', 'lavoravano'],
        future: ['lavorerò', 'lavorerai', 'lavorerà', 'lavoreremo', 'lavorerete', 'lavoreranno'],
        conditional: ['lavorerei', 'lavoreresti', 'lavorerebbe', 'lavoreremmo', 'lavorereste', 'lavorerebbero']
      }
    },
    // Chapter 1-3 Essential -ARE Verbs (from vocabulary lists)
    {
      infinitive: 'abitare',
      meaning: 'to live, to reside',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['abito', 'abiti', 'abita', 'abitiamo', 'abitate', 'abitano'],
        imperfect: ['abitavo', 'abitavi', 'abitava', 'abitavamo', 'abitavate', 'abitavano'],
        future: ['abiterò', 'abiterai', 'abiterà', 'abiteremo', 'abiterete', 'abiteranno'],
        conditional: ['abiterei', 'abiteresti', 'abiterebbe', 'abiteremmo', 'abitereste', 'abiterebbero']
      }
    },
    {
      infinitive: 'arrivare',
      meaning: 'to arrive',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['arrivo', 'arrivi', 'arriva', 'arriviamo', 'arrivate', 'arrivano'],
        imperfect: ['arrivavo', 'arrivavi', 'arrivava', 'arrivavamo', 'arrivavate', 'arrivavano'],
        future: ['arriverò', 'arriverai', 'arriverà', 'arriveremo', 'arriverete', 'arriveranno'],
        conditional: ['arriverei', 'arriveresti', 'arriverebbe', 'arriveremmo', 'arrivereste', 'arriverebbero']
      }
    },
    {
      infinitive: 'camminare',
      meaning: 'to walk',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['cammino', 'cammini', 'cammina', 'camminiamo', 'camminate', 'camminano'],
        imperfect: ['camminavo', 'camminavi', 'camminava', 'camminavamo', 'camminavate', 'camminavano'],
        future: ['camminerò', 'camminerai', 'camminerà', 'cammineremo', 'camminerete', 'cammineranno'],
        conditional: ['camminerei', 'cammineresti', 'camminerebbe', 'cammineremmo', 'camminereste', 'camminerebbero']
      }
    },
    {
      infinitive: 'cantare',
      meaning: 'to sing',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['canto', 'canti', 'canta', 'cantiamo', 'cantate', 'cantano'],
        imperfect: ['cantavo', 'cantavi', 'cantava', 'cantavamo', 'cantavate', 'cantavano'],
        future: ['canterò', 'canterai', 'canterà', 'canteremo', 'canterete', 'canteranno'],
        conditional: ['canterei', 'canteresti', 'canterebbe', 'canteremmo', 'cantereste', 'canterebbero']
      }
    },
    {
      infinitive: 'comprare',
      meaning: 'to buy',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['compro', 'compri', 'compra', 'compriamo', 'comprate', 'comprano'],
        imperfect: ['compravo', 'compravi', 'comprava', 'compravamo', 'compravate', 'compravano'],
        future: ['comprerò', 'comprerai', 'comprerà', 'compreremo', 'comprerete', 'compreranno'],
        conditional: ['comprerei', 'compreresti', 'comprerebbe', 'compreremmo', 'comprereste', 'comprerebbero']
      }
    },
    {
      infinitive: 'cucinare',
      meaning: 'to cook',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['cucino', 'cucini', 'cucina', 'cuciniamo', 'cucinate', 'cucinano'],
        imperfect: ['cucinavo', 'cucinavi', 'cucinava', 'cucinavamo', 'cucinavate', 'cucinavano'],
        future: ['cucinerò', 'cucinerai', 'cucinerà', 'cucineremo', 'cucinerete', 'cucineranno'],
        conditional: ['cucinerei', 'cucineresti', 'cucinerebbe', 'cucineremmo', 'cucinereste', 'cucinerebbero']
      }
    },
    {
      infinitive: 'desiderare',
      meaning: 'to wish, to desire',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['desidero', 'desideri', 'desidera', 'desideriamo', 'desiderate', 'desiderano'],
        imperfect: ['desideravo', 'desideravi', 'desiderava', 'desideravamo', 'desideravate', 'desideravano'],
        future: ['desidererò', 'desidererai', 'desidererà', 'desidereremo', 'desidererete', 'desidereranno'],
        conditional: ['desidererei', 'desidereresti', 'desidererebbe', 'desidereremmo', 'desiderereste', 'desidererebbero']
      }
    },
    {
      infinitive: 'entrare',
      meaning: 'to enter',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['entro', 'entri', 'entra', 'entriamo', 'entrate', 'entrano'],
        imperfect: ['entravo', 'entravi', 'entrava', 'entravamo', 'entravate', 'entravano'],
        future: ['entrerò', 'entrerai', 'entrerà', 'entreremo', 'entrerete', 'entreranno'],
        conditional: ['entrerei', 'entreresti', 'entrerebbe', 'entreremmo', 'entrereste', 'entrerebbero']
      }
    },
    {
      infinitive: 'giocare',
      meaning: 'to play',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['gioco', 'giochi', 'gioca', 'giochiamo', 'giocate', 'giocano'],
        imperfect: ['giocavo', 'giocavi', 'giocava', 'giocavamo', 'giocavate', 'giocavano'],
        future: ['giocherò', 'giocherai', 'giocherà', 'giocheremo', 'giocherete', 'giocheranno'],
        conditional: ['giocherei', 'giocheresti', 'giocherebbe', 'giocheremmo', 'giochereste', 'giocherebbero']
      }
    },
    {
      infinitive: 'guidare',
      meaning: 'to drive',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['guido', 'guidi', 'guida', 'guidiamo', 'guidate', 'guidano'],
        imperfect: ['guidavo', 'guidavi', 'guidava', 'guidavamo', 'guidavate', 'guidavano'],
        future: ['guiderò', 'guiderai', 'guiderà', 'guideremo', 'guiderete', 'guideranno'],
        conditional: ['guiderei', 'guideresti', 'guiderebbe', 'guideremmo', 'guidereste', 'guiderebbero']
      }
    },
    {
      infinitive: 'imparare',
      meaning: 'to learn',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['imparo', 'impari', 'impara', 'impariamo', 'imparate', 'imparano'],
        imperfect: ['imparavo', 'imparavi', 'imparava', 'imparavamo', 'imparavate', 'imparavano'],
        future: ['imparerò', 'imparerai', 'imparerà', 'impareremo', 'imparerete', 'impareranno'],
        conditional: ['imparerei', 'impareresti', 'imparerebbe', 'impareremmo', 'imparereste', 'imparerebbero']
      }
    },
    {
      infinitive: 'incontrare',
      meaning: 'to meet',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['incontro', 'incontri', 'incontra', 'incontriamo', 'incontrate', 'incontrano'],
        imperfect: ['incontravo', 'incontravi', 'incontrava', 'incontravamo', 'incontravate', 'incontravano'],
        future: ['incontrerò', 'incontrerai', 'incontrerà', 'incontreremo', 'incontrerete', 'incontreranno'],
        conditional: ['incontrerei', 'incontreresti', 'incontrerebbe', 'incontreremmo', 'incontrereste', 'incontrerebbero']
      }
    },
    {
      infinitive: 'invitare',
      meaning: 'to invite',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['invito', 'inviti', 'invita', 'invitiamo', 'invitate', 'invitano'],
        imperfect: ['invitavo', 'invitavi', 'invitava', 'invitavamo', 'invitavate', 'invitavano'],
        future: ['inviterò', 'inviterai', 'inviterà', 'inviteremo', 'inviterete', 'inviteranno'],
        conditional: ['inviterei', 'inviteresti', 'inviterebbe', 'inviteremmo', 'invitereste', 'inviterebbero']
      }
    },
    {
      infinitive: 'ordinare',
      meaning: 'to order',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['ordino', 'ordini', 'ordina', 'ordiniamo', 'ordinate', 'ordinano'],
        imperfect: ['ordinavo', 'ordinavi', 'ordinava', 'ordinavamo', 'ordinavate', 'ordinavano'],
        future: ['ordinerò', 'ordinerai', 'ordinerà', 'ordineremo', 'ordinerete', 'ordineranno'],
        conditional: ['ordinerei', 'ordineresti', 'ordinerebbe', 'ordineremmo', 'ordinereste', 'ordinerebbero']
      }
    },
    {
      infinitive: 'passare',
      meaning: 'to pass, to spend (time)',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['passo', 'passi', 'passa', 'passiamo', 'passate', 'passano'],
        imperfect: ['passavo', 'passavi', 'passava', 'passavamo', 'passavate', 'passavano'],
        future: ['passerò', 'passerai', 'passerà', 'passeremo', 'passerete', 'passeranno'],
        conditional: ['passerei', 'passeresti', 'passerebbe', 'passeremmo', 'passereste', 'passerebbero']
      }
    },
    {
      infinitive: 'pensare',
      meaning: 'to think',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['penso', 'pensi', 'pensa', 'pensiamo', 'pensate', 'pensano'],
        imperfect: ['pensavo', 'pensavi', 'pensava', 'pensavamo', 'pensavate', 'pensavano'],
        future: ['penserò', 'penserai', 'penserà', 'penseremo', 'penserete', 'penseranno'],
        conditional: ['penserei', 'penseresti', 'penserebbe', 'penseremmo', 'pensereste', 'penserebbero']
      }
    },
    {
      infinitive: 'portare',
      meaning: 'to bring, to carry',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['porto', 'porti', 'porta', 'portiamo', 'portate', 'portano'],
        imperfect: ['portavo', 'portavi', 'portava', 'portavamo', 'portavate', 'portavano'],
        future: ['porterò', 'porterai', 'porterà', 'porteremo', 'porterete', 'porteranno'],
        conditional: ['porterei', 'porteresti', 'porterebbe', 'porteremmo', 'portereste', 'porterebbero']
      }
    },
    {
      infinitive: 'provare',
      meaning: 'to try',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['provo', 'provi', 'prova', 'proviamo', 'provate', 'provano'],
        imperfect: ['provavo', 'provavi', 'provava', 'provavamo', 'provavate', 'provavano'],
        future: ['proverò', 'proverai', 'proverà', 'proveremo', 'proverete', 'proveranno'],
        conditional: ['proverei', 'proveresti', 'proverebbe', 'proveremmo', 'provereste', 'proverebbero']
      }
    },
    {
      infinitive: 'ricordare',
      meaning: 'to remember',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['ricordo', 'ricordi', 'ricorda', 'ricordiamo', 'ricordate', 'ricordano'],
        imperfect: ['ricordavo', 'ricordavi', 'ricordava', 'ricordavamo', 'ricordavate', 'ricordavano'],
        future: ['ricorderò', 'ricorderai', 'ricorderà', 'ricorderemo', 'ricorderete', 'ricorderanno'],
        conditional: ['ricorderei', 'ricorderesti', 'ricorderebbe', 'ricorderemmo', 'ricordereste', 'ricorderebbero']
      }
    },
    {
      infinitive: 'sbagliare',
      meaning: 'to make a mistake',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['sbaglio', 'sbagli', 'sbaglia', 'sbagliamo', 'sbagliate', 'sbagliano'],
        imperfect: ['sbagliavo', 'sbagliavi', 'sbagliava', 'sbagliavamo', 'sbagliavate', 'sbagliavano'],
        future: ['sbaglierò', 'sbaglierai', 'sbaglierà', 'sbaglieremo', 'sbaglierete', 'sbaglieranno'],
        conditional: ['sbaglierei', 'sbaglieresti', 'sbaglierebbe', 'sbaglieremmo', 'sbagliereste', 'sbaglierebbero']
      }
    },
    {
      infinitive: 'spiegare',
      meaning: 'to explain',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['spiego', 'spieghi', 'spiega', 'spieghiamo', 'spiegate', 'spiegano'],
        imperfect: ['spiegavo', 'spiegavi', 'spiegava', 'spiegavamo', 'spiegavate', 'spiegavano'],
        future: ['spiegherò', 'spiegherai', 'spiegherà', 'spiegheremo', 'spiegherete', 'spiegheranno'],
        conditional: ['spiegherei', 'spiegheresti', 'spiegherebbe', 'spiegheremmo', 'spieghereste', 'spiegherebbero']
      }
    },
    {
      infinitive: 'tornare',
      meaning: 'to return',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['torno', 'torni', 'torna', 'torniamo', 'tornate', 'tornano'],
        imperfect: ['tornavo', 'tornavi', 'tornava', 'tornavamo', 'tornavate', 'tornavano'],
        future: ['tornerò', 'tornerai', 'tornerà', 'torneremo', 'tornerete', 'torneranno'],
        conditional: ['tornerei', 'torneresti', 'tornerebbe', 'torneremmo', 'tornereste', 'tornerebbero']
      }
    },
    {
      infinitive: 'viaggiare',
      meaning: 'to travel',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['viaggio', 'viaggi', 'viaggia', 'viaggiamo', 'viaggiate', 'viaggiano'],
        imperfect: ['viaggiavo', 'viaggiavi', 'viaggiava', 'viaggiavamo', 'viaggiavate', 'viaggiavano'],
        future: ['viaggerò', 'viaggerai', 'viaggerà', 'viaggeremo', 'viaggerete', 'viaggeranno'],
        conditional: ['viaggerei', 'viaggeresti', 'viaggerebbe', 'viaggeremmo', 'viaggereste', 'viaggerebbero']
      }
    },
    {
      infinitive: 'visitare',
      meaning: 'to visit',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['visito', 'visiti', 'visita', 'visitiamo', 'visitate', 'visitano'],
        imperfect: ['visitavo', 'visitavi', 'visitava', 'visitavamo', 'visitavate', 'visitavano'],
        future: ['visiterò', 'visiterai', 'visiterà', 'visiteremo', 'visiterete', 'visiteranno'],
        conditional: ['visiterei', 'visiteresti', 'visiterebbe', 'visiteremmo', 'visitereste', 'visiterebbero']
      }
    },
    // -ere verbs (regular)
    {
      infinitive: 'credere',
      meaning: 'to believe',
      type: 'regular',
      pattern: '-ere',
      conjugations: {
        present: ['credo', 'credi', 'crede', 'crediamo', 'credete', 'credono'],
        imperfect: ['credevo', 'credevi', 'credeva', 'credevamo', 'credevate', 'credevano'],
        future: ['crederò', 'crederai', 'crederà', 'crederemo', 'crederete', 'crederanno'],
        conditional: ['crederei', 'crederesti', 'crederebbe', 'crederemmo', 'credereste', 'crederebbero']
      }
    },
    {
      infinitive: 'vendere',
      meaning: 'to sell',
      type: 'regular',
      pattern: '-ere',
      conjugations: {
        present: ['vendo', 'vendi', 'vende', 'vendiamo', 'vendete', 'vendono'],
        imperfect: ['vendevo', 'vendevi', 'vendeva', 'vendevamo', 'vendevate', 'vendevano'],
        future: ['venderò', 'venderai', 'venderà', 'venderemo', 'venderete', 'venderanno'],
        conditional: ['venderei', 'venderesti', 'venderebbe', 'venderemmo', 'vendereste', 'venderebbero']
      }
    },
    // Irregular verbs
    {
      infinitive: 'essere',
      meaning: 'to be',
      type: 'irregular',
      pattern: '-ere',
      conjugations: {
        present: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'],
        imperfect: ['ero', 'eri', 'era', 'eravamo', 'eravate', 'erano'],
        future: ['sarò', 'sarai', 'sarà', 'saremo', 'sarete', 'saranno'],
        conditional: ['sarei', 'saresti', 'sarebbe', 'saremmo', 'sareste', 'sarebbero']
      }
    },
    {
      infinitive: 'avere',
      meaning: 'to have',
      type: 'irregular',
      pattern: '-ere',
      conjugations: {
        present: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'],
        imperfect: ['avevo', 'avevi', 'aveva', 'avevamo', 'avevate', 'avevano'],
        future: ['avrò', 'avrai', 'avrà', 'avremo', 'avrete', 'avranno'],
        conditional: ['avrei', 'avresti', 'avrebbe', 'avremmo', 'avreste', 'avrebbero']
      }
    },
    {
      infinitive: 'fare',
      meaning: 'to do/make',
      type: 'irregular',
      pattern: '-ere',
      conjugations: {
        present: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'],
        imperfect: ['facevo', 'facevi', 'faceva', 'facevamo', 'facevate', 'facevano'],
        future: ['farò', 'farai', 'farà', 'faremo', 'farete', 'faranno'],
        conditional: ['farei', 'faresti', 'farebbe', 'faremmo', 'fareste', 'farebbero']
      }
    },
    {
      infinitive: 'dare',
      meaning: 'to give',
      type: 'irregular',
      pattern: '-are',
      conjugations: {
        present: ['do', 'dai', 'dà', 'diamo', 'date', 'danno'],
        imperfect: ['davo', 'davi', 'dava', 'davamo', 'davate', 'davano'],
        future: ['darò', 'darai', 'darà', 'daremo', 'darete', 'daranno'],
        conditional: ['darei', 'daresti', 'darebbe', 'daremmo', 'dareste', 'darebbero']
      }
    },
    {
      infinitive: 'stare',
      meaning: 'to stay/be',
      type: 'irregular',
      pattern: '-are',
      conjugations: {
        present: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'],
        imperfect: ['stavo', 'stavi', 'stava', 'stavamo', 'stavate', 'stavano'],
        future: ['starò', 'starai', 'starà', 'staremo', 'starete', 'staranno'],
        conditional: ['starei', 'staresti', 'starebbe', 'staremmo', 'stareste', 'starebbero']
      }
    },
    // -ire verbs
    {
      infinitive: 'dormire',
      meaning: 'to sleep',
      type: 'regular',
      pattern: '-ire',
      conjugations: {
        present: ['dormo', 'dormi', 'dorme', 'dormiamo', 'dormite', 'dormono'],
        imperfect: ['dormivo', 'dormivi', 'dormiva', 'dormivamo', 'dormivate', 'dormivano'],
        future: ['dormirò', 'dormirai', 'dormirà', 'dormiremo', 'dormirete', 'dormiranno'],
        conditional: ['dormirei', 'dormiresti', 'dormirebbe', 'dormiremmo', 'dormireste', 'dormirebbero']
      }
    },
    {
      infinitive: 'capire',
      meaning: 'to understand',
      type: 'irregular',
      pattern: '-ire',
      conjugations: {
        present: ['capisco', 'capisci', 'capisce', 'capiamo', 'capite', 'capiscono'],
        imperfect: ['capivo', 'capivi', 'capiva', 'capivamo', 'capivate', 'capivano'],
        future: ['capirò', 'capirai', 'capirà', 'capiremo', 'capirete', 'capiranno'],
        conditional: ['capirei', 'capiresti', 'capirebbe', 'capiremmo', 'capireste', 'capirebbero']
      }
    },
    // Chapter 4-5 Daily Routine & Family Verbs
    {
      infinitive: 'alzare',
      meaning: 'to raise/lift',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['alzo', 'alzi', 'alza', 'alziamo', 'alzate', 'alzano'],
        imperfect: ['alzavo', 'alzavi', 'alzava', 'alzavamo', 'alzavate', 'alzavano'],
        future: ['alzerò', 'alzerai', 'alzerà', 'alzeremo', 'alzerete', 'alzeranno'],
        conditional: ['alzerei', 'alzeresti', 'alzerebbe', 'alzeremmo', 'alzereste', 'alzerebbero']
      }
    },
    {
      infinitive: 'studiare',
      meaning: 'to study',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['studio', 'studi', 'studia', 'studiamo', 'studiate', 'studiano'],
        imperfect: ['studiavo', 'studiavi', 'studiava', 'studiavamo', 'studiavate', 'studiavano'],
        future: ['studierò', 'studierai', 'studierà', 'studieremo', 'studierete', 'studieranno'],
        conditional: ['studierei', 'studieresti', 'studierebbe', 'studieremmo', 'studiereste', 'studierebbero']
      }
    },
    {
      infinitive: 'guardare',
      meaning: 'to watch/look at',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['guardo', 'guardi', 'guarda', 'guardiamo', 'guardate', 'guardano'],
        imperfect: ['guardavo', 'guardavi', 'guardava', 'guardavamo', 'guardavate', 'guardavano'],
        future: ['guarderò', 'guarderai', 'guarderà', 'guarderemo', 'guarderete', 'guarderanno'],
        conditional: ['guarderei', 'guarderesti', 'guarderebbe', 'guarderemmo', 'guardereste', 'guarderebbero']
      }
    },
    {
      infinitive: 'ascoltare',
      meaning: 'to listen',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['ascolto', 'ascolti', 'ascolta', 'ascoltiamo', 'ascoltate', 'ascoltano'],
        imperfect: ['ascoltavo', 'ascoltavi', 'ascoltava', 'ascoltavamo', 'ascoltavate', 'ascoltavano'],
        future: ['ascolterò', 'ascolterai', 'ascolterà', 'ascolteremo', 'ascolterete', 'ascolteranno'],
        conditional: ['ascolterei', 'ascolteresti', 'ascolterebbe', 'ascolteremmo', 'ascoltereste', 'ascolterebbero']
      }
    },
    {
      infinitive: 'pranzare',
      meaning: 'to have lunch',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['pranzo', 'pranzi', 'pranza', 'pranziamo', 'pranzate', 'pranzano'],
        imperfect: ['pranzavo', 'pranzavi', 'pranzava', 'pranzavamo', 'pranzavate', 'pranzavano'],
        future: ['pranzerò', 'pranzerai', 'pranzerà', 'pranzeremo', 'pranzerete', 'pranzeranno'],
        conditional: ['pranzerei', 'pranzeresti', 'pranzerebbe', 'pranzeremmo', 'pranzereste', 'pranzerebbero']
      }
    },
    {
      infinitive: 'cenare',
      meaning: 'to have dinner',
      type: 'regular',
      pattern: '-are',
      conjugations: {
        present: ['ceno', 'ceni', 'cena', 'ceniamo', 'cenate', 'cenano'],
        imperfect: ['cenavo', 'cenavi', 'cenava', 'cenavamo', 'cenavate', 'cenavano'],
        future: ['cenerò', 'cenerai', 'cenerà', 'ceneremo', 'cenerete', 'ceneranno'],
        conditional: ['cenerei', 'ceneresti', 'cenerebbe', 'ceneremmo', 'cenereste', 'cenerebbero']
      }
    },
    {
      infinitive: 'scrivere',
      meaning: 'to write',
      type: 'regular',
      pattern: '-ere',
      conjugations: {
        present: ['scrivo', 'scrivi', 'scrive', 'scriviamo', 'scrivete', 'scrivono'],
        imperfect: ['scrivevo', 'scrivevi', 'scriveva', 'scrivevamo', 'scrivevate', 'scrivevano'],
        future: ['scriverò', 'scriverai', 'scriverà', 'scriveremo', 'scriverete', 'scriveranno'],
        conditional: ['scriverei', 'scriveresti', 'scriverebbe', 'scriveremmo', 'scrivereste', 'scriverebbero']
      }
    },
    {
      infinitive: 'leggere',
      meaning: 'to read',
      type: 'irregular',
      pattern: '-ere',
      conjugations: {
        present: ['leggo', 'leggi', 'legge', 'leggiamo', 'leggete', 'leggono'],
        imperfect: ['leggevo', 'leggevi', 'leggeva', 'leggevamo', 'leggevate', 'leggevano'],
        future: ['leggerò', 'leggerai', 'leggerà', 'leggeremo', 'leggerete', 'leggeranno'],
        conditional: ['leggerei', 'leggeresti', 'leggerebbe', 'leggeremmo', 'leggereste', 'leggerebbero']
      }
    },
    {
      infinitive: 'prendere',
      meaning: 'to take',
      type: 'irregular',
      pattern: '-ere',
      conjugations: {
        present: ['prendo', 'prendi', 'prende', 'prendiamo', 'prendete', 'prendono'],
        imperfect: ['prendevo', 'prendevi', 'prendeva', 'prendevamo', 'prendevate', 'prendevano'],
        future: ['prenderò', 'prenderai', 'prenderà', 'prenderemo', 'prenderete', 'prenderanno'],
        conditional: ['prenderei', 'prenderesti', 'prenderebbe', 'prenderemmo', 'prendereste', 'prenderebbero']
      }
    },
    {
      infinitive: 'mettere',
      meaning: 'to put',
      type: 'irregular',
      pattern: '-ere',
      conjugations: {
        present: ['metto', 'metti', 'mette', 'mettiamo', 'mettete', 'mettono'],
        imperfect: ['mettevo', 'mettevi', 'metteva', 'mettevamo', 'mettevate', 'mettevano'],
        future: ['metterò', 'metterai', 'metterà', 'metteremo', 'metterete', 'metteranno'],
        conditional: ['metterei', 'metteresti', 'metterebbe', 'metteremmo', 'mettereste', 'metterebbero']
      }
    },
    {
      infinitive: 'ricevere',
      meaning: 'to receive',
      type: 'regular',
      pattern: '-ere',
      conjugations: {
        present: ['ricevo', 'ricevi', 'riceve', 'riceviamo', 'ricevete', 'ricevono'],
        imperfect: ['ricevevo', 'ricevevi', 'riceveva', 'ricevevamo', 'ricevevate', 'ricevevano'],
        future: ['riceverò', 'riceverai', 'riceverà', 'riceveremo', 'riceverete', 'riceveranno'],
        conditional: ['riceverei', 'riceveresti', 'riceverebbe', 'riceveremmo', 'ricevereste', 'riceverebbero']
      }
    },
    {
      infinitive: 'finire',
      meaning: 'to finish',
      type: 'irregular',
      pattern: '-ire',
      conjugations: {
        present: ['finisco', 'finisci', 'finisce', 'finiamo', 'finite', 'finiscono'],
        imperfect: ['finivo', 'finivi', 'finiva', 'finivamo', 'finivate', 'finivano'],
        future: ['finirò', 'finirai', 'finirà', 'finiremo', 'finirete', 'finiranno'],
        conditional: ['finirei', 'finiresti', 'finirebbe', 'finiremmo', 'finireste', 'finirebbero']
      }
    },
    {
      infinitive: 'preferire',
      meaning: 'to prefer',
      type: 'irregular',
      pattern: '-ire',
      conjugations: {
        present: ['preferisco', 'preferisci', 'preferisce', 'preferiamo', 'preferite', 'preferiscono'],
        imperfect: ['preferivo', 'preferivi', 'preferiva', 'preferivamo', 'preferivate', 'preferivano'],
        future: ['preferirò', 'preferirai', 'preferirà', 'preferiremo', 'preferirete', 'preferiranno'],
        conditional: ['preferirei', 'preferiresti', 'preferirebbe', 'preferiremmo', 'preferireste', 'preferirebbero']
      }
    },
    {
      infinitive: 'sentire',
      meaning: 'to hear/feel',
      type: 'regular',
      pattern: '-ire',
      conjugations: {
        present: ['sento', 'senti', 'sente', 'sentiamo', 'sentite', 'sentono'],
        imperfect: ['sentivo', 'sentivi', 'sentiva', 'sentivamo', 'sentivate', 'sentivano'],
        future: ['sentirò', 'sentirai', 'sentirà', 'sentiremo', 'sentirete', 'sentiranno'],
        conditional: ['sentirei', 'sentiresti', 'sentirebbe', 'sentiremmo', 'sentireste', 'sentirebbero']
      }
    },
    {
      infinitive: 'aprire',
      meaning: 'to open',
      type: 'regular',
      pattern: '-ire',
      conjugations: {
        present: ['apro', 'apri', 'apre', 'apriamo', 'aprite', 'aprono'],
        imperfect: ['aprivo', 'aprivi', 'apriva', 'aprivamo', 'aprivate', 'aprivano'],
        future: ['aprirò', 'aprirai', 'aprirà', 'apriremo', 'aprirete', 'apriranno'],
        conditional: ['aprirei', 'apriresti', 'aprirebbe', 'apriremmo', 'aprireste', 'aprirebbero']
      }
    }
  ]

  const pronouns = ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro']
  const tenses = [
    { key: 'present', label: 'Presente', color: 'bg-blue-500' },
    { key: 'imperfect', label: 'Imperfetto', color: 'bg-green-500' },
    { key: 'future', label: 'Futuro', color: 'bg-purple-500' },
    { key: 'conditional', label: 'Condizionale', color: 'bg-orange-500' }
  ]

  const conjugationPatterns = {
    are: {
      present: ['-o', '-i', '-a', '-iamo', '-ate', '-ano'],
      imperfect: ['-avo', '-avi', '-ava', '-avamo', '-avate', '-avano'],
      future: ['-erò', '-erai', '-erà', '-eremo', '-erete', '-eranno'],
      conditional: ['-erei', '-eresti', '-erebbe', '-eremmo', '-ereste', '-erebbero']
    },
    ere: {
      present: ['-o', '-i', '-e', '-iamo', '-ete', '-ono'],
      imperfect: ['-evo', '-evi', '-eva', '-evamo', '-evate', '-evano'],
      future: ['-erò', '-erai', '-erà', '-eremo', '-erete', '-eranno'],
      conditional: ['-erei', '-eresti', '-erebbe', '-eremmo', '-ereste', '-erebbero']
    },
    ire: {
      present: ['-o', '-i', '-e', '-iamo', '-ite', '-ono'],
      imperfect: ['-ivo', '-ivi', '-iva', '-ivamo', '-ivate', '-ivano'],
      future: ['-irò', '-irai', '-irà', '-iremo', '-irete', '-iranno'],
      conditional: ['-irei', '-iresti', '-irebbe', '-iremmo', '-ireste', '-irebbero']
    }
  }

  const currentVerb = verbs[currentVerbIndex]
  const correctAnswers = currentVerb.conjugations[currentTense]

  const checkAnswers = () => {
    let correct = 0
    userAnswers.forEach((answer, index) => {
      if (answer.toLowerCase().trim() === correctAnswers[index]) {
        correct++
      }
    })
    setScore(correct)
    setShowResults(true)
    
    if (correct === 6) {
      dispatch({ type: 'CONJUGATE_VERB', verb: currentVerb.infinitive })
    }
  }

  const nextVerb = () => {
    setCurrentVerbIndex((prev) => (prev + 1) % verbs.length)
    setUserAnswers(['', '', '', '', '', ''])
    setShowResults(false)
    setScore(0)
  }

  const resetExercise = () => {
    setUserAnswers(['', '', '', '', '', ''])
    setShowResults(false)
    setScore(0)
  }

  const showConjugationPattern = (pattern: 'are' | 'ere' | 'ire') => {
    setSelectedPattern(selectedPattern === pattern ? null : pattern)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-italian font-bold text-gray-900">
          Verb Conjugation
        </h1>
        <p className="text-xl text-gray-600">
          Master regular and irregular Italian verbs with interactive exercises
        </p>
      </div>

      {/* Progress Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <BookOpen className="text-blue-600" size={20} />
            <span className="text-sm text-gray-600">Verbs Learned</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {state.progress.verbConjugations.length}
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Target className="text-green-600" size={20} />
            <span className="text-sm text-gray-600">Current Verb</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {currentVerbIndex + 1}/{verbs.length}
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Trophy className="text-orange-600" size={20} />
            <span className="text-sm text-gray-600">Total Points</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {state.progress.totalPoints}
          </div>
        </div>
      </div>

      {/* Conjugation Patterns Reference */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Conjugation Patterns Reference</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {(['are', 'ere', 'ire'] as const).map((pattern) => (
            <div key={pattern} className="border rounded-lg p-4">
              <button
                onClick={() => showConjugationPattern(pattern)}
                className="w-full text-left flex items-center justify-between mb-3"
              >
                <h3 className="text-lg font-semibold text-gray-900">-{pattern} Verbs</h3>
                {selectedPattern === pattern ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              </button>
              
              {selectedPattern === pattern && (
                <div className="space-y-3">
                  {tenses.map((tense) => (
                    <div key={tense.key} className="bg-gray-50 rounded p-3">
                      <div className="font-medium text-gray-900 mb-2">{tense.label}</div>
                      <div className="grid grid-cols-3 gap-1 text-sm">
                        {pronouns.map((pronoun, i) => (
                          <div key={i} className="text-center">
                            <div className="text-gray-600">{pronoun}</div>
                            <div className="font-mono text-primary-600">{conjugationPatterns[pattern][tense.key as keyof typeof conjugationPatterns[typeof pattern]][i]}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Current Verb Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center space-y-4">
          <div className="space-y-2">
            <h2 className="text-3xl font-italian font-bold text-gray-900">
              {currentVerb.infinitive}
            </h2>
            <p className="text-lg text-gray-600">
              {currentVerb.meaning}
            </p>
            <div className="flex justify-center space-x-2">
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                currentVerb.type === 'regular' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {currentVerb.type} verb
              </span>
              <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                {currentVerb.pattern} pattern
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tense Selection */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Select Tense</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {tenses.map((tense) => (
            <button
              key={tense.key}
              onClick={() => setCurrentTense(tense.key as any)}
              className={`p-3 rounded-lg font-medium transition-colors ${
                currentTense === tense.key
                  ? `${tense.color} text-white`
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tense.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conjugation Exercise */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">
          Conjugate "{currentVerb.infinitive}" in {tenses.find(t => t.key === currentTense)?.label}
        </h3>
        
        <div className="space-y-4">
          {pronouns.map((pronoun, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="w-20 text-sm font-medium text-gray-600">
                {pronoun}
              </div>
              <input
                type="text"
                value={userAnswers[index]}
                onChange={(e) => {
                  const newAnswers = [...userAnswers]
                  newAnswers[index] = e.target.value
                  setUserAnswers(newAnswers)
                }}
                className="flex-1 input-field"
                placeholder="Enter conjugation..."
                disabled={showResults}
              />
              {showResults && (
                <div className="flex items-center space-x-2">
                  {userAnswers[index].toLowerCase().trim() === correctAnswers[index] ? (
                    <Check className="text-green-600" size={20} />
                  ) : (
                    <X className="text-red-600" size={20} />
                  )}
                  {userAnswers[index].toLowerCase().trim() !== correctAnswers[index] && (
                    <span className="text-sm text-gray-600">
                      {correctAnswers[index]}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4 mt-6">
          {!showResults ? (
            <button
              onClick={checkAnswers}
              className="btn-primary flex items-center space-x-2"
            >
              <span>Check Answers</span>
              <ArrowRight size={18} />
            </button>
          ) : (
            <div className="flex space-x-4">
              <button
                onClick={resetExercise}
                className="btn-secondary"
              >
                Try Again
              </button>
              <button
                onClick={nextVerb}
                className="btn-primary flex items-center space-x-2"
              >
                <span>Next Verb</span>
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {showResults && (
          <div className="mt-6 p-4 rounded-lg bg-gray-50 text-center">
            <div className="text-2xl font-bold text-gray-900">
              {score}/6 correct
            </div>
            <div className="text-gray-600">
              {score === 6 ? 'Perfect! You mastered this verb!' : 'Keep practicing!'}
            </div>
          </div>
        )}
      </div>

      {/* Verb List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">All Verbs</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {verbs.map((verb, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                index === currentVerbIndex
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => {
                setCurrentVerbIndex(index)
                setUserAnswers(['', '', '', '', '', ''])
                setShowResults(false)
                setScore(0)
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-900">{verb.infinitive}</div>
                  <div className="text-sm text-gray-600">{verb.meaning}</div>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    verb.type === 'regular' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {verb.type}
                  </span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                    {verb.pattern}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default VerbConjugation 