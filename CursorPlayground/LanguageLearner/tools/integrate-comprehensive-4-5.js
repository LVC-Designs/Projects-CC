#!/usr/bin/env node

/**
 * Integration script for comprehensive Chapters 4-5
 * Replaces existing content with comprehensive extraction
 */

const fs = require('fs');
const path = require('path');

async function integrateComprehensiveChapters45() {
  try {
    console.log('🔄 Integrating comprehensive Chapters 4-5...');

    // Read existing tutorial content (Chapters 1-7)
    const existingContentPath = '../src/data/tutorial-content.json';
    const existingContent = JSON.parse(fs.readFileSync(existingContentPath, 'utf8'));

    // Read comprehensive Chapters 4-5
    const comprehensiveContentPath = './chapters-4-5-comprehensive/tutorial-content-comprehensive-4-5.json';
    const comprehensiveContent = JSON.parse(fs.readFileSync(comprehensiveContentPath, 'utf8'));

    // Create backup of existing content
    const backupPath = '../src/data/tutorial-content-before-comprehensive-4-5.json';
    fs.writeFileSync(backupPath, JSON.stringify(existingContent, null, 2));
    console.log('✅ Backup created at:', backupPath);

    // Replace Chapters 4-5 with comprehensive versions
    const updatedChapters = [];

    // Keep Chapters 1-3 as they are
    existingContent.chapters.forEach(chapter => {
      if (chapter.number <= 3) {
        updatedChapters.push(chapter);
      }
    });

    // Add comprehensive Chapters 4-5
    comprehensiveContent.chapters.forEach(chapter => {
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

    // Create updated content structure
    const updatedContent = {
      metadata: {
        title: "Oggi in Italia - Interactive Tutorial (Enhanced Chapters 4-5)",
        description: "Comprehensive guided learning with enhanced Chapters 4-5 including complete vocabulary lists and systematic verb organization",
        totalChapters: 7,
        estimatedTime: "16-20 hours",
        difficulty: "Beginner to Upper-Intermediate",
        createdAt: new Date().toISOString(),
        enhancement: "Chapters 4-5 completely re-extracted with comprehensive vocabulary from Vocabolario sections and systematic verb organization"
      },
      chapters: updatedChapters
    };

    // Write updated tutorial content
    fs.writeFileSync(existingContentPath, JSON.stringify(updatedContent, null, 2));
    console.log('✅ Tutorial content updated with comprehensive Chapters 4-5');

    // Now update the flashcard system with comprehensive vocabulary
    console.log('🔄 Updating flashcard system...');

    // Read existing flashcards
    const existingFlashcardsPath = '../src/data/flashcards.json';
    const existingFlashcards = JSON.parse(fs.readFileSync(existingFlashcardsPath, 'utf8'));

    // Read comprehensive vocabulary
    const comprehensiveVocabPath = './chapters-4-5-comprehensive/vocabulary/comprehensive-vocabulary-4-5.json';
    const comprehensiveVocab = JSON.parse(fs.readFileSync(comprehensiveVocabPath, 'utf8'));

    // Create backup of existing flashcards
    const flashcardsBackupPath = '../src/data/flashcards-before-comprehensive-4-5.json';
    fs.writeFileSync(flashcardsBackupPath, JSON.stringify(existingFlashcards, null, 2));
    console.log('✅ Flashcards backup created at:', flashcardsBackupPath);

    // Remove old Chapters 4-5 words and add new comprehensive ones
    const updatedWords = [];

    // Keep Chapters 1-3 and 6-7 words
    existingFlashcards.words.forEach(word => {
      if (word.chapter !== 4 && word.chapter !== 5) {
        updatedWords.push(word);
      }
    });

    // Add comprehensive Chapters 4-5 vocabulary
    comprehensiveVocab.words.forEach(word => {
      updatedWords.push({
        id: word.id,
        italian: word.italian,
        english: word.english,
        category: word.category,
        chapter: word.chapter,
        difficulty: word.difficulty,
        gender: word.gender,
        pronunciation: word.pronunciation,
        tags: word.tags || [word.italian.split(' ')[0]]
      });
    });

    // Create updated flashcards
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
          "Shopping & Clothing"
        ],
        difficulties: [
          "beginner",
          "intermediate",
          "advanced"
        ],
        chapters: [1, 2, 3, 4, 5, 6, 7],
        createdAt: new Date().toISOString(),
        enhancement: "Chapters 4-5 enhanced with comprehensive vocabulary including all Vocabolario sections"
      },
      words: updatedWords
    };

    // Write updated flashcards
    fs.writeFileSync(existingFlashcardsPath, JSON.stringify(updatedFlashcards, null, 2));
    console.log('✅ Flashcards updated with comprehensive vocabulary');

    // Show statistics
    console.log('\\n📊 Integration Statistics:');
    console.log(`Total chapters: ${updatedContent.chapters.length}`);
    console.log(`Total vocabulary words: ${updatedFlashcards.metadata.totalWords}`);

    // Count words by chapter
    const wordsByChapter = {};
    updatedWords.forEach(word => {
      wordsByChapter[word.chapter] = (wordsByChapter[word.chapter] || 0) + 1;
    });

    console.log('\\nWords by chapter:');
    Object.entries(wordsByChapter).forEach(([chapter, count]) => {
      const oldCount = chapter === '4' ? 12 : chapter === '5' ? 11 : count;
      const increase = chapter === '4' || chapter === '5' ? ` (+${count - oldCount} words)` : '';
      console.log(`   Chapter ${chapter}: ${count} words${increase}`);
    });

    // Show chapter details
    console.log('\\n📚 Enhanced Chapters:');
    updatedContent.chapters.forEach(chapter => {
      if (chapter.number === 4 || chapter.number === 5) {
        console.log(`   Chapter ${chapter.number}: ${chapter.title}`);
        console.log(`     - Sections: ${chapter.sections.length}`);
        console.log(`     - Estimated time: ${chapter.estimatedTime}`);
        console.log(`     - Learning objectives: ${chapter.learningObjectives.length}`);
      }
    });

    return {
      totalChapters: updatedContent.chapters.length,
      totalWords: updatedFlashcards.metadata.totalWords,
      enhancedChapters: [4, 5]
    };

  } catch (error) {
    console.error('❌ Error during integration:', error);
    throw error;
  }
}

// Run the integration
if (require.main === module) {
  integrateComprehensiveChapters45()
    .then((result) => {
      console.log('\\n🎉 Comprehensive Chapters 4-5 integration completed successfully!');
      console.log('📖 Enhanced content includes complete Vocabolario sections and systematic verb organization');
      console.log('🔧 Application ready for testing with enhanced content');
    })
    .catch(error => {
      console.error('❌ Integration failed:', error);
      process.exit(1);
    });
}

module.exports = integrateComprehensiveChapters45;