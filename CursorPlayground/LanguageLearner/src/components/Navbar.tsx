import { Link, useLocation } from 'react-router-dom'
import { BookOpen, GraduationCap, MessageSquare, Target, Trophy, Home, HelpCircle } from 'lucide-react'
import { useUserProgress } from '../contexts/UserProgressContext'

const Navbar = () => {
  const location = useLocation()
  const { state } = useUserProgress()

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/tutorial', label: 'Tutorial', icon: HelpCircle },
    { path: '/verbs', label: 'Verbs', icon: BookOpen },
    { path: '/vocabulary', label: 'Vocabulary', icon: GraduationCap },
    { path: '/grammar', label: 'Grammar', icon: Target },
    { path: '/conversation', label: 'Conversation', icon: MessageSquare },
    { path: '/progress', label: 'Progress', icon: Trophy },
  ]

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-italian-green to-italian-red rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">IT</span>
              </div>
              <span className="font-italian text-xl font-semibold text-gray-900">
                Impara Italiano
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={18} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-600">
              <span className="font-medium">{state.progress.totalPoints}</span>
              <span>points</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="font-medium">{state.progress.streak}</span>
              <span>day streak</span>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden py-4 border-t border-gray-200">
          <div className="grid grid-cols-4 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center space-y-1 p-3 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-xs font-medium">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar 