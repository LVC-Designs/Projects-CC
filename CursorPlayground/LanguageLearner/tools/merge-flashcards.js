#!/usr/bin/env node

/**
 * Merge existing flashcards with new vocabulary from Chapters 4-7
 */

const fs = require('fs');
const path = require('path');

async function mergeFlashcards() {
  try {
    console.log('🔄 Merging existing flashcards with new vocabulary from Chapters 4-7...');

    // Read existing flashcards (Chapters 1-3)
    const existingFlashcardsPath = '../src/data/flashcards.json';
    const existingFlashcards = JSON.parse(fs.readFileSync(existingFlashcardsPath, 'utf8'));

    // Read new vocabulary from Chapters 4-7
    const newVocabPath = './chapters-4-7-extracted/vocabulary/flashcards-chapters-4-7.json';
    const newVocab = JSON.parse(fs.readFileSync(newVocabPath, 'utf8'));

    // Create merged flashcards
    const mergedFlashcards = {
      metadata: {
        totalWords: existingFlashcards.metadata.totalWords + newVocab.words.length,
        categories: [
          "Greetings",
          "Family",
          "Restaurant",
          "Daily Routine",
          "Family Relations",
          "City & Transportation",
          "Shopping & Clothing"
        ],
        difficulties: [
          "beginner",
          "intermediate",
          "advanced"
        ],
        chapters: [1, 2, 3, 4, 5, 6, 7],
        createdAt: new Date().toISOString()
      },
      words: [
        ...existingFlashcards.words, // Existing vocabulary
        ...newVocab.words           // New vocabulary from Chapters 4-7
      ]
    };

    // Backup existing flashcards
    fs.writeFileSync(
      '../src/data/flashcards-backup.json',
      JSON.stringify(existingFlashcards, null, 2)
    );

    // Write merged flashcards
    const outputPath = '../src/data/flashcards.json';
    fs.writeFileSync(outputPath, JSON.stringify(mergedFlashcards, null, 2));

    console.log('✅ Successfully merged flashcards!');
    console.log(`📚 Total words: ${mergedFlashcards.metadata.totalWords}`);
    console.log(`📂 Categories: ${mergedFlashcards.metadata.categories.join(', ')}`);
    console.log(`📖 Chapters: ${mergedFlashcards.metadata.chapters.join(', ')}`);

    // Show breakdown by chapter
    const wordsByChapter = {};
    mergedFlashcards.words.forEach(word => {
      wordsByChapter[word.chapter] = (wordsByChapter[word.chapter] || 0) + 1;
    });

    console.log('\\n📊 Words by Chapter:');
    Object.entries(wordsByChapter).forEach(([chapter, count]) => {
      console.log(`   Chapter ${chapter}: ${count} words`);
    });

    return mergedFlashcards;

  } catch (error) {
    console.error('❌ Error merging flashcards:', error);
    throw error;
  }
}

// Run the merge
if (require.main === module) {
  mergeFlashcards()
    .then(() => {
      console.log('🎉 Flashcard merge completed successfully!');
    })
    .catch(error => {
      console.error('❌ Merge failed:', error);
      process.exit(1);
    });
}

module.exports = mergeFlashcards;