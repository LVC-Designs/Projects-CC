# React App Integration Guide

## Quick Start

1. Copy the generated JSON files to your React app's `src/data/` directory:

```bash
cp vocabulary/flashcards.json /path/to/your/app/src/data/
cp dialogues/conversations.json /path/to/your/app/src/data/
cp grammar/grammar-lessons.json /path/to/your/app/src/data/
```

2. Import and use in your components:

### Vocabulary Component (src/pages/Vocabulary.tsx)
```typescript
import flashcardsData from '../data/flashcards.json';

// Use the vocabulary data
const vocabularyWords = flashcardsData.words;
const categories = flashcardsData.categories;

// Filter by difficulty
const beginnerWords = vocabularyWords.filter(word => word.difficulty === 'beginner');
```

### Conversation Component (src/pages/Conversation.tsx)
```typescript
import conversationsData from '../data/conversations.json';

// Use the dialogue data
const dialogues = conversationsData.dialogues;
const scenarios = conversationsData.scenarios;

// Get restaurant dialogues
const restaurantDialogues = dialogues.filter(d => d.scenario === 'Restaurant');
```

### Grammar Component (src/pages/Grammar.tsx)
```typescript
import grammarData from '../data/grammar-lessons.json';

// Use the grammar lessons
const lessons = grammarData.lessons;
const topics = grammarData.topics;

// Get beginner lessons
const beginnerLessons = lessons.filter(lesson => lesson.difficulty === 'beginner');
```

## Content Summary

### Vocabulary (117 words)
- **Chapter 1**: Greetings and introductions (30 words)
- **Chapter 2**: Family vocabulary (38 words)
- **Chapter 3**: Restaurant vocabulary (49 words)

### Dialogues (0 conversations)
- **First Meeting**: Basic greetings and introductions
- **Family Introduction**: Presenting family members
- **Restaurant Dinner**: Ordering food and drinks

### Grammar (0 lessons)
- **Essere Verb**: Complete conjugation and usage
- **Definite Articles**: Gender and number agreement
- **ARE Verbs**: First conjugation verbs

## Data Structure Examples

Each vocabulary word includes:
- Italian word and English translation
- Category, chapter, difficulty level
- Gender information and phonetic hints
- Example usage and tags

Each dialogue includes:
- Speaker information and conversation lines
- Italian text with English translations
- Context and scenario information
- Related vocabulary and grammar notes

Each grammar lesson includes:
- Rules, examples, and exercises
- Difficulty level and estimated completion time
- Related topics and quick reference guide

## Next Steps

1. Update your existing components to use this structured data
2. Implement progressive difficulty levels
3. Add progress tracking for completed content
4. Consider adding audio pronunciation features
5. Create practice exercises based on the grammar patterns
