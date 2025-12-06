# Cybersecurity Study Hub

A comprehensive web application for studying cybersecurity concepts, designed specifically for Google Cybersecurity and CompTIA Security+ certification preparation.

## Features

### 📚 Study Management
- **Module System**: Organized course content with expandable modules
- **Progress Tracking**: Visual dashboard showing completion status
- **Note Taking**: Built-in note editor for quick thoughts and study notes
- **Bookmarking**: Save and organize important content

### 🧠 Learning Tools
- **Vocabulary Flashcards**: Interactive flashcard system with spaced repetition
- **Practice Quizzes**: Comprehensive quiz engine with detailed explanations
- **Quick Reference**: Common ports, acronyms, and security concepts
- **Study Timer**: Pomodoro timer with focus mode and session tracking

### 📊 Progress Analytics
- **Study Streaks**: Track daily study habits
- **Session Statistics**: Monitor time spent studying
- **Performance Metrics**: Quiz scores and improvement tracking
- **Goal Setting**: Set and track daily study goals

### 🎯 Smart Features
- **Dark/Light Mode**: Toggle between themes for comfortable studying
- **Mobile Responsive**: Study anywhere on any device
- **Import/Export**: Backup and share your study data
- **Search Functionality**: Quickly find specific modules or content

## Getting Started

### Quick Setup
1. Clone or download this repository
2. Open `index.html` in your web browser
3. Start studying immediately with the sample content

### Adding Content

#### Module Content
- Create markdown files in `data/modules/`
- Use the drag-and-drop interface to upload content
- Or paste content directly into the module editor

#### Flashcard Decks
Create JSON files with this structure:
```json
{
  "name": "Deck Name",
  "description": "Deck description",
  "category": "google|comptia|general",
  "cards": [
    {
      "term": "Question/Term",
      "definition": "Answer/Definition",
      "category": "subcategory"
    }
  ]
}
```

#### Quiz Questions
Create JSON files with this structure:
```json
{
  "title": "Quiz Title",
  "description": "Quiz description",
  "category": "google|comptia|general",
  "timeLimit": 15,
  "questions": [
    {
      "question": "Question text",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correct": 1,
      "difficulty": "easy|medium|hard",
      "explanation": "Explanation of the correct answer"
    }
  ]
}
```

## Sample Content

The application comes with sample content to help you get started:

- **Vocabulary**: Cybersecurity basics flashcard deck
- **Quiz**: Security fundamentals practice quiz
- **Module**: Google Cybersecurity Module 1 content

## Study Workflow

### Week 1: Setup and Initial Content
1. Set up your study environment
2. Import or create your first content
3. Set daily study goals
4. Familiarize yourself with all features

### Ongoing: Build Your Knowledge Base
1. Add new modules as you progress through courses
2. Create flashcards for important terms
3. Take practice quizzes to test understanding
4. Use the Pomodoro timer for focused study sessions
5. Review your progress and adjust goals

### Pre-Exam: Intensive Review
1. Use quick quizzes for rapid knowledge assessment
2. Review flagged or difficult flashcards
3. Export your notes for offline review
4. Track study time to ensure adequate preparation

## Browser Compatibility

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge

## Data Storage

All data is stored locally in your browser using localStorage. Your study progress, notes, and content are private and remain on your device.

### Backup Your Data
Use the Export Data feature regularly to backup your study progress and content. This creates a JSON file that can be imported later.

## Tips for Success

### Effective Study Habits
- Use the Pomodoro timer for focused 25-minute study sessions
- Review flashcards daily using spaced repetition
- Take practice quizzes regularly to identify knowledge gaps
- Keep detailed notes for complex topics

### Content Organization
- Create separate flashcard decks for each major topic
- Use consistent naming conventions for modules
- Tag content with appropriate categories
- Regular review and update of your quick reference materials

### Progress Tracking
- Set realistic daily study goals
- Monitor your study streaks for motivation
- Review quiz performance to identify weak areas
- Use the progress dashboard to stay on track

## Advanced Usage

### Custom CSS Themes
Modify `css/styles.css` to create custom themes or adjust the appearance to your preferences.

### Integration with External Tools
- Export quiz results to track performance in spreadsheets
- Import content from other study platforms (with proper formatting)
- Use the print-friendly view for offline study materials

## Troubleshooting

### Common Issues
- **Content not saving**: Check if cookies/localStorage are enabled
- **Import not working**: Verify JSON file format matches expected structure
- **Timer not working**: Ensure browser notifications are enabled for alerts
- **Mobile display issues**: Try refreshing the page or clearing browser cache

### Data Recovery
If you lose data, check if you have a recent export file that can be imported to restore your progress.

## Contributing

This is a study tool designed for personal use. Feel free to modify and adapt it to your specific learning needs.

## License

This project is open source and available for educational use. Sample content is for demonstration purposes only.

---

**Happy studying!** 🎓 Remember that consistent, focused study sessions are more effective than cramming. Use this tool to build a sustainable study routine that will help you succeed in your cybersecurity career.