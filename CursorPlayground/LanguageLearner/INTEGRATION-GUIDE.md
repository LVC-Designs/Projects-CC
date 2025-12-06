# React App Integration Guide

## 🚀 Quick Setup

1. **Copy the JSON files** to your React app:
```bash
cp flashcards.json /path/to/your/app/src/data/
cp conversations.json /path/to/your/app/src/data/
cp grammar-lessons.json /path/to/your/app/src/data/
```

2. **Import in your components**:

### Vocabulary Component (`src/pages/Vocabulary.tsx`)
```typescript
import flashcardsData from '../data/flashcards.json';

function Vocabulary() {
  const { words, categories } = flashcardsData;

  // Filter by chapter
  const chapter1Words = words.filter(word => word.chapter === 1);

  // Filter by difficulty
  const beginnerWords = words.filter(word => word.difficulty === 'beginner');

  // Get words by category
  const familyWords = words.filter(word => word.category === 'Family');

  return (
    <div>
      {words.map(word => (
        <div key={word.id} className="flashcard">
          <h3>{word.italian}</h3>
          <p>{word.english}</p>
          <span>{word.pronunciation}</span>
        </div>
      ))}
    </div>
  );
}
```

### Conversation Component (`src/pages/Conversation.tsx`)
```typescript
import conversationsData from '../data/conversations.json';

function Conversation() {
  const { dialogues, scenarios } = conversationsData;

  // Get dialogues by scenario
  const restaurantDialogues = dialogues.filter(d => d.scenario === 'Restaurant Dinner');

  return (
    <div>
      {dialogues.map(dialogue => (
        <div key={dialogue.id} className="dialogue">
          <h3>{dialogue.title}</h3>
          <p>{dialogue.context}</p>
          {dialogue.lines.map(line => (
            <div key={line.id} className="dialogue-line">
              <strong>{line.speaker}:</strong> {line.italian}
              <br />
              <em>({line.english})</em>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
```

### Grammar Component (`src/pages/Grammar.tsx`)
```typescript
import grammarData from '../data/grammar-lessons.json';

function Grammar() {
  const { lessons, topics } = grammarData;

  // Filter by difficulty
  const beginnerLessons = lessons.filter(lesson => lesson.difficulty === 'beginner');

  return (
    <div>
      {lessons.map(lesson => (
        <div key={lesson.id} className="grammar-lesson">
          <h2>{lesson.title}</h2>
          <p>{lesson.overview}</p>

          <h3>Rules:</h3>
          {lesson.rules.map(rule => (
            <div key={rule.id}>
              <h4>{rule.title}</h4>
              <p>{rule.explanation}</p>
            </div>
          ))}

          <h3>Examples:</h3>
          {lesson.examples.map((example, idx) => (
            <div key={idx}>
              <strong>{example.italian}</strong> - {example.english}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
```

## 📊 Content Summary

### Vocabulary (117 words)
- **Chapter 1 - Greetings**: 13 words (basic greetings, introductions)
- **Chapter 2 - Family**: 13 words (family members, relationships)
- **Chapter 3 - Restaurant**: 16 words (dining, food, ordering)

### Dialogues (3 conversations)
- **First Meeting**: Basic formal introduction
- **Family Introduction**: Presenting family members
- **Restaurant Dinner**: Ordering food and drinks

### Grammar (3 lessons)
- **Essere Verb**: Irregular 'to be' conjugation
- **Definite Articles**: Gender and number agreement
- **ARE Verbs**: Regular first conjugation verbs

## 🎯 Implementation Tips

1. **Progressive Difficulty**: Start with Chapter 1 content and unlock chapters based on progress
2. **Spaced Repetition**: Use the `lastReviewed` and `masteryLevel` fields for vocabulary practice
3. **Interactive Practice**: Convert exercises into interactive components
4. **Audio Integration**: Use the `pronunciation` field to implement text-to-speech
5. **Progress Tracking**: Track completion using the `id` fields for each item

## 🔧 Data Structure Notes

### Vocabulary Word Object
```typescript
interface VocabularyWord {
  id: string;
  italian: string;
  english: string;
  category: string;
  chapter: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  gender: 'masculine' | 'feminine' | null;
  pronunciation: string;
  tags: string[];
}
```

### Dialogue Object
```typescript
interface Dialogue {
  id: string;
  title: string;
  scenario: string;
  chapter: number;
  difficulty: string;
  context: string;
  speakers: string[];
  lines: DialogueLine[];
  vocabulary: VocabularyEntry[];
  grammarPoints: string[];
  tags: string[];
}
```

### Grammar Lesson Object
```typescript
interface GrammarLesson {
  id: string;
  title: string;
  topic: string;
  chapter: number;
  difficulty: string;
  overview: string;
  rules: GrammarRule[];
  examples: GrammarExample[];
  exercises: Exercise[];
  estimatedTime: number;
}
```

---

Ready to integrate! The content is structured to work seamlessly with your existing React components. Start with the vocabulary flashcards and expand from there! 🎉