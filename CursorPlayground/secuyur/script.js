// Chapter 1 Data - Loaded from the extracted JSON
let chapterData = null;

// App State
const appState = {
    currentTab: 'dashboard',
    currentSection: 0,
    currentQuestion: 0,
    currentCard: 0,
    theme: localStorage.getItem('theme') || 'light',
    progress: JSON.parse(localStorage.getItem('progress')) || {
        sectionsRead: [],
        questionsAnswered: [],
        termsLearned: [],
        studyTime: 0,
        bookmarks: [],
        notes: [],
        wrongAnswers: []
    },
    quiz: {
        answers: {},
        showResults: false,
        completed: false
    },
    studyTimer: null,
    studyStartTime: Date.now()
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    await loadChapterData();
    initializeApp();
    startStudyTimer();
});

// Load chapter data from JSON file
async function loadChapterData() {
    try {
        const response = await fetch('./chapter1_final.json');
        chapterData = await response.json();
        console.log('Chapter data loaded:', chapterData);
    } catch (error) {
        console.error('Error loading chapter data:', error);
        // Fallback data for demonstration
        chapterData = {
            chapter_1: {
                title: "Mastering Security Basics",
                core_content: [
                    {
                        section: "Introduction",
                        content: "Welcome to Chapter 1: Mastering Security Basics. This chapter covers fundamental security concepts.",
                        position: "1"
                    }
                ],
                remember_this: [
                    {
                        content: "Confidentiality ensures that data is only viewable by authorized users.",
                        related_topic: "CIA Triad"
                    }
                ],
                key_terms: {
                    "Confidentiality": {
                        definition: "Prevents the unauthorized disclosure of data.",
                        context: "CIA Triad"
                    }
                },
                commands: [],
                practice_questions: [],
                figures: [],
                bullet_lists: []
            }
        };
    }
}

// Initialize the application
function initializeApp() {
    setupTheme();
    setupNavigation();
    setupDashboard();
    setupLearnTab();
    setupPracticeTab();
    setupReviewTab();
    setupTermsTab();
    setupCommandsTab();
    setupModals();
    setupKeyboardShortcuts();
    updateUI();

    // Show dashboard by default
    showTab('dashboard');
}

// Theme Management
function setupTheme() {
    document.documentElement.setAttribute('data-theme', appState.theme);

    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');

    updateThemeIcon(themeIcon);

    themeToggle.addEventListener('click', () => {
        appState.theme = appState.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', appState.theme);
        localStorage.setItem('theme', appState.theme);
        updateThemeIcon(themeIcon);
        addActivity(`Switched to ${appState.theme} mode`);
    });
}

function updateThemeIcon(icon) {
    icon.textContent = appState.theme === 'light' ? '🌙' : '☀️';
}

// Navigation Setup
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const quickActions = document.querySelectorAll('.quick-action');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.dataset.tab;
            showTab(tab);
        });
    });

    quickActions.forEach(action => {
        action.addEventListener('click', () => {
            const tab = action.dataset.action;
            showTab(tab);
        });
    });
}

function showTab(tabName) {
    // Update nav state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.tab === tabName);
    });

    // Update content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabName}-tab`);
    });

    appState.currentTab = tabName;
    addActivity(`Viewed ${tabName} section`);

    // Tab-specific initialization
    if (tabName === 'learn') {
        loadCurrentSection();
    } else if (tabName === 'practice') {
        loadCurrentQuestion();
    } else if (tabName === 'review') {
        loadCurrentCard();
    } else if (tabName === 'terms') {
        loadTerms();
    } else if (tabName === 'commands') {
        loadCommands();
    }
}

// Dashboard Setup
function setupDashboard() {
    const resetBtn = document.getElementById('reset-progress');
    const exportBtn = document.getElementById('export-notes');

    resetBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
            resetProgress();
        }
    });

    exportBtn.addEventListener('click', exportNotes);

    updateDashboard();
}

function updateDashboard() {
    // Update progress circle
    const totalItems = getTotalItems();
    const completedItems = getCompletedItems();
    const percentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    updateProgressCircle(percentage);

    // Update progress details
    document.getElementById('content-progress').textContent =
        `${appState.progress.sectionsRead.length}/${chapterData.chapter_1.core_content.length}`;
    document.getElementById('terms-progress').textContent =
        `${appState.progress.termsLearned.length}/${Object.keys(chapterData.chapter_1.key_terms).length}`;
    document.getElementById('quiz-progress').textContent =
        `${appState.progress.questionsAnswered.length}/${chapterData.chapter_1.practice_questions.length}`;

    // Update sidebar stats
    document.getElementById('study-time').textContent = formatTime(appState.progress.studyTime);
    document.getElementById('questions-answered').textContent =
        `${appState.progress.questionsAnswered.length}/${chapterData.chapter_1.practice_questions.length}`;

    // Update progress bars
    updateProgressBars();
}

function updateProgressCircle(percentage) {
    const circle = document.getElementById('main-progress-circle');
    const text = document.querySelector('.progress-percentage');

    const circumference = 2 * Math.PI * 50;
    const offset = circumference - (percentage / 100) * circumference;

    circle.style.strokeDashoffset = offset;
    text.textContent = `${percentage}%`;
}

function updateProgressBars() {
    const overallProgress = getTotalProgress();
    document.querySelector('.progress-fill').style.width = `${overallProgress}%`;
    document.querySelector('.progress-text').textContent = `${overallProgress}%`;
}

function getTotalItems() {
    return chapterData.chapter_1.core_content.length +
           Object.keys(chapterData.chapter_1.key_terms).length +
           chapterData.chapter_1.practice_questions.length;
}

function getCompletedItems() {
    return appState.progress.sectionsRead.length +
           appState.progress.termsLearned.length +
           appState.progress.questionsAnswered.length;
}

function getTotalProgress() {
    const total = getTotalItems();
    const completed = getCompletedItems();
    return total > 0 ? Math.round((completed / total) * 100) : 0;
}

// Learn Tab Setup
function setupLearnTab() {
    const prevBtn = document.getElementById('prev-section');
    const nextBtn = document.getElementById('next-section');
    const searchInput = document.getElementById('content-search');
    const bookmarkBtn = document.getElementById('bookmark-section');
    const addNoteBtn = document.getElementById('add-note');

    prevBtn.addEventListener('click', () => navigateSection(-1));
    nextBtn.addEventListener('click', () => navigateSection(1));
    searchInput.addEventListener('input', searchContent);
    bookmarkBtn.addEventListener('click', bookmarkSection);
    addNoteBtn.addEventListener('click', () => showModal('note-modal'));
}

function loadCurrentSection() {
    const content = chapterData.chapter_1.core_content;
    const current = content[appState.currentSection];

    if (!current) return;

    // Update navigation
    document.getElementById('current-section').textContent = appState.currentSection + 1;
    document.getElementById('total-sections').textContent = content.length;

    document.getElementById('prev-section').disabled = appState.currentSection === 0;
    document.getElementById('next-section').disabled = appState.currentSection === content.length - 1;

    // Update content
    const contentBody = document.getElementById('content-body');
    contentBody.innerHTML = `
        <h2>${current.section}</h2>
        <p>${current.content}</p>
    `;

    // Mark as read
    if (!appState.progress.sectionsRead.includes(appState.currentSection)) {
        appState.progress.sectionsRead.push(appState.currentSection);
        saveProgress();
        updateDashboard();
        addActivity(`Read section: ${current.section}`);
    }
}

function navigateSection(direction) {
    const maxSection = chapterData.chapter_1.core_content.length - 1;
    const newSection = appState.currentSection + direction;

    if (newSection >= 0 && newSection <= maxSection) {
        appState.currentSection = newSection;
        loadCurrentSection();
    }
}

function searchContent(e) {
    const query = e.target.value.toLowerCase();
    if (query.length < 2) return;

    const content = chapterData.chapter_1.core_content;
    const matches = content.filter((section, index) =>
        section.section.toLowerCase().includes(query) ||
        section.content.toLowerCase().includes(query)
    );

    // Show first match
    if (matches.length > 0) {
        const firstMatch = content.indexOf(matches[0]);
        appState.currentSection = firstMatch;
        loadCurrentSection();
    }
}

function bookmarkSection() {
    const sectionIndex = appState.currentSection;
    const bookmarks = appState.progress.bookmarks;

    if (bookmarks.includes(sectionIndex)) {
        appState.progress.bookmarks = bookmarks.filter(b => b !== sectionIndex);
        addActivity('Removed bookmark');
    } else {
        appState.progress.bookmarks.push(sectionIndex);
        addActivity('Added bookmark');
    }

    saveProgress();
    updateBookmarkButton();
}

function updateBookmarkButton() {
    const btn = document.getElementById('bookmark-section');
    const isBookmarked = appState.progress.bookmarks.includes(appState.currentSection);
    btn.textContent = isBookmarked ? 'Remove Bookmark' : 'Bookmark';
}

// Practice Tab Setup
function setupPracticeTab() {
    const prevBtn = document.getElementById('prev-question');
    const nextBtn = document.getElementById('next-question');
    const submitBtn = document.getElementById('submit-answer');
    const resetBtn = document.getElementById('reset-quiz');
    const retakeBtn = document.getElementById('retake-quiz');
    const exportWrongBtn = document.getElementById('export-wrong-answers');

    prevBtn.addEventListener('click', () => navigateQuestion(-1));
    nextBtn.addEventListener('click', () => navigateQuestion(1));
    submitBtn.addEventListener('click', submitAnswer);
    resetBtn.addEventListener('click', resetQuiz);
    retakeBtn.addEventListener('click', retakeQuiz);
    exportWrongBtn.addEventListener('click', exportWrongAnswers);
}

function loadCurrentQuestion() {
    const questions = chapterData.chapter_1.practice_questions;
    const current = questions[appState.currentQuestion];

    if (!current) return;

    // Update navigation
    document.getElementById('current-question').textContent = appState.currentQuestion + 1;
    document.getElementById('total-questions').textContent = questions.length;

    document.getElementById('prev-question').disabled = appState.currentQuestion === 0;
    document.getElementById('next-question').disabled = appState.quiz.showResults || !isCurrentQuestionAnswered();

    // Update content
    const questionCard = document.getElementById('question-card');
    questionCard.innerHTML = `
        <div class="question-text">${current.question}</div>
        <div class="options-list">
            ${Object.entries(current.options).map(([letter, text]) => `
                <div class="option-item" data-option="${letter}">
                    <div class="option-letter">${letter}</div>
                    <div class="option-text">${text}</div>
                </div>
            `).join('')}
        </div>
        <div class="explanation" id="explanation-${current.id}">
            <div class="explanation-text">${current.explanation}</div>
        </div>
    `;

    // Add event listeners to options
    questionCard.querySelectorAll('.option-item').forEach(option => {
        option.addEventListener('click', () => selectOption(option));
    });

    // Restore selected answer if exists
    if (appState.quiz.answers[current.id]) {
        const selectedOption = questionCard.querySelector(`[data-option="${appState.quiz.answers[current.id]}"]`);
        if (selectedOption) {
            selectOption(selectedOption);
        }
    }

    updateSubmitButton();
}

function selectOption(optionElement) {
    // Clear previous selection
    optionElement.parentElement.querySelectorAll('.option-item').forEach(item => {
        item.classList.remove('selected');
    });

    // Select new option
    optionElement.classList.add('selected');
    updateSubmitButton();
}

function updateSubmitButton() {
    const selectedOption = document.querySelector('.option-item.selected');
    const submitBtn = document.getElementById('submit-answer');
    const currentQuestion = chapterData.chapter_1.practice_questions[appState.currentQuestion];

    submitBtn.disabled = !selectedOption;

    if (appState.quiz.answers[currentQuestion.id]) {
        submitBtn.textContent = 'Next Question';
    } else {
        submitBtn.textContent = 'Submit Answer';
    }
}

function submitAnswer() {
    const currentQuestion = chapterData.chapter_1.practice_questions[appState.currentQuestion];
    const selectedOption = document.querySelector('.option-item.selected');

    if (!selectedOption && !appState.quiz.answers[currentQuestion.id]) return;

    if (!appState.quiz.answers[currentQuestion.id]) {
        const selectedLetter = selectedOption.dataset.option;
        const isCorrect = selectedLetter === currentQuestion.correct_answer;

        // Save answer
        appState.quiz.answers[currentQuestion.id] = selectedLetter;

        // Show result
        showAnswerResult(selectedLetter, currentQuestion.correct_answer);

        // Update progress
        if (!appState.progress.questionsAnswered.includes(currentQuestion.id)) {
            appState.progress.questionsAnswered.push(currentQuestion.id);

            if (!isCorrect) {
                appState.progress.wrongAnswers.push({
                    questionId: currentQuestion.id,
                    question: currentQuestion.question,
                    selectedAnswer: selectedLetter,
                    correctAnswer: currentQuestion.correct_answer,
                    explanation: currentQuestion.explanation
                });
            }

            saveProgress();
            updateDashboard();
            addActivity(`Answered question ${appState.currentQuestion + 1}`);
        }

        // Check if quiz is complete
        if (appState.progress.questionsAnswered.length === chapterData.chapter_1.practice_questions.length) {
            showQuizResults();
        }
    } else {
        // Move to next question
        navigateQuestion(1);
    }
}

function showAnswerResult(selected, correct) {
    const questionCard = document.getElementById('question-card');
    const options = questionCard.querySelectorAll('.option-item');
    const explanation = questionCard.querySelector('.explanation');

    options.forEach(option => {
        const letter = option.dataset.option;
        if (letter === correct) {
            option.classList.add('correct');
        } else if (letter === selected && letter !== correct) {
            option.classList.add('incorrect');
        }
    });

    explanation.classList.add('show');

    // Update button
    const submitBtn = document.getElementById('submit-answer');
    if (appState.currentQuestion < chapterData.chapter_1.practice_questions.length - 1) {
        submitBtn.textContent = 'Next Question';
        submitBtn.disabled = false;
    } else {
        submitBtn.textContent = 'View Results';
        submitBtn.disabled = false;
    }
}

function navigateQuestion(direction) {
    const maxQuestion = chapterData.chapter_1.practice_questions.length - 1;
    const newQuestion = appState.currentQuestion + direction;

    if (newQuestion >= 0 && newQuestion <= maxQuestion) {
        appState.currentQuestion = newQuestion;
        loadCurrentQuestion();
    }
}

function isCurrentQuestionAnswered() {
    const currentQuestion = chapterData.chapter_1.practice_questions[appState.currentQuestion];
    return appState.quiz.answers[currentQuestion.id] !== undefined;
}

function showQuizResults() {
    const questions = chapterData.chapter_1.practice_questions;
    const answers = appState.quiz.answers;
    let correct = 0;

    const breakdown = questions.map(question => {
        const userAnswer = answers[question.id];
        const isCorrect = userAnswer === question.correct_answer;
        if (isCorrect) correct++;

        return {
            question: question.question,
            userAnswer,
            correctAnswer: question.correct_answer,
            isCorrect,
            explanation: question.explanation
        };
    });

    // Update results display
    document.querySelector('.score-number').textContent = correct;
    document.querySelector('.score-total').textContent = `/${questions.length}`;

    const breakdownContainer = document.getElementById('results-breakdown');
    breakdownContainer.innerHTML = breakdown.map((result, index) => `
        <div class="result-item ${result.isCorrect ? 'result-correct' : 'result-incorrect'}">
            <div class="result-question">Question ${index + 1}: ${result.question}</div>
            <div class="result-answer">
                Your answer: ${result.userAnswer} |
                Correct answer: ${result.correctAnswer}
                ${result.isCorrect ? '' : ` | ${result.explanation}`}
            </div>
        </div>
    `).join('');

    // Show results
    document.getElementById('quiz-results').style.display = 'block';
    document.querySelector('.quiz-container > .question-card').style.display = 'none';
    document.querySelector('.quiz-navigation').style.display = 'none';

    appState.quiz.showResults = true;
    addActivity(`Completed quiz: ${correct}/${questions.length} correct`);
}

function resetQuiz() {
    if (confirm('Are you sure you want to reset the quiz? All answers will be lost.')) {
        appState.quiz = { answers: {}, showResults: false, completed: false };
        appState.currentQuestion = 0;
        document.getElementById('quiz-results').style.display = 'none';
        document.querySelector('.quiz-container > .question-card').style.display = 'block';
        document.querySelector('.quiz-navigation').style.display = 'flex';
        loadCurrentQuestion();
        addActivity('Reset quiz');
    }
}

function retakeQuiz() {
    resetQuiz();
}

function exportWrongAnswers() {
    const wrongAnswers = appState.progress.wrongAnswers;
    if (wrongAnswers.length === 0) {
        alert('No wrong answers to export!');
        return;
    }

    const content = wrongAnswers.map((item, index) => `
Question ${index + 1}: ${item.question}
Your Answer: ${item.selectedAnswer}
Correct Answer: ${item.correctAnswer}
Explanation: ${item.explanation}
${'='.repeat(50)}
    `).join('\n');

    downloadTextFile('wrong-answers.txt', content);
    addActivity('Exported wrong answers');
}

// Review Tab Setup
function setupReviewTab() {
    const prevBtn = document.getElementById('prev-card');
    const nextBtn = document.getElementById('next-card');
    const flipBtn = document.getElementById('flip-card');
    const shuffleBtn = document.getElementById('shuffle-cards');

    prevBtn.addEventListener('click', () => navigateCard(-1));
    nextBtn.addEventListener('click', () => navigateCard(1));
    flipBtn.addEventListener('click', flipCard);
    shuffleBtn.addEventListener('click', shuffleCards);
}

function loadCurrentCard() {
    const cards = chapterData.chapter_1.remember_this;
    const current = cards[appState.currentCard];

    if (!current) return;

    // Update navigation
    document.getElementById('current-card').textContent = appState.currentCard + 1;
    document.getElementById('total-cards').textContent = cards.length;

    document.getElementById('prev-card').disabled = appState.currentCard === 0;
    document.getElementById('next-card').disabled = appState.currentCard === cards.length - 1;

    // Update content
    document.getElementById('card-front-content').textContent = current.content;
    document.getElementById('card-back-content').textContent = current.related_topic || 'Additional context and examples';

    // Update progress dots
    updateReviewProgress();

    // Reset card to front
    document.getElementById('review-card').classList.remove('flipped');
}

function navigateCard(direction) {
    const maxCard = chapterData.chapter_1.remember_this.length - 1;
    const newCard = appState.currentCard + direction;

    if (newCard >= 0 && newCard <= maxCard) {
        appState.currentCard = newCard;
        loadCurrentCard();
    }
}

function flipCard() {
    const card = document.getElementById('review-card');
    card.classList.toggle('flipped');
}

function shuffleCards() {
    // Simple shuffle: just move to a random card
    const maxCard = chapterData.chapter_1.remember_this.length - 1;
    appState.currentCard = Math.floor(Math.random() * (maxCard + 1));
    loadCurrentCard();
    addActivity('Shuffled review cards');
}

function updateReviewProgress() {
    const dotsContainer = document.getElementById('review-progress-dots');
    const total = chapterData.chapter_1.remember_this.length;

    dotsContainer.innerHTML = Array.from({ length: total }, (_, index) =>
        `<div class="progress-dot-review ${index === appState.currentCard ? 'active' : ''}"></div>`
    ).join('');
}

// Terms Tab Setup
function setupTermsTab() {
    const searchInput = document.getElementById('terms-search');
    const filterSelect = document.getElementById('terms-filter');

    searchInput.addEventListener('input', filterTerms);
    filterSelect.addEventListener('change', filterTerms);
}

function loadTerms() {
    const termsGrid = document.getElementById('terms-grid');
    const terms = chapterData.chapter_1.key_terms;

    termsGrid.innerHTML = Object.entries(terms).map(([term, data]) => {
        const isLearned = appState.progress.termsLearned.includes(term);

        return `
            <div class="term-card" data-term="${term}">
                <div class="term-header">
                    <div class="term-name">${term}</div>
                    <div class="term-status ${isLearned ? 'learned' : ''}"></div>
                </div>
                <div class="term-definition">${data.definition}</div>
            </div>
        `;
    }).join('');

    // Add click listeners
    termsGrid.querySelectorAll('.term-card').forEach(card => {
        card.addEventListener('click', () => toggleTermLearned(card));
    });
}

function toggleTermLearned(card) {
    const term = card.dataset.term;
    const status = card.querySelector('.term-status');
    const learned = appState.progress.termsLearned;

    if (learned.includes(term)) {
        appState.progress.termsLearned = learned.filter(t => t !== term);
        status.classList.remove('learned');
        addActivity(`Unmarked term: ${term}`);
    } else {
        appState.progress.termsLearned.push(term);
        status.classList.add('learned');
        addActivity(`Learned term: ${term}`);
    }

    saveProgress();
    updateDashboard();
}

function filterTerms() {
    const search = document.getElementById('terms-search').value.toLowerCase();
    const filter = document.getElementById('terms-filter').value;
    const cards = document.querySelectorAll('.term-card');

    cards.forEach(card => {
        const term = card.dataset.term.toLowerCase();
        const isLearned = appState.progress.termsLearned.includes(card.dataset.term);

        let showCard = true;

        // Apply search filter
        if (search && !term.includes(search)) {
            showCard = false;
        }

        // Apply status filter
        if (filter === 'learned' && !isLearned) {
            showCard = false;
        } else if (filter === 'not-learned' && isLearned) {
            showCard = false;
        }

        card.style.display = showCard ? 'block' : 'none';
    });
}

// Commands Tab Setup
function setupCommandsTab() {
    const searchInput = document.getElementById('commands-search');
    const copyAllBtn = document.getElementById('copy-all-commands');

    searchInput.addEventListener('input', filterCommands);
    copyAllBtn.addEventListener('click', copyAllCommands);
}

function loadCommands() {
    const commandsGrid = document.getElementById('commands-grid');
    const commands = chapterData.chapter_1.commands;

    commandsGrid.innerHTML = commands.map((cmd, index) => `
        <div class="command-card" data-command="${index}">
            <div class="command-header">
                <div class="command-name">${cmd.command}</div>
                <button class="copy-btn" onclick="copyCommand('${cmd.command}')">Copy</button>
            </div>
            <div class="command-purpose">${cmd.purpose}</div>
        </div>
    `).join('');
}

function filterCommands() {
    const search = document.getElementById('commands-search').value.toLowerCase();
    const cards = document.querySelectorAll('.command-card');

    cards.forEach(card => {
        const commandName = card.querySelector('.command-name').textContent.toLowerCase();
        const commandPurpose = card.querySelector('.command-purpose').textContent.toLowerCase();

        const shouldShow = commandName.includes(search) || commandPurpose.includes(search);
        card.style.display = shouldShow ? 'block' : 'none';
    });
}

function copyCommand(command) {
    navigator.clipboard.writeText(command).then(() => {
        showToast('Command copied to clipboard');
    });
}

function copyAllCommands() {
    const commands = chapterData.chapter_1.commands.map(cmd => cmd.command).join('\n');
    navigator.clipboard.writeText(commands).then(() => {
        showToast('All commands copied to clipboard');
        addActivity('Copied all commands');
    });
}

// Modal Management
function setupModals() {
    const noteModal = document.getElementById('note-modal');
    const closeBtn = noteModal.querySelector('.modal-close');
    const cancelBtn = document.getElementById('cancel-note');
    const saveBtn = document.getElementById('save-note');

    closeBtn.addEventListener('click', () => hideModal('note-modal'));
    cancelBtn.addEventListener('click', () => hideModal('note-modal'));
    saveBtn.addEventListener('click', saveNote);

    // Close on overlay click
    noteModal.addEventListener('click', (e) => {
        if (e.target === noteModal) {
            hideModal('note-modal');
        }
    });

    // FAB functionality
    document.getElementById('fab').addEventListener('click', () => {
        showModal('note-modal');
    });
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('show');
    document.getElementById('note-input').focus();
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
    document.getElementById('note-input').value = '';
}

function saveNote() {
    const noteText = document.getElementById('note-input').value.trim();
    if (noteText) {
        appState.progress.notes.push({
            content: noteText,
            timestamp: new Date().toISOString(),
            section: appState.currentSection,
            tab: appState.currentTab
        });

        saveProgress();
        hideModal('note-modal');
        addActivity('Added a note');
        showToast('Note saved successfully');
    }
}

// Keyboard Shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Only handle shortcuts when not in input fields
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        switch (e.key) {
            case 'ArrowLeft':
                if (appState.currentTab === 'learn') navigateSection(-1);
                else if (appState.currentTab === 'practice') navigateQuestion(-1);
                else if (appState.currentTab === 'review') navigateCard(-1);
                break;
            case 'ArrowRight':
                if (appState.currentTab === 'learn') navigateSection(1);
                else if (appState.currentTab === 'practice') navigateQuestion(1);
                else if (appState.currentTab === 'review') navigateCard(1);
                break;
            case ' ':
                if (appState.currentTab === 'review') {
                    e.preventDefault();
                    flipCard();
                }
                break;
            case 'n':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    showModal('note-modal');
                }
                break;
            case 't':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    appState.theme = appState.theme === 'light' ? 'dark' : 'light';
                    document.documentElement.setAttribute('data-theme', appState.theme);
                    localStorage.setItem('theme', appState.theme);
                    updateThemeIcon(document.querySelector('.theme-icon'));
                }
                break;
        }
    });
}

// Utility Functions
function startStudyTimer() {
    appState.studyTimer = setInterval(() => {
        appState.progress.studyTime += 1;
        document.getElementById('study-time').textContent = formatTime(appState.progress.studyTime);

        // Save progress every minute
        if (appState.progress.studyTime % 60 === 0) {
            saveProgress();
        }
    }, 1000);
}

function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}

function addActivity(text) {
    const activityList = document.getElementById('activity-list');
    const activityItem = document.createElement('div');
    activityItem.className = 'activity-item';
    activityItem.innerHTML = `
        <span class="activity-icon">📝</span>
        <span class="activity-text">${text}</span>
        <span class="activity-time">now</span>
    `;

    activityList.insertBefore(activityItem, activityList.firstChild);

    // Keep only last 10 activities
    while (activityList.children.length > 10) {
        activityList.removeChild(activityList.lastChild);
    }
}

function saveProgress() {
    localStorage.setItem('progress', JSON.stringify(appState.progress));
}

function resetProgress() {
    appState.progress = {
        sectionsRead: [],
        questionsAnswered: [],
        termsLearned: [],
        studyTime: 0,
        bookmarks: [],
        notes: [],
        wrongAnswers: []
    };
    appState.quiz = { answers: {}, showResults: false, completed: false };

    saveProgress();
    updateUI();
    addActivity('Reset all progress');
    showToast('Progress reset successfully');
}

function updateUI() {
    updateDashboard();
    if (appState.currentTab === 'learn') loadCurrentSection();
    if (appState.currentTab === 'practice') loadCurrentQuestion();
    if (appState.currentTab === 'review') loadCurrentCard();
    if (appState.currentTab === 'terms') loadTerms();
    if (appState.currentTab === 'commands') loadCommands();
}

function exportNotes() {
    const notes = appState.progress.notes;
    if (notes.length === 0) {
        alert('No notes to export!');
        return;
    }

    const content = notes.map((note, index) => `
Note ${index + 1}
Date: ${new Date(note.timestamp).toLocaleDateString()}
Section: ${note.section + 1} (${note.tab})
Content: ${note.content}
${'='.repeat(50)}
    `).join('\n');

    downloadTextFile('study-notes.txt', content);
    addActivity('Exported study notes');
}

function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function showToast(message) {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--bg-card);
        color: var(--text-primary);
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        z-index: 3000;
        opacity: 0;
        transform: translateY(-20px);
        transition: all 0.3s ease;
    `;

    document.body.appendChild(toast);

    // Show toast
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 100);

    // Hide toast
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
}