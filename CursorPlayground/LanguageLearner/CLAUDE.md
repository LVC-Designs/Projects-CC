# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Structure

This is a multi-project repository containing language learning applications:

- **LanguageLearner/**: Italian language learning React app (primary project)
- **NewTing/**: Empty directory for future projects
- **.dist/**: Distribution/build artifacts

## Primary Project: LanguageLearner (Italian Learning App)

### Development Commands

```bash
cd LanguageLearner
npm install          # Install dependencies
npm run dev          # Start development server (runs on http://localhost:3000)
npm run build        # Build for production
npm run preview      # Preview production build
npm start            # Alternative dev server command
```

### Technology Stack

- **React 18** with TypeScript
- **Vite** for build tooling and dev server
- **Tailwind CSS** for styling
- **React Router DOM** for routing
- **Framer Motion** for animations
- **Lucide React** for icons

### Architecture Overview

#### Core Application Structure

- **App.tsx**: Main application component with routing setup
- **main.tsx**: Application entry point
- **index.css**: Global styles with Tailwind imports

#### State Management

- **UserProgressContext**: Global state management using React Context + useReducer
  - Tracks user progress, points, achievements, and learning streaks
  - Actions: COMPLETE_LESSON, MASTER_VOCABULARY, LEARN_GRAMMAR, CONJUGATE_VERB, ADD_POINTS, UPDATE_STREAK, LEVEL_UP
  - Point system: Lessons (10pts), Grammar (8pts), Verbs (7pts), Vocabulary (5pts)

#### Page Components (src/pages/)

- **Home.tsx**: Landing page and navigation hub
- **Tutorial.tsx**: Introduction and onboarding
- **VerbConjugation.tsx**: Italian verb conjugation practice
- **Vocabulary.tsx**: Flashcard-style vocabulary learning
- **Grammar.tsx**: Grammar lessons and exercises
- **Conversation.tsx**: Dialogue practice scenarios
- **Progress.tsx**: User statistics and achievements

#### Shared Components

- **Navbar.tsx**: Main navigation component

### Learning Content Structure

The app follows a structured learning path:

1. **Verb Conjugation**: Present, Imperfect, Future, Conditional tenses
2. **Vocabulary**: Categorized by themes (Home, Food, Travel, etc.)
3. **Grammar**: Articles, gender agreement, sentence structure
4. **Conversation**: Real-world scenarios (restaurant, travel, etc.)

### Development Notes

- TypeScript is configured with strict mode enabled
- All source code is in the `src/` directory
- Uses functional components with React hooks
- State management through Context API with reducer pattern
- Responsive design with Tailwind CSS utilities
- Development server auto-opens browser on port 3000

### Key Configuration Files

- **vite.config.ts**: Vite configuration (React plugin, dev server on port 3000)
- **tsconfig.json**: TypeScript configuration with strict rules
- **tailwind.config.js**: Tailwind CSS configuration
- **postcss.config.js**: PostCSS setup for Tailwind
