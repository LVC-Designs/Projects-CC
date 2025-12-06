import React, { createContext, useContext, useReducer, ReactNode } from 'react'

interface UserProgress {
  completedLessons: string[]
  vocabularyMastered: string[]
  grammarPoints: string[]
  verbConjugations: string[]
  currentLevel: 'beginner' | 'intermediate' | 'advanced'
  totalPoints: number
  streak: number
}

interface UserProgressState {
  progress: UserProgress
}

type UserProgressAction =
  | { type: 'COMPLETE_LESSON'; lessonId: string }
  | { type: 'MASTER_VOCABULARY'; word: string }
  | { type: 'LEARN_GRAMMAR'; grammarPoint: string }
  | { type: 'CONJUGATE_VERB'; verb: string }
  | { type: 'ADD_POINTS'; points: number }
  | { type: 'UPDATE_STREAK'; streak: number }
  | { type: 'LEVEL_UP'; level: UserProgress['currentLevel'] }

const initialState: UserProgressState = {
  progress: {
    completedLessons: [],
    vocabularyMastered: [],
    grammarPoints: [],
    verbConjugations: [],
    currentLevel: 'beginner',
    totalPoints: 0,
    streak: 0
  }
}

function userProgressReducer(state: UserProgressState, action: UserProgressAction): UserProgressState {
  switch (action.type) {
    case 'COMPLETE_LESSON':
      return {
        ...state,
        progress: {
          ...state.progress,
          completedLessons: [...state.progress.completedLessons, action.lessonId],
          totalPoints: state.progress.totalPoints + 10
        }
      }
    case 'MASTER_VOCABULARY':
      return {
        ...state,
        progress: {
          ...state.progress,
          vocabularyMastered: [...state.progress.vocabularyMastered, action.word],
          totalPoints: state.progress.totalPoints + 5
        }
      }
    case 'LEARN_GRAMMAR':
      return {
        ...state,
        progress: {
          ...state.progress,
          grammarPoints: [...state.progress.grammarPoints, action.grammarPoint],
          totalPoints: state.progress.totalPoints + 8
        }
      }
    case 'CONJUGATE_VERB':
      return {
        ...state,
        progress: {
          ...state.progress,
          verbConjugations: [...state.progress.verbConjugations, action.verb],
          totalPoints: state.progress.totalPoints + 7
        }
      }
    case 'ADD_POINTS':
      return {
        ...state,
        progress: {
          ...state.progress,
          totalPoints: state.progress.totalPoints + action.points
        }
      }
    case 'UPDATE_STREAK':
      return {
        ...state,
        progress: {
          ...state.progress,
          streak: action.streak
        }
      }
    case 'LEVEL_UP':
      return {
        ...state,
        progress: {
          ...state.progress,
          currentLevel: action.level
        }
      }
    default:
      return state
  }
}

interface UserProgressContextType {
  state: UserProgressState
  dispatch: React.Dispatch<UserProgressAction>
}

const UserProgressContext = createContext<UserProgressContextType | undefined>(undefined)

export function UserProgressProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(userProgressReducer, initialState)

  return (
    <UserProgressContext.Provider value={{ state, dispatch }}>
      {children}
    </UserProgressContext.Provider>
  )
}

export function useUserProgress() {
  const context = useContext(UserProgressContext)
  if (context === undefined) {
    throw new Error('useUserProgress must be used within a UserProgressProvider')
  }
  return context
} 