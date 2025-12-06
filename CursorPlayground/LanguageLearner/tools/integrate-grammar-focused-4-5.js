#!/usr/bin/env node

/**
 * Integration script for grammar-focused Chapters 4-5
 * PRIORITY CORRECTION: Focuses on structured grammar content over conversations
 *
 * INTEGRATION PRIORITIES:
 * 1. Grammar boxes and highlighted sections (irregular verbs: dare, fare, stare)
 * 2. Systematic vocabulary lists organized by categories
 * 3. Structured exercises with pattern practice
 * 4. Educational structure prioritized over conversational content
 */

const fs = require('fs');
const path = require('path');

async function integrateGrammarFocusedChapters45() {
  try {
    console.log('🎯 Integrating GRAMMAR-FOCUSED Chapters 4-5...');
    console.log('📋 PRIORITY CORRECTION APPLIED:');
    console.log('   ✅ Grammar boxes and systematic conjugations (PRIMARY)');
    console.log('   ✅ Organized vocabulary by categories (SECONDARY)');
    console.log('   ✅ Structured exercises and patterns (TERTIARY)');
    console.log('   ✅ Educational structure over conversations (MINIMAL)');
    console.log('');

    // Read existing tutorial content (Chapters 1-7)
    const existingContentPath = '../src/data/tutorial-content.json';
    const existingContent = JSON.parse(fs.readFileSync(existingContentPath, 'utf8'));

    // Read grammar-focused Chapters 4-5
    const grammarFocusedContentPath = './extractors/chapters-4-5-grammar-focused/tutorial-content-grammar-focused-4-5.json';
    const grammarFocusedContent = JSON.parse(fs.readFileSync(grammarFocusedContentPath, 'utf8'));

    // Create backup of existing content
    const backupPath = '../src/data/tutorial-content-before-grammar-focused-4-5.json';
    fs.writeFileSync(backupPath, JSON.stringify(existingContent, null, 2));
    console.log('✅ Backup created at:', backupPath);

    // Replace Chapters 4-5 with grammar-focused versions
    const updatedChapters = [];

    // Keep Chapters 1-3 as they are
    existingContent.chapters.forEach(chapter => {
      if (chapter.number <= 3) {
        updatedChapters.push(chapter);
      }
    });

    // Add grammar-focused Chapters 4-5
    grammarFocusedContent.chapters.forEach(chapter => {
      if (chapter.number === 4 || chapter.number === 5) {
        updatedChapters.push(chapter);
      }
    });

    // Keep Chapters 6-7 as they are
    existingContent.chapters.forEach(chapter => {
      if (chapter.number >= 6) {
        updatedChapters.push(chapter);
      }
    });

    // Create updated content structure with grammar focus
    const updatedContent = {
      metadata: {
        title: "Oggi in Italia - Interactive Tutorial (Grammar-Focused Chapters 4-5)",
        description: "Comprehensive guided learning with grammar-focused Chapters 4-5 featuring systematic verb conjugations, possessive adjectives, and structured vocabulary",
        totalChapters: 7,
        estimatedTime: "16-20 hours",
        difficulty: "Beginner to Upper-Intermediate",
        createdAt: new Date().toISOString(),
        enhancement: "Chapters 4-5 completely restructured with GRAMMAR FOCUS: irregular verbs (dare, fare, stare), systematic conjugations, possessive adjectives, and organized vocabulary",
        grammarFocus: {
          priorities: [
            "1. Grammar boxes and highlighted sections (irregular verbs: dare, fare, stare)",
            "2. Systematic vocabulary lists organized by categories",
            "3. Structured exercises with pattern practice",
            "4. Educational structure prioritized over conversations"
          ],
          keyFeatures: [
            "Complete irregular verb conjugations with expressions",
            "Systematic regular verb patterns (-are, -ere, -ire, -ire with -isc-)",
            "Full possessive adjective system with agreement rules",
            "Organized family vocabulary by relationship type",
            "Daily routine vocabulary by time periods and activities",
            "Structured exercises for pattern practice"
          ]
        }
      },
      chapters: updatedChapters
    };

    // Write updated tutorial content
    fs.writeFileSync(existingContentPath, JSON.stringify(updatedContent, null, 2));
    console.log('✅ Tutorial content updated with grammar-focused Chapters 4-5');

    // Now update the flashcard system with grammar-focused vocabulary
    console.log('🔄 Updating flashcard system with grammar-focused vocabulary...');

    // Read existing flashcards
    const existingFlashcardsPath = '../src/data/flashcards.json';
    const existingFlashcards = JSON.parse(fs.readFileSync(existingFlashcardsPath, 'utf8'));

    // Read grammar-focused vocabulary
    const grammarFocusedVocabPath = './extractors/chapters-4-5-grammar-focused/vocabulary/grammar-focused-vocabulary-4-5.json';
    const grammarFocusedVocab = JSON.parse(fs.readFileSync(grammarFocusedVocabPath, 'utf8'));

    // Create backup of existing flashcards
    const flashcardsBackupPath = '../src/data/flashcards-before-grammar-focused-4-5.json';
    fs.writeFileSync(flashcardsBackupPath, JSON.stringify(existingFlashcards, null, 2));
    console.log('✅ Flashcards backup created at:', flashcardsBackupPath);

    // Remove old Chapters 4-5 words and add new grammar-focused ones
    const updatedWords = [];

    // Keep Chapters 1-3 and 6-7 words
    existingFlashcards.words.forEach(word => {
      if (word.chapter !== 4 && word.chapter !== 5) {
        updatedWords.push(word);
      }
    });

    // Add grammar-focused Chapters 4-5 vocabulary
    grammarFocusedVocab.words.forEach(word => {
      updatedWords.push({
        id: word.id,
        italian: word.italian,
        english: word.english,
        category: word.category,
        chapter: word.chapter,
        difficulty: word.difficulty,
        gender: word.gender,
        pronunciation: word.pronunciation,
        tags: word.tags
      });
    });

    // Create updated flashcards with grammar focus
    const updatedFlashcards = {
      metadata: {
        totalWords: updatedWords.length,
        categories: [
          "Greetings",
          "Family",
          "Restaurant",
          "Daily Routine",
          "Family Relations",
          "City & Transportation",
          "Shopping & Clothing",
          "Time Periods",
          "Daily Activities",
          "Frequency Adverbs",
          "Immediate Family",
          "Extended Family"
        ],
        difficulties: [
          "beginner",
          "intermediate",
          "advanced"
        ],
        chapters: [1, 2, 3, 4, 5, 6, 7],
        createdAt: new Date().toISOString(),
        enhancement: "Chapters 4-5 enhanced with GRAMMAR-FOCUSED vocabulary: systematic organization by categories, time periods, daily activities, frequency adverbs, and family relationships",
        grammarFocus: "Structured educational content prioritizing systematic vocabulary organization over conversational phrases"
      },
      words: updatedWords
    };

    // Write updated flashcards
    fs.writeFileSync(existingFlashcardsPath, JSON.stringify(updatedFlashcards, null, 2));
    console.log('✅ Flashcards updated with grammar-focused vocabulary');

    // Show statistics
    console.log('\\n📊 Grammar-Focused Integration Statistics:');
    console.log(`Total chapters: ${updatedContent.chapters.length}`);
    console.log(`Total vocabulary words: ${updatedFlashcards.metadata.totalWords}`);

    // Count words by chapter
    const wordsByChapter = {};
    updatedWords.forEach(word => {
      wordsByChapter[word.chapter] = (wordsByChapter[word.chapter] || 0) + 1;
    });

    console.log('\\nWords by chapter:');
    Object.entries(wordsByChapter).forEach(([chapter, count]) => {
      if (chapter === '4' || chapter === '5') {
        console.log(`   Chapter ${chapter}: ${count} words (GRAMMAR-FOCUSED)`);
      } else {
        console.log(`   Chapter ${chapter}: ${count} words`);
      }
    });

    // Show grammar-focused features
    console.log('\\n🎯 Grammar-Focused Features Added:');
    console.log('   ✅ Irregular verbs: dare, fare, stare (complete conjugations + expressions)');
    console.log('   ✅ Systematic regular verb patterns (-are, -ere, -ire, -ire with -isc-)');
    console.log('   ✅ Possessive adjective system (all forms + agreement rules)');
    console.log('   ✅ Family vocabulary organized by relationship type');
    console.log('   ✅ Daily routine vocabulary by time periods and activities');
    console.log('   ✅ Frequency adverbs with percentage indicators');
    console.log('   ✅ Structured exercises for pattern practice');

    // Show enhanced chapters details
    console.log('\\n📚 Grammar-Enhanced Chapters:');
    updatedContent.chapters.forEach(chapter => {
      if (chapter.number === 4 || chapter.number === 5) {
        console.log(`   Chapter ${chapter.number}: ${chapter.title}`);
        console.log(`     - Sections: ${chapter.sections.length} (GRAMMAR-FOCUSED)`);
        console.log(`     - Estimated time: ${chapter.estimatedTime}`);
        console.log(`     - Learning objectives: ${chapter.learningObjectives.length}`);

        // Count grammar sections
        const grammarSections = chapter.sections.filter(s => s.type === 'grammar').length;
        const vocabSections = chapter.sections.filter(s => s.type === 'vocabulary').length;
        console.log(`     - Grammar sections: ${grammarSections}`);
        console.log(`     - Vocabulary sections: ${vocabSections}`);
      }
    });

    return {
      totalChapters: updatedContent.chapters.length,
      totalWords: updatedFlashcards.metadata.totalWords,
      grammarFocusedChapters: [4, 5],
      grammarFeatures: [
        "Irregular verbs: dare, fare, stare",
        "Systematic regular verb conjugations",
        "Possessive adjective system",
        "Organized family vocabulary",
        "Daily routine vocabulary by categories",
        "Structured exercises"
      ]
    };

  } catch (error) {
    console.error('❌ Error during grammar-focused integration:', error);
    throw error;
  }
}

// Run the integration
if (require.main === module) {
  integrateGrammarFocusedChapters45()
    .then((result) => {
      console.log('\\n🎉 GRAMMAR-FOCUSED Chapters 4-5 integration completed successfully!');
      console.log('📖 Enhanced content prioritizes structured grammar over conversations');
      console.log('🎯 Features systematic verb conjugations, possessive adjectives, and organized vocabulary');
      console.log('🔧 Application ready for testing with grammar-focused content');
      console.log('\\n🚀 PRIORITY CORRECTION IMPLEMENTED:');
      console.log('   - Grammar boxes and systematic conjugations (PRIMARY)');
      console.log('   - Organized vocabulary by categories (SECONDARY)');
      console.log('   - Structured exercises and patterns (TERTIARY)');
      console.log('   - Educational structure over conversations (ACHIEVED)');
    })
    .catch(error => {
      console.error('❌ Grammar-focused integration failed:', error);
      process.exit(1);
    });
}

module.exports = integrateGrammarFocusedChapters45;