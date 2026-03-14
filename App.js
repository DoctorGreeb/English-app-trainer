// App.js
class GrammarQuestApp {
    constructor() {
        this.currentScreen = 'home';
        this.xp = 0;
        this.level = 1;
        this.totalExercises = 0;
        this.studyStreak = 0;
        this.wordsLearnedToday = 0;
        this.goals = { test: false, vocab: false, flashcards: false };
        
        this.flashcards = DataManager.generateFlashcards();
        this.flashIndex = 0;
        this.flashcardsViewedCount = 0;
        this.isFlipped = false;
        
        this.questions = DataManager.generateTestQuestions();
        this.questionIndex = 0;
        this.score = 0;
        this.answeredQuestions = {};
        
        this.trainerQuestion = null;
        
        this.loadProgress();
        this.render();
    }

    showScreen(id) {
        this.currentScreen = id;
        this.render();
        
        if (id === 'home') {
            this.updateHomeStats();
        }
        
        if (id === 'flashcards') {
            this.loadFlashcard();
        }
        
        if (id === 'test') {
            this.startNewTest();
        }
        
        if (id === 'trainer') {
            this.generateTrainer();
        }
    }

    speak(text) {
        if (!("speechSynthesis" in window)) return;
        let u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US";
        speechSynthesis.speak(u);
    }

    trackVocabLearning() {
        this.wordsLearnedToday++;
        if (this.wordsLearnedToday >= 5 && !this.goals.vocab) {
            this.goals.vocab = true;
            confetti({ particleCount: 100, spread: 100 });
        }
        this.saveProgress();
        this.render();
    }

    loadFlashcard() {
        this.isFlipped = false;
        this.render();
    }

    flipCard() {
        this.isFlipped = !this.isFlipped;
        this.render();
    }

    rateCard(value) {
        this.flashIndex++;
        if (this.flashIndex >= this.flashcards.length) {
            this.flashIndex = 0;
            this.flashcardsViewedCount = 0;
            confetti();
        }
        this.isFlipped = false;
        this.loadFlashcard();
    }

    speakCard() {
        let text = this.flashcards[this.flashIndex].front;
        this.speak(text);
    }

    startNewTest() {
        this.questionIndex = 0;
        this.score = 0;
        this.answeredQuestions = {};
        this.render();
    }

    checkAnswer(choice) {
        if (this.answeredQuestions[this.questionIndex]) return;
        
        let q = this.questions[this.questionIndex];
        const isCorrect = (choice === q.answer);
        
        this.answeredQuestions[this.questionIndex] = {
            choice: choice,
            isCorrect: isCorrect
        };
        
        if (isCorrect) {
            this.score++;
            confetti({ particleCount: 80, spread: 70 });
            this.addXP(10);
            this.totalExercises++;

            if (!this.goals.test) {
                this.goals.test = true;
                this.saveProgress();
            }
        }
        
        this.render();
    }

    nextQuestion() {
        this.questionIndex++;
        this.render();
    }

    generateTrainer() {
        this.trainerQuestion = this.generateTrainerQuestion();
        this.trainerAnswerChecked = false;
        this.render();
    }

    generateTrainerQuestion() {
        const subjects = ["I", "You", "He", "She", "We", "They"];
        const verbs = ["study", "learn", "work", "play", "watch", "read", "write", "run", "walk", "talk"];
        const timeExpressions = ["since morning", "for two hours", "all day", "since yesterday", "for a long time"];
        
        const types = ["presentPerfectContinuous", "pastPerfect", "pastPerfectContinuous", "futureInPast", "usedTo", "beUsedTo"];
        const type = types[Math.floor(Math.random() * types.length)];
        const subject = subjects[Math.floor(Math.random() * subjects.length)];
        const verb = verbs[Math.floor(Math.random() * verbs.length)];
        const timeExpr = timeExpressions[Math.floor(Math.random() * timeExpressions.length)];
        
        let question = "", answer = "";
        
        switch(type) {
            case "presentPerfectContinuous":
                answer = (subject === "He" || subject === "She") ? "has been" : "have been";
                question = `${subject} ____ ${DataManager.getIngForm(verb)} ${timeExpr}.`;
                break;
            case "pastPerfect":
                answer = "had";
                question = `${subject} ____ ${DataManager.getPastForm(verb)} the work before the deadline.`;
                break;
            case "pastPerfectContinuous":
                answer = "had";
                question = `${subject} ____ been ${DataManager.getIngForm(verb)} ${timeExpr} before I arrived.`;
                break;
            case "futureInPast":
                answer = (subject === "I" || subject === "He" || subject === "She") ? "was" : "were";
                question = `${subject} ____ going to ${verb} yesterday.`;
                break;
            case "usedTo":
                answer = "used to";
                question = `${subject} ____ ${verb} when ${subject} was young.`;
                break;
            case "beUsedTo":
                if (subject === "I") answer = "am used to";
                else if (subject === "He" || subject === "She") answer = "is used to";
                else answer = "are used to";
                question = `${subject} ____ ${DataManager.getIngForm(verb)} early.`;
                break;
        }
        
        return { q: question, a: answer, type: type };
    }

    checkTrainer(correctAnswer) {
        const input = document.getElementById("trainerInput");
        if (!input) return;
        
        const userAnswer = input.value.trim().toLowerCase();
        const isCorrect = (userAnswer === correctAnswer.toLowerCase());
        
        this.trainerResult = {
            isCorrect: isCorrect,
            userAnswer: userAnswer,
            correctAnswer: correctAnswer
        };
        
        if (isCorrect) {
            this.addXP(5);
            this.totalExercises++;
            this.trackVocabLearning();
            confetti({ particleCount: 80, spread: 70 });
        }
        
        this.trainerAnswerChecked = true;
        this.render();
    }

    addXP(value) {
        this.xp += value;
        while (this.xp >= this.level * 100) {
            this.xp -= this.level * 100;
            this.level++;
            confetti({ particleCount: 200, spread: 100 });
            setTimeout(() => alert("🎉 Level Up! Now level " + this.level), 100);
        }
        this.saveProgress();
    }

    saveProgress() {
        localStorage.setItem("grammarXP", this.xp);
        localStorage.setItem("grammarLevel", this.level);
        localStorage.setItem("grammarExercises", this.totalExercises);
        localStorage.setItem("grammarStreak", this.studyStreak);
        localStorage.setItem("grammarWordsToday", this.wordsLearnedToday);
        localStorage.setItem("grammarGoals", JSON.stringify(this.goals));
    }

    loadProgress() {
        this.xp = parseInt(localStorage.getItem("grammarXP")) || 0;
        this.level = parseInt(localStorage.getItem("grammarLevel")) || 1;
        this.totalExercises = parseInt(localStorage.getItem("grammarExercises")) || 0;
        this.studyStreak = parseInt(localStorage.getItem("grammarStreak")) || 0;
        this.wordsLearnedToday = parseInt(localStorage.getItem("grammarWordsToday")) || 0;
        this.goals = JSON.parse(localStorage.getItem("grammarGoals")) || { test: false, vocab: false, flashcards: false };
    }

    resetProgress() {
        this.xp = 0;
        this.level = 1;
        this.totalExercises = 0;
        this.studyStreak = 0;
        this.wordsLearnedToday = 0;
        this.goals = { test: false, vocab: false, flashcards: false };
        this.saveProgress();
        this.render();
        alert("Progress reset");
    }

    getHomeStats() {
        const xpNeeded = this.level * 100;
        return {
            level: this.level,
            xp: this.xp,
            xpNeeded: xpNeeded,
            progress: (this.xp / xpNeeded) * 100,
            streak: this.studyStreak,
            completed: this.totalExercises,
            wordsLearned: this.wordsLearnedToday
        };
    }

    renderGrammar() {
    return GrammarRules.map(rule => `   // Было: DataManager.grammarRules
        <div class="card">
            <h3 class="text-xl font-bold mb-2">${rule.title}</h3>
            <p>${rule.rule}</p>
            <p class="mt-2 italic">${rule.example}</p>
            <button class="btn mt-3" onclick="app.speak('${rule.example.replace(/'/g, "\\'")}')">🔊 Speak</button>
        </div>
    `).join('');
}

    render() {
        const appHtml = `
            <div class="p-10 max-w-6xl mx-auto">
                <h1 class="text-4xl mb-8 font-bold text-center md:text-left">
                    <i class="fas fa-chess-queen text-amber-400 mr-2"></i>
                    Grammar Quest ULTRA
                </h1>
                
                <div class="flex gap-4 mb-10 flex-wrap justify-center md:justify-start">
                    <button class="btn" onclick="app.showScreen('home')"><i class="fas fa-home mr-2"></i>Home</button>
                    <button class="btn" onclick="app.showScreen('grammar')"><i class="fas fa-book mr-2"></i>Grammar</button>
                    <button class="btn" onclick="app.showScreen('vocab')"><i class="fas fa-language mr-2"></i>Vocabulary</button>
                    <button class="btn" onclick="app.showScreen('flashcards')"><i class="fas fa-layer-group mr-2"></i>Flashcards</button>
                    <button class="btn" onclick="app.showScreen('test')"><i class="fas fa-puzzle-piece mr-2"></i>Test</button>
                    <button class="btn" onclick="app.showScreen('trainer')"><i class="fas fa-dumbbell mr-2"></i>Trainer</button>
                </div>
                
                ${this.renderCurrentScreen()}
            </div>
        `;
        
        document.body.innerHTML = appHtml;
        
        // Добавляем глобальную ссылку на app
        window.app = this;
    }

    renderCurrentScreen() {
        switch(this.currentScreen) {
            case 'home':
                return this.renderHomeScreen();
            case 'grammar':
                return this.renderGrammarScreen();
            case 'vocab':
                return this.renderVocabScreen();
            case 'flashcards':
                return this.renderFlashcardsScreen();
            case 'test':
                return this.renderTestScreen();
            case 'trainer':
                return this.renderTrainerScreen();
            default:
                return this.renderHomeScreen();
        }
    }

    renderHomeScreen() {
        const stats = this.getHomeStats();
const randomQuote = Quotes[Math.floor(Math.random() * Quotes.length)];        return `
            <div id="home" class="screen active">
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value" id="homeLevel">${stats.level}</div>
                        <div class="stat-label">Current Level</div>
                        <div class="progress-bar">
                            <div class="progress-fill" id="homeProgress" style="width: ${stats.progress}%"></div>
                        </div>
                        <div class="text-sm text-gray-400" id="homeXP">${stats.xp} / ${stats.xpNeeded} XP</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value" id="homeStreak">${stats.streak}</div>
                        <div class="stat-label">Study Streak</div>
                        <div class="text-sm text-gray-400 mt-4">Keep it up! 🔥</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value" id="homeCompleted">${stats.completed}</div>
                        <div class="stat-label">Exercises Done</div>
                        <div class="text-sm text-gray-400 mt-4">Total completed</div>
                    </div>
                </div>

                <div class="quick-actions">
                    <div class="quick-btn" onclick="app.showScreen('grammar')">
                        <i class="fas fa-book-open"></i>
                        Study Grammar
                    </div>
                    <div class="quick-btn" onclick="app.showScreen('vocab')">
                        <i class="fas fa-plus-circle"></i>
                        Learn Words
                    </div>
                    <div class="quick-btn" onclick="app.showScreen('test'); app.startNewTest()">
                        <i class="fas fa-play"></i>
                        Quick Test
                    </div>
                    <div class="quick-btn" onclick="app.showScreen('trainer'); app.generateTrainer()">
                        <i class="fas fa-bolt"></i>
                        Practice Now
                    </div>
                </div>

                <div class="quote-box">
                    <i class="fas fa-quote-left text-3xl text-amber-400 opacity-50 mb-2"></i>
                    <p class="text-xl" id="dailyQuote">${randomQuote.text}</p>
                    <p class="quote-author" id="quoteAuthor">— ${randomQuote.author}</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div class="card">
                        <h3 class="text-xl font-bold mb-3"><i class="fas fa-trophy text-amber-400 mr-2"></i>Today's Goals</h3>
                        <ul class="space-y-2 text-gray-300">
                            <li id="goal-test" class="goal-item">
                                ${this.goals.test ? 
                                    '<i class="fas fa-circle-check text-green-500 mr-2"></i>Complete 1 test' :
                                    '<i class="far fa-circle text-gray-500 mr-2"></i>Complete 1 test'}
                            </li>
                            <li id="goal-vocab" class="goal-item">
                                ${this.goals.vocab ?
                                    '<i class="fas fa-circle-check text-green-500 mr-2"></i>Learn 5 new words' :
                                    '<i class="far fa-circle text-gray-500 mr-2"></i>Learn 5 new words'}
                            </li>
                            <li id="goal-flashcards" class="goal-item cursor-pointer hover:text-white transition" onclick="app.showScreen('flashcards')">
                                ${this.goals.flashcards ?
                                    '<i class="fas fa-circle-check text-green-500 mr-2"></i>Practice flashcards' :
                                    '<i class="far fa-circle text-gray-500 mr-2"></i>Practice flashcards'}
                            </li>
                        </ul>
                        <div class="mt-3 text-sm text-gray-400" id="vocab-progress">
                            Words learned today: ${Math.min(this.wordsLearnedToday, 5)}/5
                        </div>
                    </div>
                    <div class="card">
                        <h3 class="text-xl font-bold mb-3"><i class="fas fa-fire-flame text-orange-400 mr-2"></i>Achievements</h3>
                        <ul class="space-y-2 text-gray-300">
                            <li><i class="fas fa-medal text-amber-400 mr-2"></i>Grammar Novice</li>
                            <li><i class="fas fa-medal text-gray-400 mr-2"></i>Vocabulary Builder</li>
                            <li><i class="fas fa-medal text-gray-400 mr-2"></i>Perfect Streak</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }

    renderGrammarScreen() {
        return `
            <div id="grammar" class="screen active">
                ${this.renderGrammar()}
            </div>
        `;
    }

    renderVocabScreen() {
    const renderVocabItem = (item) => `
        <div class="vocab-item">
            <div class="vocab-left">
                <span class="vocab-english">${item.en}</span>
                <span class="vocab-russian">${item.ru}</span>
            </div>
            <div class="vocab-right">
                <button class="vocab-speak-btn" onclick="app.speak('${item.en.replace(/'/g, "\\'")}'); app.trackVocabLearning(); event.stopPropagation();">
                    <i class="fas fa-volume-up"></i>
                </button>
            </div>
        </div>
    `;

    // Получаем данные из глобальной области
    const vocab = window.Vocabulary || {};
    
    return `
        <div id="vocab" class="screen active">
            <div class="vocab-section">
                <div class="vocab-section-title"><i class="fas fa-people-group mr-2"></i>IDIOMS · Body Parts</div>
                <div class="vocab-grid" id="vocabBodyIdioms">
                    ${(Vocabulary.bodyIdioms || []).map(item => renderVocabItem(item)).join('')}
                </div>
            </div>
            <div class="vocab-section">
                <div class="vocab-section-title"><i class="fas fa-feather mr-2"></i>SIMILES · As ... as ...</div>
                <div class="vocab-grid" id="vocabSimiles">
                    ${(Vocabulary.similes || []).map(item => renderVocabItem(item)).join('')}
                </div>
            </div>
            <div class="vocab-section">
                <div class="vocab-section-title"><i class="fas fa-comments mr-2"></i>WAYS OF TALKING</div>
                <div class="vocab-grid" id="vocabWaysOfTalking">
                    ${(Vocabulary.waysOfTalking || []).map(item => renderVocabItem(item)).join('')}
                </div>
            </div>
            <div class="vocab-section">
                <div class="vocab-section-title"><i class="fas fa-brain mr-2"></i>ESSENTIAL VOCABULARY</div>
                <div class="vocab-grid" id="vocabEssential">
                    ${(Vocabulary.extra || []).map(item => renderVocabItem(item)).join('')}
                </div>
            </div>
        </div>
    `;
}

    renderFlashcardsScreen() {
        const card = this.flashcards[this.flashIndex] || { front: '', back: '' };
        
        return `
            <div id="flashcards" class="screen active">
                <div class="flashcard-container">
                    <div id="flashcard" class="flashcard ${this.isFlipped ? 'flipped' : ''}" onclick="app.flipCard()">
                        <div class="flashcard-inner">
                            <div class="front" id="cardFront">${card.front}</div>
                            <div class="back" id="cardBack">${card.back}</div>
                        </div>
                    </div>
                </div>
                <div class="flashcard-buttons">
                    <button class="btn" onclick="app.rateCard(1)"><i class="fas fa-rotate-left mr-2"></i>Again</button>
                    <button class="btn" onclick="app.rateCard(3)"><i class="fas fa-minus-circle mr-2"></i>Hard</button>
                    <button class="btn" onclick="app.rateCard(5)"><i class="fas fa-check-circle mr-2"></i>Easy</button>
                    <button class="btn" onclick="app.speakCard()"><i class="fas fa-volume-high mr-2"></i>Speak</button>
                </div>
                <div class="text-center text-gray-400 mt-4">
                    Card <span id="flashcard-counter">${this.flashIndex + 1}</span> / <span id="flashcard-total">${this.flashcards.length}</span>
                </div>
            </div>
        `;
    }

    renderTestScreen() {
        if (this.questionIndex >= this.questions.length) {
            return `
                <div id="test" class="screen active">
                    <div class="card text-center">
                        <h3 class="text-2xl mb-4">Test Completed! 🎉</h3>
                        <p class="text-xl">Your score: ${this.score} / ${this.questions.length}</p>
                        <button class="btn mt-4" onclick="app.startNewTest()">
                            <i class="fas fa-redo mr-2"></i>Try Again
                        </button>
                    </div>
                </div>
            `;
        }

        const question = this.questions[this.questionIndex];
        const isAnswered = this.answeredQuestions[this.questionIndex];
        
        const optionsHtml = question.options.map(opt => `
            <button class="btn" onclick="app.checkAnswer('${opt.replace(/'/g, "\\'")}')" ${isAnswered ? 'disabled' : ''}>
                ${opt}
            </button>
        `).join('');

        return `
            <div id="test" class="screen active">
                <div id="questionBox">
                    <div class="card"><b>${question.q}</b></div>
                </div>
                <div id="optionsBox" class="options-container">
                    ${optionsHtml}
                </div>
                ${isAnswered ? `
                    <div id="testMessage" class="card mt-4 text-lg font-bold" style="display: block;">
                        ${isAnswered.isCorrect ? 
                            `✅ <strong>Correct!</strong><br><span class="text-base font-normal mt-2 block">${question.explain}</span>` :
                            `❌ <strong>Wrong!</strong><br><span class="text-base font-normal mt-2 block">${question.explain}</span>`
                        }
                    </div>
                    <button class="btn mt-4" id="nextTestBtn" onclick="app.nextQuestion()">
                        <i class="fas fa-arrow-right mr-2"></i>Next
                    </button>
                ` : ''}
            </div>
        `;
    }

    renderTrainerScreen() {
        return `
            <div id="trainer" class="screen active">
                <div class="card">
                    Training mode generates random grammar exercises.
                    <button class="btn mt-4" id="generateTrainerBtn" onclick="app.generateTrainer()">
                        <i class="fas fa-shuffle mr-2"></i>Generate New
                    </button>
                </div>
                <div id="trainerArea">
                    ${this.trainerQuestion ? this.renderTrainerQuestion() : ''}
                </div>
            </div>
        `;
    }

    renderTrainerQuestion() {
        if (this.trainerAnswerChecked && this.trainerResult) {
            return `
                <div class="card">
                    <p class="text-xl mb-4">${this.trainerQuestion.q}</p>
                    <input id="trainerInput" class="trainer-input" value="${this.trainerResult.userAnswer}" readonly>
                    <div class="trainer-feedback" style="color: ${this.trainerResult.isCorrect ? '#22c55e' : '#ef4444'};">
                        ${this.trainerResult.isCorrect ? 
                            '✅ Correct!' : 
                            `❌ Wrong!<br>Correct answer: <strong>${this.trainerResult.correctAnswer}</strong>`
                        }
                    </div>
                    <button class="trainer-button mt-4" onclick="app.generateTrainer()">
                        <i class="fas fa-arrow-right mr-2"></i>Next Exercise
                    </button>
                </div>
            `;
        }

        return `
            <div class="card">
                <p class="text-xl mb-4">${this.trainerQuestion.q}</p>
                <input id="trainerInput" class="trainer-input" placeholder="Type answer here..." autocomplete="off">
                <button id="trainerButton" class="trainer-button" onclick="app.checkTrainer('${this.trainerQuestion.a.replace(/'/g, "\\'")}')">
                    <i class="fas fa-check mr-2"></i>Check
                </button>
                <div id="trainerFeedback" class="trainer-feedback"></div>
            </div>
        `;
    }
}

// Initialize app
const app = new GrammarQuestApp();