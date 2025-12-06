import { Trophy, Star, Target, TrendingUp, Calendar, Award, BookOpen, MessageSquare } from 'lucide-react'
import { useUserProgress } from '../contexts/UserProgressContext'

const Progress = () => {
  const { state } = useUserProgress()

  const achievements = [
    {
      title: 'First Steps',
      description: 'Complete your first lesson',
      icon: Star,
      unlocked: state.progress.completedLessons.length > 0,
      color: 'text-yellow-600'
    },
    {
      title: 'Vocabulary Master',
      description: 'Learn 10 vocabulary words',
      icon: BookOpen,
      unlocked: state.progress.vocabularyMastered.length >= 10,
      color: 'text-blue-600'
    },
    {
      title: 'Grammar Expert',
      description: 'Complete 5 grammar lessons',
      icon: Target,
      unlocked: state.progress.grammarPoints.length >= 5,
      color: 'text-purple-600'
    },
    {
      title: 'Conversation Starter',
      description: 'Complete 3 conversation scenarios',
      icon: MessageSquare,
      unlocked: state.progress.completedLessons.filter(l => l.startsWith('conversation-')).length >= 3,
      color: 'text-green-600'
    },
    {
      title: 'Verb Conjugator',
      description: 'Master 5 verb conjugations',
      icon: TrendingUp,
      unlocked: state.progress.verbConjugations.length >= 5,
      color: 'text-orange-600'
    },
    {
      title: 'Point Collector',
      description: 'Earn 100 points',
      icon: Trophy,
      unlocked: state.progress.totalPoints >= 100,
      color: 'text-red-600'
    }
  ]

  const getLevelProgress = () => {
    const totalLessons = 55 // Total lessons in the course
    const completed = state.progress.completedLessons.length
    return Math.round((completed / totalLessons) * 100)
  }

  const getNextLevel = () => {
    const currentLevel = state.progress.currentLevel
    if (currentLevel === 'beginner') return 'intermediate'
    if (currentLevel === 'intermediate') return 'advanced'
    return 'fluent'
  }

  const getLevelRequirements = () => {
    const currentLevel = state.progress.currentLevel
    if (currentLevel === 'beginner') return { lessons: 20, points: 200 }
    if (currentLevel === 'intermediate') return { lessons: 40, points: 500 }
    return { lessons: 55, points: 1000 }
  }

  const levelReqs = getLevelRequirements()

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-italian font-bold text-gray-900">
          Your Progress
        </h1>
        <p className="text-xl text-gray-600">
          Track your learning journey and celebrate your achievements
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <Trophy className="text-primary-600" size={24} />
            <div>
              <div className="text-2xl font-bold text-gray-900">{state.progress.totalPoints}</div>
              <div className="text-sm text-gray-600">Total Points</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <Star className="text-yellow-600" size={24} />
            <div>
              <div className="text-2xl font-bold text-gray-900">{state.progress.streak}</div>
              <div className="text-sm text-gray-600">Day Streak</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <Target className="text-green-600" size={24} />
            <div>
              <div className="text-2xl font-bold text-gray-900">{state.progress.completedLessons.length}</div>
              <div className="text-sm text-gray-600">Lessons Completed</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <TrendingUp className="text-purple-600" size={24} />
            <div>
              <div className="text-2xl font-bold text-gray-900">{getLevelProgress()}%</div>
              <div className="text-sm text-gray-600">Course Complete</div>
            </div>
          </div>
        </div>
      </div>

      {/* Current Level */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Current Level</h2>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 capitalize">
                {state.progress.currentLevel}
              </h3>
              <p className="text-gray-600">
                {state.progress.currentLevel === 'beginner' && 'Starting your Italian journey'}
                {state.progress.currentLevel === 'intermediate' && 'Building your Italian skills'}
                {state.progress.currentLevel === 'advanced' && 'Mastering Italian fluency'}
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary-600 capitalize">
                {state.progress.currentLevel}
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>Progress to next level</span>
              <span>{getLevelProgress()}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${getLevelProgress()}%` }}
              ></div>
            </div>
          </div>
          
          {state.progress.currentLevel !== 'fluent' && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Next Level: {getNextLevel()}</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <div>Complete {levelReqs.lessons} lessons</div>
                <div>Earn {levelReqs.points} points</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Learning Categories</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <BookOpen className="text-blue-600" size={20} />
                <span className="font-medium">Vocabulary</span>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">{state.progress.vocabularyMastered.length}</div>
                <div className="text-sm text-gray-600">words mastered</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Target className="text-purple-600" size={20} />
                <span className="font-medium">Grammar</span>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">{state.progress.grammarPoints.length}</div>
                <div className="text-sm text-gray-600">points learned</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <TrendingUp className="text-orange-600" size={20} />
                <span className="font-medium">Verbs</span>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">{state.progress.verbConjugations.length}</div>
                <div className="text-sm text-gray-600">verbs conjugated</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <MessageSquare className="text-green-600" size={20} />
                <span className="font-medium">Conversations</span>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">
                  {state.progress.completedLessons.filter(l => l.startsWith('conversation-')).length}
                </div>
                <div className="text-sm text-gray-600">scenarios completed</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {state.progress.completedLessons.slice(-5).reverse().map((lesson, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">
                    {lesson.replace('conversation-', '').replace('-', ' ')}
                  </div>
                  <div className="text-sm text-gray-600">Completed</div>
                </div>
              </div>
            ))}
            {state.progress.completedLessons.length === 0 && (
              <div className="text-gray-500 text-center py-4">
                No lessons completed yet. Start learning!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Achievements</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((achievement, index) => {
            const Icon = achievement.icon
            return (
              <div
                key={index}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  achievement.unlocked
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon 
                    className={`${achievement.unlocked ? achievement.color : 'text-gray-400'}`} 
                    size={24} 
                  />
                  <div className="flex-1">
                    <h4 className={`font-semibold ${
                      achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {achievement.title}
                    </h4>
                    <p className={`text-sm ${
                      achievement.unlocked ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      {achievement.description}
                    </p>
                  </div>
                  {achievement.unlocked && (
                    <Award className="text-yellow-600" size={20} />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Study Streak */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold mb-2">Keep Your Streak Alive!</h3>
            <p className="text-primary-100">
              You've been studying for {state.progress.streak} days. Don't break the chain!
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{state.progress.streak}</div>
            <div className="text-primary-100">day streak</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Progress 