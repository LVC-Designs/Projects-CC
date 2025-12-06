class FlashcardSystem {
    constructor(app) {
        this.app = app;
        this.currentDeck = null;
        this.currentCard = 0;
        this.showingBack = false;
        this.sessionStats = { correct: 0, incorrect: 0, total: 0 };
    }

    loadFlashcardsPage() {
        const page = document.getElementById('flashcards');
        page.innerHTML = `
            <header class="page-header">
                <h1>Vocabulary Flashcards</h1>
                <div class="header-actions">
                    <button class="btn secondary" id="importFlashcards">
                        <i class="fas fa-upload"></i> Import JSON
                    </button>
                    <button class="btn secondary" id="createDeck">
                        <i class="fas fa-plus-circle"></i> Create Deck
                    </button>
                    <button class="btn primary" id="addFlashcard">
                        <i class="fas fa-plus"></i> Add Card
                    </button>
                </div>
            </header>

            <div class="flashcard-dashboard">
                <div class="deck-selector">
                    <h3>Available Decks</h3>
                    <div id="deckList" class="deck-grid">
                        ${this.renderDeckList()}
                    </div>
                </div>

                <div class="flashcard-study-area" id="studyArea" style="display: none;">
                    <div class="study-header">
                        <h3 id="deckTitle">Study Deck</h3>
                        <div class="study-progress">
                            <span id="cardProgress">1 / 10</span>
                            <div class="progress-bar">
                                <div class="progress-fill" id="studyProgress"></div>
                            </div>
                        </div>
                    </div>

                    <div class="flashcard" id="flashcard">
                        <div class="card-content front" id="cardFront">
                            <div class="card-text">Click to start studying</div>
                        </div>
                        <div class="card-content back" id="cardBack">
                            <div class="card-text">Back of card</div>
                        </div>
                    </div>

                    <div class="study-controls">
                        <button class="btn secondary" id="prevCard">
                            <i class="fas fa-chevron-left"></i> Previous
                        </button>
                        <button class="btn primary flip-btn" id="flipCard">
                            <i class="fas fa-sync-alt"></i> Flip
                        </button>
                        <button class="btn secondary" id="nextCard">
                            Next <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>

                    <div class="difficulty-controls" id="difficultyControls" style="display: none;">
                        <p>How well did you know this?</p>
                        <button class="btn danger" data-difficulty="hard">
                            <i class="fas fa-times"></i> Hard
                        </button>
                        <button class="btn warning" data-difficulty="medium">
                            <i class="fas fa-circle"></i> Medium
                        </button>
                        <button class="btn success" data-difficulty="easy">
                            <i class="fas fa-check"></i> Easy
                        </button>
                    </div>

                    <div class="study-stats">
                        <div class="stat-item">
                            <span class="stat-number" id="correctCount">0</span>
                            <span class="stat-label">Correct</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number" id="incorrectCount">0</span>
                            <span class="stat-label">Need Review</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number" id="totalCards">0</span>
                            <span class="stat-label">Total Cards</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add/Edit Card Modal -->
            <div class="modal" id="cardModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="cardModalTitle">Add New Card</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="cardForm">
                            <div class="form-group">
                                <label>Deck:</label>
                                <select id="cardDeck" required>
                                    <option value="">Select a deck</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Front (Question/Term):</label>
                                <textarea id="cardFrontText" rows="3" required></textarea>
                            </div>
                            <div class="form-group">
                                <label>Back (Answer/Definition):</label>
                                <textarea id="cardBackText" rows="4" required></textarea>
                            </div>
                            <div class="form-group">
                                <label>Category (optional):</label>
                                <input type="text" id="cardCategory">
                            </div>
                            <div class="modal-actions">
                                <button type="button" class="btn secondary modal-close">Cancel</button>
                                <button type="submit" class="btn primary">Save Card</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <!-- Create Deck Modal -->
            <div class="modal" id="deckModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Create New Deck</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="deckForm">
                            <div class="form-group">
                                <label>Deck Name:</label>
                                <input type="text" id="deckName" required>
                            </div>
                            <div class="form-group">
                                <label>Description:</label>
                                <textarea id="deckDescription" rows="3"></textarea>
                            </div>
                            <div class="form-group">
                                <label>Category:</label>
                                <select id="deckCategory">
                                    <option value="google">Google Cybersecurity</option>
                                    <option value="comptia">CompTIA Security+</option>
                                    <option value="general">General Security</option>
                                    <option value="custom">Custom</option>
                                </select>
                            </div>
                            <div class="modal-actions">
                                <button type="button" class="btn secondary modal-close">Cancel</button>
                                <button type="submit" class="btn primary">Create Deck</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        this.initFlashcardEvents();
    }

    initFlashcardEvents() {
        // Import JSON
        document.getElementById('importFlashcards').addEventListener('click', () => {
            this.importFlashcards();
        });

        // Create deck
        document.getElementById('createDeck').addEventListener('click', () => {
            this.showCreateDeckModal();
        });

        // Add card
        document.getElementById('addFlashcard').addEventListener('click', () => {
            this.showAddCardModal();
        });

        // Study controls
        document.getElementById('flipCard').addEventListener('click', () => {
            this.flipCard();
        });

        document.getElementById('prevCard').addEventListener('click', () => {
            this.previousCard();
        });

        document.getElementById('nextCard').addEventListener('click', () => {
            this.nextCard();
        });

        // Difficulty rating
        document.querySelectorAll('[data-difficulty]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.rateCard(e.target.dataset.difficulty);
            });
        });

        // Form submissions
        document.getElementById('cardForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCard();
        });

        document.getElementById('deckForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createDeck();
        });
    }

    renderDeckList() {
        const flashcards = this.app.studyData.flashcards;
        if (!flashcards || Object.keys(flashcards).length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-cards-blank"></i>
                    <h3>No Decks Available</h3>
                    <p>Create your first deck or import from JSON</p>
                    <button class="btn primary" onclick="document.getElementById('createDeck').click()">
                        Create First Deck
                    </button>
                </div>
            `;
        }

        return Object.entries(flashcards).map(([deckId, deck]) => `
            <div class="deck-card" onclick="window.cyberSecHub.flashcards.startStudying('${deckId}')">
                <div class="deck-header">
                    <h4>${deck.name}</h4>
                    <span class="card-count">${deck.cards ? deck.cards.length : 0} cards</span>
                </div>
                <p class="deck-description">${deck.description || 'No description'}</p>
                <div class="deck-meta">
                    <span class="deck-category">${deck.category || 'General'}</span>
                    <div class="deck-actions">
                        <button class="btn-small secondary" onclick="event.stopPropagation(); window.cyberSecHub.flashcards.editDeck('${deckId}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-small danger" onclick="event.stopPropagation(); window.cyberSecHub.flashcards.deleteDeck('${deckId}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    startStudying(deckId) {
        const deck = this.app.studyData.flashcards[deckId];
        if (!deck || !deck.cards || deck.cards.length === 0) {
            alert('This deck has no cards to study.');
            return;
        }

        this.currentDeck = deckId;
        this.currentCard = 0;
        this.showingBack = false;
        this.sessionStats = { correct: 0, incorrect: 0, total: deck.cards.length };

        document.querySelector('.deck-selector').style.display = 'none';
        document.getElementById('studyArea').style.display = 'block';

        document.getElementById('deckTitle').textContent = deck.name;
        this.updateStudyInterface();
        this.showCurrentCard();
    }

    showCurrentCard() {
        const deck = this.app.studyData.flashcards[this.currentDeck];
        const card = deck.cards[this.currentCard];

        document.getElementById('cardFront').innerHTML = `<div class="card-text">${card.front}</div>`;
        document.getElementById('cardBack').innerHTML = `<div class="card-text">${card.back}</div>`;

        // Reset card state
        this.showingBack = false;
        document.getElementById('flashcard').classList.remove('flipped');
        document.getElementById('difficultyControls').style.display = 'none';

        this.updateStudyProgress();
    }

    flipCard() {
        const flashcard = document.getElementById('flashcard');
        flashcard.classList.toggle('flipped');
        this.showingBack = !this.showingBack;

        if (this.showingBack) {
            document.getElementById('difficultyControls').style.display = 'block';
        }
    }

    rateCard(difficulty) {
        const card = this.app.studyData.flashcards[this.currentDeck].cards[this.currentCard];

        // Update card statistics
        if (!card.stats) card.stats = { reviews: 0, correct: 0, lastReviewed: null };

        card.stats.reviews++;
        card.stats.lastReviewed = new Date().toISOString();

        if (difficulty === 'easy') {
            card.stats.correct++;
            this.sessionStats.correct++;
        } else {
            this.sessionStats.incorrect++;
        }

        // Update difficulty for spaced repetition
        card.difficulty = difficulty;
        card.nextReview = this.calculateNextReview(difficulty);

        this.app.saveStudyData();
        this.updateSessionStats();

        // Auto-advance to next card
        setTimeout(() => this.nextCard(), 500);
    }

    calculateNextReview(difficulty) {
        const now = new Date();
        const intervals = { easy: 7, medium: 3, hard: 1 }; // days
        now.setDate(now.getDate() + intervals[difficulty]);
        return now.toISOString();
    }

    nextCard() {
        const deck = this.app.studyData.flashcards[this.currentDeck];
        if (this.currentCard < deck.cards.length - 1) {
            this.currentCard++;
            this.showCurrentCard();
        } else {
            this.endStudySession();
        }
    }

    previousCard() {
        if (this.currentCard > 0) {
            this.currentCard--;
            this.showCurrentCard();
        }
    }

    endStudySession() {
        const { correct, incorrect, total } = this.sessionStats;
        const percentage = Math.round((correct / total) * 100);

        const resultsHtml = `
            <div class="study-results">
                <h3>Study Session Complete!</h3>
                <div class="results-stats">
                    <div class="stat-circle ${percentage >= 70 ? 'success' : percentage >= 50 ? 'warning' : 'danger'}">
                        <span class="percentage">${percentage}%</span>
                    </div>
                </div>
                <p>You got ${correct} out of ${total} cards correct.</p>
                <div class="results-actions">
                    <button class="btn primary" onclick="window.cyberSecHub.flashcards.restartDeck()">
                        Study Again
                    </button>
                    <button class="btn secondary" onclick="window.cyberSecHub.flashcards.backToDecks()">
                        Back to Decks
                    </button>
                </div>
            </div>
        `;

        document.getElementById('studyArea').innerHTML = resultsHtml;
    }

    updateStudyInterface() {
        this.updateStudyProgress();
        this.updateSessionStats();
    }

    updateStudyProgress() {
        const deck = this.app.studyData.flashcards[this.currentDeck];
        const progress = ((this.currentCard + 1) / deck.cards.length) * 100;

        document.getElementById('cardProgress').textContent = `${this.currentCard + 1} / ${deck.cards.length}`;
        document.getElementById('studyProgress').style.width = `${progress}%`;
    }

    updateSessionStats() {
        document.getElementById('correctCount').textContent = this.sessionStats.correct;
        document.getElementById('incorrectCount').textContent = this.sessionStats.incorrect;
        document.getElementById('totalCards').textContent = this.sessionStats.total;
    }

    restartDeck() {
        this.startStudying(this.currentDeck);
    }

    backToDecks() {
        document.querySelector('.deck-selector').style.display = 'block';
        document.getElementById('studyArea').style.display = 'none';
        document.getElementById('deckList').innerHTML = this.renderDeckList();
    }

    showCreateDeckModal() {
        document.getElementById('deckModal').classList.add('show');
    }

    showAddCardModal() {
        // Populate deck selector
        const deckSelect = document.getElementById('cardDeck');
        const flashcards = this.app.studyData.flashcards || {};

        deckSelect.innerHTML = '<option value="">Select a deck</option>';
        Object.entries(flashcards).forEach(([id, deck]) => {
            deckSelect.innerHTML += `<option value="${id}">${deck.name}</option>`;
        });

        document.getElementById('cardModal').classList.add('show');
    }

    createDeck() {
        const name = document.getElementById('deckName').value;
        const description = document.getElementById('deckDescription').value;
        const category = document.getElementById('deckCategory').value;

        const deckId = Date.now().toString();
        if (!this.app.studyData.flashcards) {
            this.app.studyData.flashcards = {};
        }

        this.app.studyData.flashcards[deckId] = {
            name,
            description,
            category,
            cards: [],
            created: new Date().toISOString()
        };

        this.app.saveStudyData();
        this.app.closeModal();
        document.getElementById('deckList').innerHTML = this.renderDeckList();

        // Clear form
        document.getElementById('deckForm').reset();
    }

    saveCard() {
        const deckId = document.getElementById('cardDeck').value;
        const front = document.getElementById('cardFrontText').value;
        const back = document.getElementById('cardBackText').value;
        const category = document.getElementById('cardCategory').value;

        if (!deckId) {
            alert('Please select a deck');
            return;
        }

        const card = {
            id: Date.now().toString(),
            front,
            back,
            category,
            created: new Date().toISOString(),
            stats: { reviews: 0, correct: 0, lastReviewed: null }
        };

        this.app.studyData.flashcards[deckId].cards.push(card);
        this.app.saveStudyData();
        this.app.closeModal();

        // Update deck list if visible
        if (document.querySelector('.deck-selector').style.display !== 'none') {
            document.getElementById('deckList').innerHTML = this.renderDeckList();
        }

        // Clear form
        document.getElementById('cardForm').reset();
    }

    importFlashcards() {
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
                        this.processImportedData(data);
                    } catch (error) {
                        alert('Error reading file. Please check the JSON format.');
                    }
                };
                reader.readAsText(file);
            }
        };

        input.click();
    }

    processImportedData(data) {
        if (!this.app.studyData.flashcards) {
            this.app.studyData.flashcards = {};
        }

        if (data.decks) {
            // Import multiple decks
            Object.entries(data.decks).forEach(([deckName, cards]) => {
                const deckId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
                this.app.studyData.flashcards[deckId] = {
                    name: deckName,
                    description: `Imported deck: ${deckName}`,
                    category: 'imported',
                    cards: cards.map(card => ({
                        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                        front: card.term || card.question || card.front,
                        back: card.definition || card.answer || card.back,
                        category: card.category || '',
                        created: new Date().toISOString(),
                        stats: { reviews: 0, correct: 0, lastReviewed: null }
                    })),
                    created: new Date().toISOString()
                };
            });
        } else if (data.cards || Array.isArray(data)) {
            // Import single deck
            const deckId = Date.now().toString();
            const cards = data.cards || data;

            this.app.studyData.flashcards[deckId] = {
                name: data.name || 'Imported Deck',
                description: data.description || 'Imported flashcard deck',
                category: data.category || 'imported',
                cards: cards.map(card => ({
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                    front: card.term || card.question || card.front,
                    back: card.definition || card.answer || card.back,
                    category: card.category || '',
                    created: new Date().toISOString(),
                    stats: { reviews: 0, correct: 0, lastReviewed: null }
                })),
                created: new Date().toISOString()
            };
        }

        this.app.saveStudyData();
        document.getElementById('deckList').innerHTML = this.renderDeckList();
        alert('Flashcards imported successfully!');
    }

    deleteDeck(deckId) {
        if (confirm('Are you sure you want to delete this deck? This action cannot be undone.')) {
            delete this.app.studyData.flashcards[deckId];
            this.app.saveStudyData();
            document.getElementById('deckList').innerHTML = this.renderDeckList();
        }
    }
}

// Add flashcard-specific styles
const flashcardStyles = `
    .flashcard-dashboard {
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }

    .deck-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
    }

    .deck-card {
        background: var(--surface-color);
        border: 1px solid var(--border-color);
        border-radius: 0.5rem;
        padding: 1.5rem;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: var(--shadow);
    }

    .deck-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-lg);
        border-color: var(--primary-color);
    }

    .deck-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }

    .deck-header h4 {
        margin: 0;
        color: var(--text-color);
    }

    .card-count {
        background: var(--primary-color);
        color: white;
        padding: 0.25rem 0.5rem;
        border-radius: 1rem;
        font-size: 0.75rem;
    }

    .deck-description {
        color: var(--text-muted);
        font-size: 0.875rem;
        margin-bottom: 1rem;
    }

    .deck-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .deck-category {
        background: var(--border-color);
        color: var(--text-muted);
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        font-size: 0.75rem;
    }

    .deck-actions {
        display: flex;
        gap: 0.5rem;
    }

    .btn-small {
        padding: 0.25rem 0.5rem;
        font-size: 0.75rem;
        border: 1px solid var(--border-color);
        background: var(--surface-color);
        color: var(--text-color);
        border-radius: 0.25rem;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .btn-small.danger:hover {
        background: var(--danger-color);
        color: white;
    }

    .flashcard-study-area {
        max-width: 800px;
        margin: 0 auto;
    }

    .study-header {
        text-align: center;
        margin-bottom: 2rem;
    }

    .study-progress {
        margin-top: 1rem;
    }

    .flashcard {
        width: 100%;
        height: 300px;
        margin: 2rem 0;
        perspective: 1000px;
        cursor: pointer;
    }

    .card-content {
        width: 100%;
        height: 100%;
        position: absolute;
        backface-visibility: hidden;
        transition: transform 0.6s;
        border-radius: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        box-shadow: var(--shadow-lg);
    }

    .card-content.front {
        background: var(--primary-color);
        color: white;
    }

    .card-content.back {
        background: var(--surface-color);
        color: var(--text-color);
        border: 1px solid var(--border-color);
        transform: rotateY(180deg);
    }

    .flashcard.flipped .card-content.front {
        transform: rotateY(180deg);
    }

    .flashcard.flipped .card-content.back {
        transform: rotateY(0deg);
    }

    .card-text {
        text-align: center;
        font-size: 1.25rem;
        line-height: 1.5;
    }

    .study-controls {
        display: flex;
        justify-content: center;
        gap: 1rem;
        margin: 2rem 0;
    }

    .flip-btn {
        min-width: 120px;
    }

    .difficulty-controls {
        text-align: center;
        margin: 2rem 0;
        padding: 1rem;
        background: var(--surface-color);
        border-radius: 0.5rem;
        border: 1px solid var(--border-color);
    }

    .difficulty-controls p {
        margin-bottom: 1rem;
        color: var(--text-color);
    }

    .difficulty-controls .btn {
        margin: 0 0.5rem;
    }

    .study-stats {
        display: flex;
        justify-content: center;
        gap: 2rem;
        margin-top: 2rem;
        padding: 1rem;
        background: var(--surface-color);
        border-radius: 0.5rem;
    }

    .study-results {
        text-align: center;
        padding: 3rem;
        background: var(--surface-color);
        border-radius: 1rem;
        box-shadow: var(--shadow-lg);
    }

    .results-stats {
        margin: 2rem 0;
    }

    .stat-circle {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 2rem;
        font-weight: bold;
        color: white;
    }

    .stat-circle.success { background: var(--success-color); }
    .stat-circle.warning { background: var(--warning-color); }
    .stat-circle.danger { background: var(--danger-color); }

    .results-actions {
        display: flex;
        justify-content: center;
        gap: 1rem;
        margin-top: 2rem;
    }

    @media (max-width: 768px) {
        .deck-grid {
            grid-template-columns: 1fr;
        }

        .flashcard {
            height: 250px;
        }

        .study-controls {
            flex-direction: column;
            align-items: center;
        }

        .study-stats {
            flex-direction: column;
            gap: 1rem;
        }

        .difficulty-controls .btn {
            display: block;
            margin: 0.5rem auto;
            width: 200px;
        }
    }
`;

// Add styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = flashcardStyles;
document.head.appendChild(styleSheet);