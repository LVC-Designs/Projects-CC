#!/usr/bin/env node

/**
 * Merge Chapters 1-3 with new Chapters 4-7
 */

const fs = require('fs');
const path = require('path');

async function mergeChapters() {
  try {
    console.log('🔄 Merging existing Chapters 1-3 with new Chapters 4-7...');

    // Read existing tutorial content (Chapters 1-3)
    const existingContentPath = '../src/data/tutorial-content.json';
    const existingContent = JSON.parse(fs.readFileSync(existingContentPath, 'utf8'));

    // Read new chapters 4-7 content
    const newContentPath = './chapters-4-7-extracted/tutorial-content-chapters-1-7.json';
    const newContent = JSON.parse(fs.readFileSync(newContentPath, 'utf8'));

    // Create merged content
    const mergedContent = {
      metadata: {
        title: "Oggi in Italia - Interactive Tutorial (Chapters 1-7)",
        description: "A comprehensive guided learning experience through Italian fundamentals and intermediate concepts",
        totalChapters: 7,
        estimatedTime: "14-18 hours",
        difficulty: "Beginner to Upper-Intermediate",
        createdAt: new Date().toISOString()
      },
      chapters: [
        ...existingContent.chapters, // Chapters 1-3
        ...newContent.chapters       // Chapters 4-7
      ]
    };

    // Write merged content
    const outputPath = '../src/data/tutorial-content.json';
    fs.writeFileSync(outputPath, JSON.stringify(mergedContent, null, 2));

    console.log('✅ Successfully merged chapters!');
    console.log(`📖 Total chapters: ${mergedContent.chapters.length}`);
    console.log(`⏱️  Total estimated time: ${mergedContent.metadata.estimatedTime}`);

    // Verify chapter numbers are correct
    mergedContent.chapters.forEach((chapter, index) => {
      if (chapter.number !== index + 1) {
        console.warn(`⚠️  Chapter ${chapter.number} is at index ${index}`);
      } else {
        console.log(`✓ Chapter ${chapter.number}: ${chapter.title}`);
      }
    });

    return mergedContent;

  } catch (error) {
    console.error('❌ Error merging chapters:', error);
    throw error;
  }
}

// Run the merge
if (require.main === module) {
  mergeChapters()
    .then(() => {
      console.log('🎉 Chapter merge completed successfully!');
    })
    .catch(error => {
      console.error('❌ Merge failed:', error);
      process.exit(1);
    });
}

module.exports = mergeChapters;