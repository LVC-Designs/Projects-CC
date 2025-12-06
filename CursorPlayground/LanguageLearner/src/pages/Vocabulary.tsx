import { useState, useMemo, useEffect } from 'react'
import { RotateCcw, Check, X, ArrowRight, BookOpen, Target, Trophy, Filter, Clock, Brain, Star } from 'lucide-react'
import { useUserProgress } from '../contexts/UserProgressContext'
import flashcardsData from '../data/flashcards.json'
import { SpacedRepetitionSystem, formatNextReview, getLevelDescription } from '../utils/spacedRepetition'

interface VocabularyWord {
  id: string
  italian: string
  english: string
  category: string
  chapter: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  gender: 'masculine' | 'feminine' | null
  pronunciation: string
  tags: string[]
}

const Vocabulary = () => {
  const { state, dispatch } = useUserProgress()
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [userGuess, setUserGuess] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedDifficulty, setSelectedDifficulty] = useState('All')
  const [selectedChapter, setSelectedChapter] = useState('All')
  const [studyMode, setStudyMode] = useState<'all' | 'due' | 'new'>('all')
  const [startTime, setStartTime] = useState<number>(0)
  const [spacedRepetition] = useState(() => {
    // Initialize spaced repetition system
    const savedState = localStorage.getItem('italianVocabProgress')
    return new SpacedRepetitionSystem(savedState ? JSON.parse(savedState) : undefined)
  })

  // Get vocabulary words from imported data
  const vocabularyWords: VocabularyWord[] = flashcardsData.words as VocabularyWord[]

  // Get unique categories, difficulties, and chapters from data
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(vocabularyWords.map(word => word.category))]
    return ['All', ...uniqueCategories]
  }, [vocabularyWords])

  const difficulties = ['All', 'beginner', 'intermediate', 'advanced']

  const chapters = useMemo(() => {
    const uniqueChapters = [...new Set(vocabularyWords.map(word => word.chapter))]
    return ['All', ...uniqueChapters.sort((a, b) => a - b)]
  }, [vocabularyWords])

  // Filter words based on selections and study mode
  const filteredWords = useMemo(() => {
    let words = vocabularyWords.filter(word => {
      const categoryMatch = selectedCategory === 'All' || word.category === selectedCategory
      const difficultyMatch = selectedDifficulty === 'All' || word.difficulty === selectedDifficulty
      const chapterMatch = selectedChapter === 'All' || word.chapter === Number(selectedChapter)
      return categoryMatch && difficultyMatch && chapterMatch
    })

    // Apply study mode filtering
    const wordIds = words.map(word => word.id)

    if (studyMode === 'due') {
      const dueWordIds = spacedRepetition.getDueWords(wordIds)
      words = words.filter(word => dueWordIds.includes(word.id))
    } else if (studyMode === 'new') {
      words = words.filter(word => !spacedRepetition.getWordStats(word.id))
    }

    // Sort by spaced repetition priority
    const prioritizedIds = spacedRepetition.getPrioritizedWords(words.map(w => w.id))
    return prioritizedIds.map(id => words.find(w => w.id === id)!).filter(Boolean)
  }, [vocabularyWords, selectedCategory, selectedDifficulty, selectedChapter, studyMode, spacedRepetition])

  // Get current word from filtered list
  const currentWord = filteredWords[currentWordIndex] || filteredWords[0]

  const checkAnswer = () => {
    const correct = userGuess.toLowerCase().trim() === currentWord.english.toLowerCase()
    const responseTime = startTime > 0 ? Date.now() - startTime : undefined

    setIsCorrect(correct)
    setShowResult(true)

    // Record in spaced repetition system
    spacedRepetition.recordPractice(currentWord.id, correct, responseTime)

    // Save progress to localStorage
    localStorage.setItem('italianVocabProgress', JSON.stringify(spacedRepetition.exportState()))

    if (correct) {
      dispatch({ type: 'MASTER_VOCABULARY', word: currentWord.italian })
    }
  }

  const nextWord = () => {
    setCurrentWordIndex((prev) => (prev + 1) % filteredWords.length)
    setShowAnswer(false)
    setUserGuess('')
    setShowResult(false)
    setIsCorrect(false)
    setStartTime(Date.now())
  }

  // Track timing when showing a new word
  useEffect(() => {
    if (currentWord && !showAnswer && !showResult) {
      setStartTime(Date.now())
    }
  }, [currentWordIndex, currentWord, showAnswer, showResult])

  // Get spaced repetition statistics
  const overallStats = useMemo(() => {
    const allWordIds = vocabularyWords.map(word => word.id)
    return spacedRepetition.getOverallStats(allWordIds)
  }, [vocabularyWords, spacedRepetition])

  const flipCard = () => {
    setShowAnswer(!showAnswer)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-italian font-bold text-gray-900">
          Vocabulary Builder
        </h1>
        <p className="text-xl text-gray-600">
          Learn essential Italian words and phrases
        </p>
      </div>

      {/* Enhanced Progress Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Star className="text-yellow-600" size={20} />
            <span className="text-sm text-gray-600">Mastered</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {overallStats.masteredWords}
          </div>
          <div className="text-xs text-gray-500">Level 5 words</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Clock className="text-red-600" size={20} />
            <span className="text-sm text-gray-600">Due for Review</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {overallStats.dueWords}
          </div>
          <div className="text-xs text-gray-500">Ready to practice</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Brain className="text-purple-600" size={20} />
            <span className="text-sm text-gray-600">Progress</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {currentWordIndex + 1}/{filteredWords.length}
          </div>
          <div className="text-xs text-gray-500">Current session</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Trophy className="text-orange-600" size={20} />
            <span className="text-sm text-gray-600">Average Level</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {overallStats.averageLevel}
          </div>
          <div className="text-xs text-gray-500">Out of 5</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="text-blue-600" size={20} />
          <h3 className="text-lg font-semibold text-gray-900">Study Options</h3>
        </div>

        {/* Study Mode Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Study Mode</label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setStudyMode('all')
                setCurrentWordIndex(0)
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                studyMode === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Words ({vocabularyWords.length})
            </button>
            <button
              onClick={() => {
                setStudyMode('due')
                setCurrentWordIndex(0)
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                studyMode === 'due'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Due for Review ({overallStats.dueWords})
            </button>
            <button
              onClick={() => {
                setStudyMode('new')
                setCurrentWordIndex(0)
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                studyMode === 'new'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              New Words ({overallStats.newWords})
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Chapter</label>
            <select
              value={selectedChapter}
              onChange={(e) => {
                setSelectedChapter(e.target.value)
                setCurrentWordIndex(0)
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {chapters.map(chapter => (
                <option key={chapter} value={chapter}>
                  {chapter === 'All' ? 'All Chapters' : `Chapter ${chapter}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value)
                setCurrentWordIndex(0)
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => {
                setSelectedDifficulty(e.target.value)
                setCurrentWordIndex(0)
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {difficulties.map(difficulty => (
                <option key={difficulty} value={difficulty}>
                  {difficulty === 'All' ? 'All Levels' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Flashcard */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center space-y-6">
          {/* Category, Difficulty, Chapter, and Learning Progress */}
          <div className="flex justify-center flex-wrap gap-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              Chapter {currentWord.chapter}
            </span>
            <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
              {currentWord.category}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              currentWord.difficulty === 'beginner'
                ? 'bg-green-100 text-green-800'
                : currentWord.difficulty === 'intermediate'
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {currentWord.difficulty}
            </span>
            {currentWord.gender && (
              <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
                {currentWord.gender}
              </span>
            )}
            {(() => {
              const wordStats = spacedRepetition.getWordStats(currentWord.id)
              if (wordStats) {
                return (
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    wordStats.level >= 4
                      ? 'bg-green-100 text-green-800'
                      : wordStats.level >= 2
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-orange-100 text-orange-800'
                  }`}>
                    {getLevelDescription(wordStats.level)}
                  </span>
                )
              }
              return (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  New
                </span>
              )
            })()}
          </div>

          {/* Flashcard Content */}
          <div className="min-h-[200px] flex items-center justify-center">
            {!showAnswer ? (
              <div className="space-y-4">
                <h2 className="text-4xl font-italian font-bold text-gray-900">
                  {currentWord.italian}
                </h2>
                <p className="text-lg text-gray-600 italic">
                  [{currentWord.pronunciation}]
                </p>
                <p className="text-lg text-gray-600">
                  What does this word mean?
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="text-4xl font-italian font-bold text-gray-900">
                  {currentWord.english}
                </h2>
                <p className="text-lg text-gray-600 italic">
                  Pronunciation: [{currentWord.pronunciation}]
                </p>
                {currentWord.tags.length > 0 && (
                  <div className="flex justify-center flex-wrap gap-1 mt-2">
                    {currentWord.tags.map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={flipCard}
              className="btn-secondary flex items-center space-x-2"
            >
              <RotateCcw size={18} />
              <span>{showAnswer ? 'Show Italian' : 'Show English'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Practice Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">
          Practice: Translate "{currentWord.italian}"
        </h3>
        
        <div className="space-y-4">
          <input
            type="text"
            value={userGuess}
            onChange={(e) => setUserGuess(e.target.value)}
            className="input-field"
            placeholder="Enter the English translation..."
            disabled={showResult}
          />
          
          {!showResult ? (
            <button
              onClick={checkAnswer}
              className="btn-primary flex items-center space-x-2"
            >
              <span>Check Answer</span>
              <ArrowRight size={18} />
            </button>
          ) : (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg ${
                isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                <div className="flex items-center space-x-2">
                  {isCorrect ? <Check size={20} /> : <X size={20} />}
                  <span className="font-medium">
                    {isCorrect ? 'Correct!' : 'Incorrect!'}
                  </span>
                </div>
                {!isCorrect && (
                  <p className="mt-2">The correct answer is: {currentWord.english}</p>
                )}
              </div>
              
              <button
                onClick={nextWord}
                className="btn-primary flex items-center space-x-2"
              >
                <span>Next Word</span>
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Word List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          Filtered Words ({filteredWords.length} words)
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {filteredWords.map((word, index) => (
            <div
              key={word.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                index === currentWordIndex
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => {
                setCurrentWordIndex(index)
                setShowAnswer(false)
                setUserGuess('')
                setShowResult(false)
                setIsCorrect(false)
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="font-semibold text-gray-900">{word.italian}</div>
                  <div className="text-sm text-gray-600">{word.english}</div>
                  <div className="text-xs text-gray-500 italic mt-1">
                    [{word.pronunciation}]
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                    Ch. {word.chapter}
                  </span>
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                    {word.category}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    word.difficulty === 'beginner'
                      ? 'bg-green-100 text-green-800'
                      : word.difficulty === 'intermediate'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {word.difficulty}
                  </span>
                  {word.gender && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                      {word.gender.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Vocabulary 