import { Link } from 'react-router-dom'
import { BookOpen, GraduationCap, MessageSquare, Target, Trophy, Play, Star, HelpCircle } from 'lucide-react'
import { useUserProgress } from '../contexts/UserProgressContext'

const Home = () => {
  const { state } = useUserProgress()

  const courseModules = [
    {
      title: 'Tutorial',
      description: 'Learn the fundamentals of Italian verb conjugation',
      icon: HelpCircle,
      path: '/tutorial',
      color: 'from-indigo-500 to-indigo-600',
      lessons: 1
    },
    {
      title: 'Verb Conjugation',
      description: 'Master regular and irregular Italian verbs',
      icon: BookOpen,
      path: '/verbs',
      color: 'from-blue-500 to-blue-600',
      lessons: 12
    },
    {
      title: 'Vocabulary Builder',
      description: 'Learn essential Italian words and phrases',
      icon: GraduationCap,
      path: '/vocabulary',
      color: 'from-green-500 to-green-600',
      lessons: 20
    },
    {
      title: 'Grammar Rules',
      description: 'Understand Italian grammar structure',
      icon: Target,
      path: '/grammar',
      color: 'from-purple-500 to-purple-600',
      lessons: 15
    },
    {
      title: 'Conversation Practice',
      description: 'Practice speaking and listening',
      icon: MessageSquare,
      path: '/conversation',
      color: 'from-orange-500 to-orange-600',
      lessons: 8
    }
  ]

  const quickStats = [
    { label: 'Total Points', value: state.progress.totalPoints, icon: Trophy },
    { label: 'Day Streak', value: state.progress.streak, icon: Star },
    { label: 'Lessons Completed', value: state.progress.completedLessons.length, icon: Play },
    { label: 'Current Level', value: state.progress.currentLevel, icon: GraduationCap }
  ]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-italian font-bold text-gray-900">
            Benvenuto!
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Welcome to your Italian learning journey. Start with the basics and work your way to fluency.
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center gap-4">
          {quickStats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={index} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-2">
                  <Icon className="text-primary-600" size={20} />
                  <span className="text-sm text-gray-600">{stat.label}</span>
                </div>
                <div className="text-2xl font-bold text-gray-900 mt-1">
                  {stat.value}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Course Modules */}
      <div className="space-y-6">
        <h2 className="text-3xl font-italian font-semibold text-gray-900 text-center">
          Your Learning Path
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courseModules.map((module, index) => {
            const Icon = module.icon
            return (
              <Link
                key={index}
                to={module.path}
                className="group block"
              >
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 group-hover:scale-105">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${module.color}`}>
                      <Icon className="text-white" size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                        {module.title}
                      </h3>
                      <p className="text-gray-600 mt-2">
                        {module.description}
                      </p>
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-sm text-gray-500">
                          {module.lessons} lessons
                        </span>
                        <span className="text-primary-600 font-medium">
                          Start Learning →
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Daily Challenge */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-8 text-white">
        <div className="text-center space-y-4">
          <h3 className="text-2xl font-italian font-semibold">
            Daily Challenge
          </h3>
          <p className="text-primary-100">
            Complete today's challenge to maintain your streak and earn bonus points!
          </p>
          <button className="bg-white text-primary-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors">
            Start Challenge
          </button>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-2xl font-italian font-semibold text-gray-900 mb-4">
          Your Progress
        </h3>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">
              {Math.round((state.progress.completedLessons.length / 56) * 100)}%
            </div>
            <div className="text-sm text-gray-600">Course Complete</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {state.progress.vocabularyMastered.length}
            </div>
            <div className="text-sm text-gray-600">Words Mastered</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">
              {state.progress.grammarPoints.length}
            </div>
            <div className="text-sm text-gray-600">Grammar Points</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">
              {state.progress.verbConjugations.length}
            </div>
            <div className="text-sm text-gray-600">Verbs Learned</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home 