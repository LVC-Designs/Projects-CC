class QuizSystem {
    constructor(app) {
        this.app = app;
        this.currentQuiz = null;
        this.currentQuestion = 0;
        this.userAnswers = [];
        this.timeLeft = 0;
        this.timer = null;
        this.quizResults = null;
    }

    loadQuizPage() {
        const page = document.getElementById('quiz');
        page.innerHTML = `
            <header class="page-header">
                <h1>Practice Quiz</h1>
                <div class="header-actions">
                    <button class="btn secondary" id="importQuestions">
                        <i class="fas fa-upload"></i> Import Questions
                    </button>
                    <button class="btn secondary" id="createQuiz">
                        <i class="fas fa-plus-circle"></i> Create Quiz
                    </button>
                    <button class="btn primary" id="quickQuiz">
                        <i class="fas fa-bolt"></i> Quick Quiz
                    </button>
                </div>
            </header>

            <div class="quiz-dashboard" id="quizDashboard">
                <div class="quiz-selector">
                    <h3>Available Quizzes</h3>
                    <div id="quizList" class="quiz-grid">
                        ${this.renderQuizList()}
                    </div>
                </div>

                <div class="quiz-stats-section">
                    <h3>Quiz Statistics</h3>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-number" id="totalQuizzesTaken">0</div>
                            <div class="stat-label">Quizzes Taken</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number" id="averageScore">0%</div>
                            <div class="stat-label">Average Score</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number" id="bestScore">0%</div>
                            <div class="stat-label">Best Score</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number" id="totalQuestions">0</div>
                            <div class="stat-label">Questions Answered</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="quiz-taking-area" id="quizArea" style="display: none;">
                <div class="quiz-header">
                    <div class="quiz-info">
                        <h3 id="quizTitle">Quiz Title</h3>
                        <div class="quiz-progress">
                            <span id="questionProgress">1 / 10</span>
                            <div class="progress-bar">
                                <div class="progress-fill" id="quizProgressFill"></div>
                            </div>
                        </div>
                    </div>
                    <div class="quiz-timer" id="quizTimer">
                        <i class="fas fa-clock"></i>
                        <span id="timeRemaining">10:00</span>
                    </div>
                </div>

                <div class="question-container">
                    <div class="question-card" id="questionCard">
                        <div class="question-number" id="questionNumber">Question 1</div>
                        <div class="question-text" id="questionText">Loading question...</div>
                        <div class="question-image" id="questionImage" style="display: none;"></div>
                    </div>

                    <div class="answers-container" id="answersContainer">
                        <!-- Answers will be dynamically generated -->
                    </div>

                    <div class="question-controls">
                        <button class="btn secondary" id="prevQuestion" disabled>
                            <i class="fas fa-chevron-left"></i> Previous
                        </button>
                        <button class="btn primary" id="nextQuestion">
                            Next <i class="fas fa-chevron-right"></i>
                        </button>
                        <button class="btn success" id="submitQuiz" style="display: none;">
                            <i class="fas fa-check"></i> Submit Quiz
                        </button>
                    </div>
                </div>
            </div>

            <div class="quiz-results-area" id="quizResults" style="display: none;">
                <!-- Results will be shown here -->
            </div>

            <!-- Create Quiz Modal -->
            <div class="modal" id="createQuizModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Create New Quiz</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="createQuizForm">
                            <div class="form-group">
                                <label>Quiz Title:</label>
                                <input type="text" id="quizTitle" required>
                            </div>
                            <div class="form-group">
                                <label>Description:</label>
                                <textarea id="quizDescription" rows="3"></textarea>
                            </div>
                            <div class="form-group">
                                <label>Category:</label>
                                <select id="quizCategory">
                                    <option value="google">Google Cybersecurity</option>
                                    <option value="comptia">CompTIA Security+</option>
                                    <option value="general">General Security</option>
                                    <option value="custom">Custom</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Time Limit (minutes):</label>
                                <input type="number" id="quizTimeLimit" value="10" min="1" max="120">
                            </div>
                            <div class="modal-actions">
                                <button type="button" class="btn secondary modal-close">Cancel</button>
                                <button type="submit" class="btn primary">Create Quiz</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <!-- Quick Quiz Settings Modal -->
            <div class="modal" id="quickQuizModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Quick Quiz Settings</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="quickQuizForm">
                            <div class="form-group">
                                <label>Number of Questions:</label>
                                <select id="quickQuizQuestions">
                                    <option value="5">5 Questions</option>
                                    <option value="10" selected>10 Questions</option>
                                    <option value="15">15 Questions</option>
                                    <option value="20">20 Questions</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Category:</label>
                                <select id="quickQuizCategory">
                                    <option value="all">All Categories</option>
                                    <option value="google">Google Cybersecurity</option>
                                    <option value="comptia">CompTIA Security+</option>
                                    <option value="general">General Security</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Difficulty:</label>
                                <select id="quickQuizDifficulty">
                                    <option value="all">All Levels</option>
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Time Limit:</label>
                                <select id="quickQuizTime">
                                    <option value="0">No Limit</option>
                                    <option value="5">5 Minutes</option>
                                    <option value="10" selected>10 Minutes</option>
                                    <option value="15">15 Minutes</option>
                                    <option value="20">20 Minutes</option>
                                </select>
                            </div>
                            <div class="modal-actions">
                                <button type="button" class="btn secondary modal-close">Cancel</button>
                                <button type="submit" class="btn primary">Start Quiz</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        this.initQuizEvents();
        this.updateQuizStats();
    }

    initQuizEvents() {
        // Import questions
        document.getElementById('importQuestions').addEventListener('click', () => {
            this.importQuestions();
        });

        // Create quiz
        document.getElementById('createQuiz').addEventListener('click', () => {
            this.showCreateQuizModal();
        });

        // Quick quiz
        document.getElementById('quickQuiz').addEventListener('click', () => {
            this.showQuickQuizModal();
        });

        // Quiz navigation
        document.getElementById('prevQuestion').addEventListener('click', () => {
            this.previousQuestion();
        });

        document.getElementById('nextQuestion').addEventListener('click', () => {
            this.nextQuestion();
        });

        document.getElementById('submitQuiz').addEventListener('click', () => {
            this.submitQuiz();
        });

        // Form submissions
        document.getElementById('createQuizForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createNewQuiz();
        });

        document.getElementById('quickQuizForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.startQuickQuiz();
        });
    }

    renderQuizList() {
        const quizzes = this.app.studyData.quizzes || {};

        if (Object.keys(quizzes).length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-question-circle"></i>
                    <h3>No Quizzes Available</h3>
                    <p>Create your first quiz or import questions from JSON</p>
                    <button class="btn primary" onclick="document.getElementById('createQuiz').click()">
                        Create First Quiz
                    </button>
                </div>
            `;
        }

        return Object.entries(quizzes).map(([quizId, quiz]) => `
            <div class="quiz-card" onclick="window.cyberSecHub.quiz.startQuiz('${quizId}')">
                <div class="quiz-header">
                    <h4>${quiz.title}</h4>
                    <span class="question-count">${quiz.questions ? quiz.questions.length : 0} questions</span>
                </div>
                <p class="quiz-description">${quiz.description || 'No description'}</p>
                <div class="quiz-meta">
                    <span class="quiz-category">${quiz.category || 'General'}</span>
                    <span class="quiz-time">${quiz.timeLimit}min</span>
                    <div class="quiz-actions">
                        <button class="btn-small secondary" onclick="event.stopPropagation(); window.cyberSecHub.quiz.editQuiz('${quizId}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-small danger" onclick="event.stopPropagation(); window.cyberSecHub.quiz.deleteQuiz('${quizId}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="quiz-stats">
                    <div class="stat-small">
                        <span>Attempts: ${quiz.attempts || 0}</span>
                        <span>Best: ${quiz.bestScore || 0}%</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    startQuiz(quizId) {
        const quiz = this.app.studyData.quizzes[quizId];
        if (!quiz || !quiz.questions || quiz.questions.length === 0) {
            alert('This quiz has no questions available.');
            return;
        }

        this.currentQuiz = { ...quiz, id: quizId };
        this.currentQuestion = 0;
        this.userAnswers = [];
        this.quizResults = null;

        // Shuffle questions if enabled
        if (quiz.shuffleQuestions) {
            this.currentQuiz.questions = this.shuffleArray([...quiz.questions]);
        }

        // Show quiz area
        document.getElementById('quizDashboard').style.display = 'none';
        document.getElementById('quizArea').style.display = 'block';

        // Initialize timer
        if (quiz.timeLimit > 0) {
            this.timeLeft = quiz.timeLimit * 60; // Convert to seconds
            this.startTimer();
        } else {
            document.getElementById('quizTimer').style.display = 'none';
        }

        this.showCurrentQuestion();
    }

    startQuickQuiz() {
        const numQuestions = parseInt(document.getElementById('quickQuizQuestions').value);
        const category = document.getElementById('quickQuizCategory').value;
        const difficulty = document.getElementById('quickQuizDifficulty').value;
        const timeLimit = parseInt(document.getElementById('quickQuizTime').value);

        // Generate questions from available pool
        const questions = this.generateQuickQuizQuestions(numQuestions, category, difficulty);

        if (questions.length === 0) {
            alert('No questions available for the selected criteria. Please import some questions first.');
            return;
        }

        this.currentQuiz = {
            id: 'quick_' + Date.now(),
            title: 'Quick Quiz',
            questions: questions,
            timeLimit: timeLimit,
            isQuickQuiz: true
        };

        this.currentQuestion = 0;
        this.userAnswers = [];
        this.quizResults = null;

        this.app.closeModal();

        // Show quiz area
        document.getElementById('quizDashboard').style.display = 'none';
        document.getElementById('quizArea').style.display = 'block';

        // Initialize timer
        if (timeLimit > 0) {
            this.timeLeft = timeLimit * 60;
            this.startTimer();
        } else {
            document.getElementById('quizTimer').style.display = 'none';
        }

        this.showCurrentQuestion();
    }

    generateQuickQuizQuestions(count, category, difficulty) {
        // For now, return sample questions. In a real app, this would pull from a question bank
        const sampleQuestions = [
            {
                question: "What does CIA stand for in cybersecurity?",
                options: [
                    "Central Intelligence Agency",
                    "Confidentiality, Integrity, Availability",
                    "Computer Information Access",
                    "Cyber Intelligence Analysis"
                ],
                correct: 1,
                difficulty: "easy",
                category: "general"
            },
            {
                question: "Which port is commonly used for SSH?",
                options: ["21", "22", "23", "25"],
                correct: 1,
                difficulty: "easy",
                category: "general"
            },
            {
                question: "What is a firewall's primary function?",
                options: [
                    "To prevent viruses",
                    "To control network traffic",
                    "To encrypt data",
                    "To backup files"
                ],
                correct: 1,
                difficulty: "medium",
                category: "general"
            },
            {
                question: "Which of the following is a symmetric encryption algorithm?",
                options: ["RSA", "AES", "ECC", "Diffie-Hellman"],
                correct: 1,
                difficulty: "hard",
                category: "general"
            },
            {
                question: "What does SIEM stand for?",
                options: [
                    "Security Information Event Management",
                    "System Information Exchange Module",
                    "Security Intelligence Enhancement Method",
                    "System Integration Event Manager"
                ],
                correct: 0,
                difficulty: "medium",
                category: "general"
            }
        ];

        let filteredQuestions = sampleQuestions;

        // Filter by category
        if (category !== 'all') {
            filteredQuestions = filteredQuestions.filter(q => q.category === category);
        }

        // Filter by difficulty
        if (difficulty !== 'all') {
            filteredQuestions = filteredQuestions.filter(q => q.difficulty === difficulty);
        }

        // Shuffle and return requested count
        const shuffled = this.shuffleArray(filteredQuestions);
        return shuffled.slice(0, Math.min(count, shuffled.length));
    }

    showCurrentQuestion() {
        const question = this.currentQuiz.questions[this.currentQuestion];
        const totalQuestions = this.currentQuiz.questions.length;

        // Update progress
        document.getElementById('quizTitle').textContent = this.currentQuiz.title;
        document.getElementById('questionProgress').textContent = `${this.currentQuestion + 1} / ${totalQuestions}`;
        document.getElementById('quizProgressFill').style.width = `${((this.currentQuestion + 1) / totalQuestions) * 100}%`;

        // Update question
        document.getElementById('questionNumber').textContent = `Question ${this.currentQuestion + 1}`;
        document.getElementById('questionText').textContent = question.question;

        // Handle question image if present
        const imageContainer = document.getElementById('questionImage');
        if (question.image) {
            imageContainer.innerHTML = `<img src="${question.image}" alt="Question image">`;
            imageContainer.style.display = 'block';
        } else {
            imageContainer.style.display = 'none';
        }

        // Generate answer options
        this.generateAnswerOptions(question);

        // Update navigation buttons
        document.getElementById('prevQuestion').disabled = this.currentQuestion === 0;

        if (this.currentQuestion === totalQuestions - 1) {
            document.getElementById('nextQuestion').style.display = 'none';
            document.getElementById('submitQuiz').style.display = 'inline-flex';
        } else {
            document.getElementById('nextQuestion').style.display = 'inline-flex';
            document.getElementById('submitQuiz').style.display = 'none';
        }
    }

    generateAnswerOptions(question) {
        const container = document.getElementById('answersContainer');
        const questionType = question.type || 'multiple-choice';

        if (questionType === 'multiple-choice') {
            container.innerHTML = question.options.map((option, index) => `
                <div class="answer-option ${this.userAnswers[this.currentQuestion] === index ? 'selected' : ''}"
                     data-answer="${index}" onclick="window.cyberSecHub.quiz.selectAnswer(${index})">
                    <div class="option-letter">${String.fromCharCode(65 + index)}</div>
                    <div class="option-text">${option}</div>
                </div>
            `).join('');
        } else if (questionType === 'true-false') {
            container.innerHTML = `
                <div class="answer-option ${this.userAnswers[this.currentQuestion] === 0 ? 'selected' : ''}"
                     data-answer="0" onclick="window.cyberSecHub.quiz.selectAnswer(0)">
                    <div class="option-letter">T</div>
                    <div class="option-text">True</div>
                </div>
                <div class="answer-option ${this.userAnswers[this.currentQuestion] === 1 ? 'selected' : ''}"
                     data-answer="1" onclick="window.cyberSecHub.quiz.selectAnswer(1)">
                    <div class="option-letter">F</div>
                    <div class="option-text">False</div>
                </div>
            `;
        }
    }

    selectAnswer(answerIndex) {
        this.userAnswers[this.currentQuestion] = answerIndex;

        // Update UI
        document.querySelectorAll('.answer-option').forEach(option => {
            option.classList.remove('selected');
        });

        document.querySelector(`[data-answer="${answerIndex}"]`).classList.add('selected');
    }

    nextQuestion() {
        if (this.currentQuestion < this.currentQuiz.questions.length - 1) {
            this.currentQuestion++;
            this.showCurrentQuestion();
        }
    }

    previousQuestion() {
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.showCurrentQuestion();
        }
    }

    startTimer() {
        document.getElementById('quizTimer').style.display = 'flex';

        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerDisplay();

            if (this.timeLeft <= 0) {
                this.submitQuiz();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('timeRemaining').textContent = timeString;

        // Add warning styles for low time
        const timerElement = document.getElementById('quizTimer');
        if (this.timeLeft <= 60) {
            timerElement.classList.add('warning');
        } else if (this.timeLeft <= 300) {
            timerElement.classList.add('caution');
        }
    }

    submitQuiz() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }

        this.calculateResults();
        this.showResults();
        this.saveQuizAttempt();
    }

    calculateResults() {
        let correctCount = 0;
        const totalQuestions = this.currentQuiz.questions.length;
        const questionResults = [];

        this.currentQuiz.questions.forEach((question, index) => {
            const userAnswer = this.userAnswers[index];
            const isCorrect = userAnswer === question.correct;

            if (isCorrect) {
                correctCount++;
            }

            questionResults.push({
                question: question.question,
                userAnswer: userAnswer !== undefined ? question.options[userAnswer] : 'No answer',
                correctAnswer: question.options[question.correct],
                isCorrect: isCorrect,
                explanation: question.explanation || ''
            });
        });

        this.quizResults = {
            score: Math.round((correctCount / totalQuestions) * 100),
            correctCount,
            totalQuestions,
            questionResults,
            timeTaken: this.currentQuiz.timeLimit ? (this.currentQuiz.timeLimit * 60) - this.timeLeft : null
        };
    }

    showResults() {
        const resultsArea = document.getElementById('quizResults');
        const { score, correctCount, totalQuestions, questionResults, timeTaken } = this.quizResults;

        resultsArea.innerHTML = `
            <div class="quiz-results-content">
                <div class="results-header">
                    <h2>Quiz Complete!</h2>
                    <div class="score-display ${score >= 80 ? 'excellent' : score >= 60 ? 'good' : 'needs-improvement'}">
                        <div class="score-circle">
                            <span class="score-number">${score}%</span>
                        </div>
                        <div class="score-text">
                            <p>${correctCount} out of ${totalQuestions} correct</p>
                            ${timeTaken ? `<p>Time: ${Math.floor(timeTaken / 60)}:${(timeTaken % 60).toString().padStart(2, '0')}</p>` : ''}
                        </div>
                    </div>
                </div>

                <div class="results-actions">
                    <button class="btn primary" onclick="window.cyberSecHub.quiz.retakeQuiz()">
                        <i class="fas fa-redo"></i> Retake Quiz
                    </button>
                    <button class="btn secondary" onclick="window.cyberSecHub.quiz.backToQuizzes()">
                        <i class="fas fa-list"></i> Back to Quizzes
                    </button>
                    <button class="btn secondary" onclick="window.cyberSecHub.quiz.reviewAnswers()">
                        <i class="fas fa-eye"></i> Review Answers
                    </button>
                </div>

                <div class="question-review" id="questionReview" style="display: none;">
                    <h3>Answer Review</h3>
                    ${questionResults.map((result, index) => `
                        <div class="review-item ${result.isCorrect ? 'correct' : 'incorrect'}">
                            <div class="review-header">
                                <span class="question-num">Q${index + 1}</span>
                                <span class="result-icon">
                                    <i class="fas fa-${result.isCorrect ? 'check' : 'times'}"></i>
                                </span>
                            </div>
                            <div class="review-content">
                                <p class="review-question">${result.question}</p>
                                <p class="review-answer user-answer">Your answer: ${result.userAnswer}</p>
                                ${!result.isCorrect ? `<p class="review-answer correct-answer">Correct answer: ${result.correctAnswer}</p>` : ''}
                                ${result.explanation ? `<p class="review-explanation">${result.explanation}</p>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        // Hide quiz area and show results
        document.getElementById('quizArea').style.display = 'none';
        resultsArea.style.display = 'block';
    }

    reviewAnswers() {
        const reviewSection = document.getElementById('questionReview');
        reviewSection.style.display = reviewSection.style.display === 'none' ? 'block' : 'none';
    }

    retakeQuiz() {
        if (this.currentQuiz.isQuickQuiz) {
            this.showQuickQuizModal();
        } else {
            this.startQuiz(this.currentQuiz.id);
        }
    }

    backToQuizzes() {
        document.getElementById('quizResults').style.display = 'none';
        document.getElementById('quizDashboard').style.display = 'block';

        // Refresh quiz list and stats
        document.getElementById('quizList').innerHTML = this.renderQuizList();
        this.updateQuizStats();
    }

    saveQuizAttempt() {
        if (!this.app.studyData.quizHistory) {
            this.app.studyData.quizHistory = [];
        }

        const attempt = {
            quizId: this.currentQuiz.id,
            quizTitle: this.currentQuiz.title,
            score: this.quizResults.score,
            correctCount: this.quizResults.correctCount,
            totalQuestions: this.quizResults.totalQuestions,
            timeTaken: this.quizResults.timeTaken,
            date: new Date().toISOString(),
            isQuickQuiz: this.currentQuiz.isQuickQuiz || false
        };

        this.app.studyData.quizHistory.push(attempt);

        // Update quiz statistics if it's not a quick quiz
        if (!this.currentQuiz.isQuickQuiz && this.app.studyData.quizzes[this.currentQuiz.id]) {
            const quiz = this.app.studyData.quizzes[this.currentQuiz.id];
            quiz.attempts = (quiz.attempts || 0) + 1;
            quiz.bestScore = Math.max(quiz.bestScore || 0, this.quizResults.score);
        }

        this.app.saveStudyData();
    }

    updateQuizStats() {
        const history = this.app.studyData.quizHistory || [];

        if (history.length === 0) {
            document.getElementById('totalQuizzesTaken').textContent = '0';
            document.getElementById('averageScore').textContent = '0%';
            document.getElementById('bestScore').textContent = '0%';
            document.getElementById('totalQuestions').textContent = '0';
            return;
        }

        const totalQuizzes = history.length;
        const totalQuestions = history.reduce((sum, attempt) => sum + attempt.totalQuestions, 0);
        const averageScore = Math.round(history.reduce((sum, attempt) => sum + attempt.score, 0) / totalQuizzes);
        const bestScore = Math.max(...history.map(attempt => attempt.score));

        document.getElementById('totalQuizzesTaken').textContent = totalQuizzes;
        document.getElementById('averageScore').textContent = `${averageScore}%`;
        document.getElementById('bestScore').textContent = `${bestScore}%`;
        document.getElementById('totalQuestions').textContent = totalQuestions;
    }

    showCreateQuizModal() {
        document.getElementById('createQuizModal').classList.add('show');
    }

    showQuickQuizModal() {
        document.getElementById('quickQuizModal').classList.add('show');
    }

    createNewQuiz() {
        const title = document.getElementById('quizTitle').value;
        const description = document.getElementById('quizDescription').value;
        const category = document.getElementById('quizCategory').value;
        const timeLimit = parseInt(document.getElementById('quizTimeLimit').value);

        const quizId = Date.now().toString();

        if (!this.app.studyData.quizzes) {
            this.app.studyData.quizzes = {};
        }

        this.app.studyData.quizzes[quizId] = {
            title,
            description,
            category,
            timeLimit,
            questions: [],
            attempts: 0,
            bestScore: 0,
            created: new Date().toISOString()
        };

        this.app.saveStudyData();
        this.app.closeModal();

        // Refresh quiz list
        document.getElementById('quizList').innerHTML = this.renderQuizList();

        // Clear form
        document.getElementById('createQuizForm').reset();

        alert(`Quiz "${title}" created successfully! You can now add questions to it.`);
    }

    importQuestions() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';

        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        this.processImportedQuestions(data);
                    } catch (error) {
                        alert('Error reading file. Please check the JSON format.');
                    }
                };
                reader.readAsText(file);
            }
        };

        input.click();
    }

    processImportedQuestions(data) {
        if (!this.app.studyData.quizzes) {
            this.app.studyData.quizzes = {};
        }

        if (data.quizzes) {
            // Import multiple quizzes
            Object.entries(data.quizzes).forEach(([title, quizData]) => {
                const quizId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
                this.app.studyData.quizzes[quizId] = {
                    title: title,
                    description: quizData.description || `Imported quiz: ${title}`,
                    category: quizData.category || 'imported',
                    timeLimit: quizData.timeLimit || 10,
                    questions: quizData.questions || [],
                    attempts: 0,
                    bestScore: 0,
                    created: new Date().toISOString()
                };
            });
        } else if (data.questions || Array.isArray(data)) {
            // Import questions into a new quiz
            const questions = data.questions || data;
            const quizId = Date.now().toString();

            this.app.studyData.quizzes[quizId] = {
                title: data.title || 'Imported Quiz',
                description: data.description || 'Imported question set',
                category: data.category || 'imported',
                timeLimit: data.timeLimit || 10,
                questions: questions,
                attempts: 0,
                bestScore: 0,
                created: new Date().toISOString()
            };
        }

        this.app.saveStudyData();
        document.getElementById('quizList').innerHTML = this.renderQuizList();
        alert('Questions imported successfully!');
    }

    deleteQuiz(quizId) {
        if (confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
            delete this.app.studyData.quizzes[quizId];
            this.app.saveStudyData();
            document.getElementById('quizList').innerHTML = this.renderQuizList();
            this.updateQuizStats();
        }
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// Add quiz-specific styles
const quizStyles = `
    .quiz-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
    }

    .quiz-card {
        background: var(--surface-color);
        border: 1px solid var(--border-color);
        border-radius: 0.5rem;
        padding: 1.5rem;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: var(--shadow);
    }

    .quiz-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-lg);
        border-color: var(--primary-color);
    }

    .quiz-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }

    .quiz-header h4 {
        margin: 0;
        color: var(--text-color);
    }

    .question-count {
        background: var(--primary-color);
        color: white;
        padding: 0.25rem 0.5rem;
        border-radius: 1rem;
        font-size: 0.75rem;
    }

    .quiz-description {
        color: var(--text-muted);
        font-size: 0.875rem;
        margin-bottom: 1rem;
    }

    .quiz-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }

    .quiz-category,
    .quiz-time {
        background: var(--border-color);
        color: var(--text-muted);
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        font-size: 0.75rem;
    }

    .quiz-stats {
        margin-top: 0.5rem;
        padding-top: 0.5rem;
        border-top: 1px solid var(--border-color);
    }

    .stat-small {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: var(--text-muted);
    }

    .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
    }

    .stat-card {
        background: var(--surface-color);
        border: 1px solid var(--border-color);
        border-radius: 0.5rem;
        padding: 1rem;
        text-align: center;
        box-shadow: var(--shadow);
    }

    .stat-card .stat-number {
        font-size: 2rem;
        font-weight: 700;
        color: var(--primary-color);
        display: block;
    }

    .stat-card .stat-label {
        color: var(--text-muted);
        font-size: 0.875rem;
        margin-top: 0.25rem;
    }

    .quiz-taking-area {
        max-width: 800px;
        margin: 0 auto;
    }

    .quiz-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        padding: 1rem;
        background: var(--surface-color);
        border-radius: 0.5rem;
        border: 1px solid var(--border-color);
    }

    .quiz-timer {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--text-color);
        font-weight: 600;
    }

    .quiz-timer.caution {
        color: var(--warning-color);
    }

    .quiz-timer.warning {
        color: var(--danger-color);
        animation: pulse 1s infinite;
    }

    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }

    .question-container {
        margin-bottom: 2rem;
    }

    .question-card {
        background: var(--surface-color);
        border: 1px solid var(--border-color);
        border-radius: 0.5rem;
        padding: 2rem;
        margin-bottom: 1.5rem;
        box-shadow: var(--shadow);
    }

    .question-number {
        color: var(--primary-color);
        font-size: 0.875rem;
        font-weight: 600;
        margin-bottom: 1rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    .question-text {
        font-size: 1.125rem;
        line-height: 1.6;
        color: var(--text-color);
        margin-bottom: 1rem;
    }

    .question-image img {
        max-width: 100%;
        height: auto;
        border-radius: 0.5rem;
        margin-top: 1rem;
    }

    .answers-container {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-bottom: 2rem;
    }

    .answer-option {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        background: var(--bg-color);
        border: 2px solid var(--border-color);
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .answer-option:hover {
        border-color: var(--primary-color);
        background: rgba(37, 99, 235, 0.05);
    }

    .answer-option.selected {
        border-color: var(--primary-color);
        background: rgba(37, 99, 235, 0.1);
    }

    .option-letter {
        width: 2rem;
        height: 2rem;
        background: var(--border-color);
        color: var(--text-color);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        flex-shrink: 0;
    }

    .answer-option.selected .option-letter {
        background: var(--primary-color);
        color: white;
    }

    .option-text {
        flex: 1;
        color: var(--text-color);
    }

    .question-controls {
        display: flex;
        justify-content: center;
        gap: 1rem;
    }

    .quiz-results-content {
        max-width: 800px;
        margin: 0 auto;
        padding: 2rem;
    }

    .results-header {
        text-align: center;
        margin-bottom: 3rem;
    }

    .results-header h2 {
        margin-bottom: 2rem;
        color: var(--text-color);
    }

    .score-display {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 2rem;
        padding: 2rem;
        background: var(--surface-color);
        border-radius: 1rem;
        box-shadow: var(--shadow-lg);
    }

    .score-circle {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 2rem;
        font-weight: bold;
        color: white;
        background: var(--text-muted);
    }

    .score-display.excellent .score-circle {
        background: var(--success-color);
    }

    .score-display.good .score-circle {
        background: var(--warning-color);
    }

    .score-display.needs-improvement .score-circle {
        background: var(--danger-color);
    }

    .score-text {
        text-align: left;
    }

    .score-text p {
        margin: 0.25rem 0;
        color: var(--text-color);
    }

    .results-actions {
        display: flex;
        justify-content: center;
        gap: 1rem;
        margin: 2rem 0;
    }

    .question-review {
        margin-top: 2rem;
    }

    .review-item {
        background: var(--surface-color);
        border: 1px solid var(--border-color);
        border-radius: 0.5rem;
        padding: 1.5rem;
        margin-bottom: 1rem;
        border-left: 4px solid var(--border-color);
    }

    .review-item.correct {
        border-left-color: var(--success-color);
    }

    .review-item.incorrect {
        border-left-color: var(--danger-color);
    }

    .review-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }

    .question-num {
        font-weight: 600;
        color: var(--primary-color);
    }

    .result-icon {
        font-size: 1.25rem;
    }

    .review-item.correct .result-icon {
        color: var(--success-color);
    }

    .review-item.incorrect .result-icon {
        color: var(--danger-color);
    }

    .review-question {
        font-weight: 600;
        margin-bottom: 0.5rem;
        color: var(--text-color);
    }

    .review-answer {
        margin: 0.25rem 0;
        font-size: 0.875rem;
    }

    .user-answer {
        color: var(--text-muted);
    }

    .correct-answer {
        color: var(--success-color);
        font-weight: 500;
    }

    .review-explanation {
        margin-top: 0.5rem;
        padding: 0.75rem;
        background: rgba(37, 99, 235, 0.05);
        border-radius: 0.25rem;
        font-size: 0.875rem;
        color: var(--text-color);
    }

    @media (max-width: 768px) {
        .quiz-grid {
            grid-template-columns: 1fr;
        }

        .stats-grid {
            grid-template-columns: repeat(2, 1fr);
        }

        .quiz-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
        }

        .score-display {
            flex-direction: column;
            gap: 1rem;
        }

        .results-actions {
            flex-direction: column;
            align-items: center;
        }

        .question-controls {
            flex-direction: column;
            align-items: center;
        }
    }
`;

// Add styles to head
const quizStyleSheet = document.createElement('style');
quizStyleSheet.textContent = quizStyles;
document.head.appendChild(quizStyleSheet);