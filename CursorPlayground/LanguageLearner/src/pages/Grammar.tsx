import { useState, useMemo } from 'react'
import { Check, X, ArrowRight, BookOpen, Target, Trophy, Filter, Clock } from 'lucide-react'
import { useUserProgress } from '../contexts/UserProgressContext'
import grammarData from '../data/grammar-lessons.json'

interface GrammarExample {
  italian: string
  english: string
  grammarFocus?: string[]
}

interface GrammarRule {
  id: string
  title: string
  explanation: string
  examples: GrammarExample[]
}

interface Exercise {
  id: string
  type: string
  instruction: string
  content: any
}

interface GrammarLesson {
  id: string
  title: string
  topic: string
  chapter: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  overview: string
  rules: GrammarRule[]
  examples: GrammarExample[]
  exercises: Exercise[]
  quickReference: {
    keyRules: string[]
    commonExamples: string[]
    keyVocabulary: string[]
  }
  tags: string[]
  estimatedTime: number
}

const Grammar = () => {
  const { state, dispatch } = useUserProgress()
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0)
  const [showLesson, setShowLesson] = useState(false)
  const [selectedDifficulty, setSelectedDifficulty] = useState('All')
  const [selectedChapter, setSelectedChapter] = useState('All')
  const [selectedTopic, setSelectedTopic] = useState('All')

  // Get grammar lessons from imported data
  const allLessons: GrammarLesson[] = grammarData.lessons as GrammarLesson[]

  // Get unique values for filters
  const difficulties = ['All', 'beginner', 'intermediate', 'advanced']
  const chapters = useMemo(() => {
    const uniqueChapters = [...new Set(allLessons.map(lesson => lesson.chapter))]
    return ['All', ...uniqueChapters.sort((a, b) => a - b)]
  }, [allLessons])

  const topics = useMemo(() => {
    const uniqueTopics = [...new Set(allLessons.map(lesson => lesson.topic))]
    return ['All', ...uniqueTopics]
  }, [allLessons])

  // Filter lessons based on selections
  const filteredLessons = useMemo(() => {
    return allLessons.filter(lesson => {
      const difficultyMatch = selectedDifficulty === 'All' || lesson.difficulty === selectedDifficulty
      const chapterMatch = selectedChapter === 'All' || lesson.chapter === Number(selectedChapter)
      const topicMatch = selectedTopic === 'All' || lesson.topic === selectedTopic
      return difficultyMatch && chapterMatch && topicMatch
    })
  }, [allLessons, selectedDifficulty, selectedChapter, selectedTopic])

  const currentLesson = filteredLessons[currentLessonIndex] || filteredLessons[0]

  const completeLesson = () => {
    dispatch({ type: 'LEARN_GRAMMAR', grammarPoint: currentLesson.title })
    nextLesson()
  }

  const nextLesson = () => {
    setCurrentLessonIndex((prev) => (prev + 1) % filteredLessons.length)
    setShowLesson(false)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-italian font-bold text-gray-900">
          Grammar Rules
        </h1>
        <p className="text-xl text-gray-600">
          Master Italian grammar structure and rules
        </p>
      </div>

      {/* Progress Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <BookOpen className="text-blue-600" size={20} />
            <span className="text-sm text-gray-600">Grammar Points</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {state.progress.grammarPoints.length}
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Target className="text-green-600" size={20} />
            <span className="text-sm text-gray-600">Current Lesson</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {currentLessonIndex + 1}/{filteredLessons.length}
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

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="text-blue-600" size={20} />
          <h3 className="text-lg font-semibold text-gray-900">Filter Grammar Lessons</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Chapter</label>
            <select
              value={selectedChapter}
              onChange={(e) => {
                setSelectedChapter(e.target.value)
                setCurrentLessonIndex(0)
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Topic</label>
            <select
              value={selectedTopic}
              onChange={(e) => {
                setSelectedTopic(e.target.value)
                setCurrentLessonIndex(0)
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {topics.map(topic => (
                <option key={topic} value={topic}>{topic}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => {
                setSelectedDifficulty(e.target.value)
                setCurrentLessonIndex(0)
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

      {!showLesson ? (
        /* Lesson List */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">
            Available Lessons ({filteredLessons.length} lessons)
          </h2>
          <div className="space-y-4">
            {filteredLessons.map((lesson, index) => (
              <div
                key={index}
                className={`p-6 rounded-lg border-2 cursor-pointer transition-colors ${
                  index === currentLessonIndex
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => {
                  setCurrentLessonIndex(index)
                  setShowLesson(true)
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900">{lesson.title}</h3>
                    <p className="text-gray-600 mt-2">{lesson.overview}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      lesson.difficulty === 'beginner' 
                        ? 'bg-green-100 text-green-800'
                        : lesson.difficulty === 'intermediate'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {lesson.difficulty}
                    </span>
                    <ArrowRight className="text-gray-400" size={20} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Lesson Content */
        <div className="space-y-6">
          {/* Lesson Header */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-900">{currentLesson.title}</h2>
              <button
                onClick={() => setShowLesson(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ← Back to Lessons
              </button>
            </div>
            <p className="text-gray-600">{currentLesson.overview}</p>
          </div>

          {/* Grammar Rules */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Grammar Rules</h3>
            <div className="space-y-4">
              {currentLesson.rules.map((rule, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">{rule.title}</h4>
                  <p className="text-gray-700">{rule.explanation}</p>
                </div>
              ))}
            </div>

            <h4 className="text-lg font-semibold text-gray-900 mb-3 mt-6">Examples</h4>
            <div className="space-y-2">
              {currentLesson.examples.map((example, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium text-gray-900">{example.italian}</div>
                  <div className="text-gray-600 italic">{example.english}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Exercises */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Practice Exercises</h3>

            <div className="space-y-6">
              {currentLesson.exercises.map((exercise, index) => (
                <div key={index} className="space-y-3">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                        {exercise.type}
                      </span>
                    </div>
                    <h4 className="font-medium text-gray-900 mb-2">{exercise.instruction}</h4>
                    {exercise.content.sentence && (
                      <p className="text-gray-700">
                        <strong>Complete:</strong> {exercise.content.sentence}
                      </p>
                    )}
                    {exercise.content.english && (
                      <p className="text-gray-700">
                        <strong>Translate:</strong> {exercise.content.english}
                      </p>
                    )}
                    {exercise.content.italian && (
                      <p className="text-green-700 mt-2">
                        <strong>Answer:</strong> {exercise.content.italian}
                      </p>
                    )}
                    {exercise.content.answer && (
                      <p className="text-green-700 mt-2">
                        <strong>Answer:</strong> {exercise.content.answer}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 mt-6">
              <button
                onClick={nextLesson}
                className="btn-primary flex items-center space-x-2"
              >
                <span>Next Lesson</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Grammar 