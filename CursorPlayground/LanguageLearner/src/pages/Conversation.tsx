import { useState, useMemo } from 'react'
import { MessageSquare, Play, Pause, Volume2, ArrowRight, BookOpen, Target, Trophy, Filter } from 'lucide-react'
import { useUserProgress } from '../contexts/UserProgressContext'
import conversationsData from '../data/conversations.json'

interface DialogueLine {
  id: string
  lineNumber: number
  speaker: string
  italian: string
  english: string
  pronunciation?: string
}

interface Dialogue {
  id: string
  title: string
  scenario: string
  chapter: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  context: string
  speakers: string[]
  lines: DialogueLine[]
  vocabulary: { italian: string; english: string }[]
  grammarPoints: string[]
  tags: string[]
}

const Conversation = () => {
  const { state, dispatch } = useUserProgress()
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0)
  const [currentLineIndex, setCurrentLineIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showTranslation, setShowTranslation] = useState(false)
  const [selectedDifficulty, setSelectedDifficulty] = useState('All')
  const [selectedChapter, setSelectedChapter] = useState('All')

  // Get dialogues from imported data
  const allDialogues: Dialogue[] = conversationsData.dialogues as Dialogue[]

  // Get unique difficulties and chapters
  const difficulties = ['All', 'beginner', 'intermediate', 'advanced']
  const chapters = useMemo(() => {
    const uniqueChapters = [...new Set(allDialogues.map(dialogue => dialogue.chapter))]
    return ['All', ...uniqueChapters.sort((a, b) => a - b)]
  }, [allDialogues])

  // Filter dialogues based on selections
  const filteredDialogues = useMemo(() => {
    return allDialogues.filter(dialogue => {
      const difficultyMatch = selectedDifficulty === 'All' || dialogue.difficulty === selectedDifficulty
      const chapterMatch = selectedChapter === 'All' || dialogue.chapter === Number(selectedChapter)
      return difficultyMatch && chapterMatch
    })
  }, [allDialogues, selectedDifficulty, selectedChapter])

  const currentScenario = filteredDialogues[currentScenarioIndex] || filteredDialogues[0]
  const currentLine = currentScenario?.lines[currentLineIndex]

  const nextLine = () => {
    if (currentScenario && currentLineIndex < currentScenario.lines.length - 1) {
      setCurrentLineIndex(currentLineIndex + 1)
      setShowTranslation(false)
    }
  }

  const previousLine = () => {
    if (currentLineIndex > 0) {
      setCurrentLineIndex(currentLineIndex - 1)
      setShowTranslation(false)
    }
  }

  const togglePlayback = () => {
    setIsPlaying(!isPlaying)
  }

  const completeScenario = () => {
    if (currentScenario) {
      dispatch({ type: 'COMPLETE_LESSON', lessonId: currentScenario.id })
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-italian font-bold text-gray-900">
          Conversation Practice
        </h1>
        <p className="text-xl text-gray-600">
          Practice speaking and listening with realistic dialogues
        </p>
      </div>

      {/* Progress Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <BookOpen className="text-blue-600" size={20} />
            <span className="text-sm text-gray-600">Scenarios Completed</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {state.progress.completedLessons.filter(l => l.startsWith('conversation-')).length}
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-2">
            <Target className="text-green-600" size={20} />
            <span className="text-sm text-gray-600">Current Scenario</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {currentScenarioIndex + 1}/{filteredDialogues.length}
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
          <h3 className="text-lg font-semibold text-gray-900">Filter Conversations</h3>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Chapter</label>
            <select
              value={selectedChapter}
              onChange={(e) => {
                setSelectedChapter(e.target.value)
                setCurrentScenarioIndex(0)
                setCurrentLineIndex(0)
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => {
                setSelectedDifficulty(e.target.value)
                setCurrentScenarioIndex(0)
                setCurrentLineIndex(0)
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

      {/* Scenario Selection */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          Choose a Scenario ({filteredDialogues.length} available)
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {filteredDialogues.map((scenario, index) => (
            <div
              key={scenario.id}
              className={`p-6 rounded-lg border-2 cursor-pointer transition-colors ${
                index === currentScenarioIndex
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => {
                setCurrentScenarioIndex(index)
                setCurrentLineIndex(0)
                setShowTranslation(false)
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                      Chapter {scenario.chapter}
                    </span>
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                      {scenario.scenario}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">{scenario.title}</h3>
                  <p className="text-gray-600 mt-2">{scenario.context}</p>
                  <div className="mt-2 text-sm text-gray-500">
                    {scenario.lines.length} lines • {scenario.speakers.join(', ')}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  scenario.difficulty === 'beginner'
                    ? 'bg-green-100 text-green-800'
                    : scenario.difficulty === 'intermediate'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {scenario.difficulty}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dialogue Practice */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center space-y-6">
          <h3 className="text-2xl font-semibold text-gray-900">
            {currentScenario.title}
          </h3>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: currentScenario ? `${((currentLineIndex + 1) / currentScenario.lines.length) * 100}%` : '0%' }}
            ></div>
          </div>

          <div className="text-sm text-gray-600">
            {currentScenario ? `${currentLineIndex + 1} of ${currentScenario.lines.length} lines` : 'No dialogue available'}
          </div>
        </div>

        {/* Current Dialogue Line */}
        {currentLine && (
          <div className="mt-8 space-y-6">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center space-x-4">
                <div className={`px-4 py-2 rounded-lg font-medium ${
                  currentLine.speaker.toLowerCase().includes('marco') || currentLine.speaker.toLowerCase().includes('sofia')
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {currentLine.speaker}
                </div>
                <button
                  onClick={togglePlayback}
                  className="p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>
              </div>

              <div className="space-y-4">
                <div className="text-2xl font-italian text-gray-900">
                  {currentLine.italian}
                </div>

                {currentLine.pronunciation && (
                  <div className="text-lg text-gray-500 italic">
                    [{currentLine.pronunciation}]
                  </div>
                )}

                <button
                  onClick={() => setShowTranslation(!showTranslation)}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  {showTranslation ? 'Hide Translation' : 'Show Translation'}
                </button>

                {showTranslation && (
                  <div className="text-lg text-gray-600 italic">
                    {currentLine.english}
                  </div>
                )}
              </div>
            </div>

          {/* Navigation */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={previousLine}
              disabled={currentLineIndex === 0}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {currentScenario && currentLineIndex === currentScenario.lines.length - 1 ? (
              <button
                onClick={completeScenario}
                className="btn-primary flex items-center space-x-2"
              >
                <span>Complete Scenario</span>
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                onClick={nextLine}
                className="btn-primary flex items-center space-x-2"
              >
                <span>Next Line</span>
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Vocabulary */}
      {currentScenario && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Key Vocabulary</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {currentScenario.vocabulary.map((word, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="font-semibold text-gray-900">{word.italian}</div>
                <div className="text-gray-600">{word.english}</div>
              </div>
            ))}
          </div>

          {/* Grammar Points */}
          {currentScenario.grammarPoints.length > 0 && (
            <div className="mt-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Grammar Focus</h4>
              <div className="flex flex-wrap gap-2">
                {currentScenario.grammarPoints.map((point, index) => (
                  <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                    {point}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {currentScenario.tags.length > 0 && (
            <div className="mt-4">
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Tags</h4>
              <div className="flex flex-wrap gap-2">
                {currentScenario.tags.map((tag, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Practice Tips */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-6 text-white">
        <h3 className="text-xl font-semibold mb-4">Practice Tips</h3>
        <ul className="space-y-2 text-primary-100">
          <li>• Listen to the pronunciation and repeat out loud</li>
          <li>• Practice the dialogue with a partner if possible</li>
          <li>• Try to use the vocabulary in your own sentences</li>
          <li>• Don't worry about making mistakes - practice makes perfect!</li>
        </ul>
      </div>
    </div>
    </div>
  )
}

export default Conversation 