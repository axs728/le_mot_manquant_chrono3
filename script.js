const allQuestions = [
          {
            phrase_display: "À Noël, nous mangeons une...",
            answer_correct: "bûche de Noël",
            hints: ["C'est un dessert traditionnel.", "Il ressemble à un morceau de bois.", "Il est souvent au chocolat."]
          },
          {
            phrase_display: "Le 6 janvier, on tire les...",
            answer_correct: "Rois",
            hints: ["C'est lié à l'Épiphanie.", "On mange une galette spéciale.", "Il y a trois personnages dans l'histoire biblique."]
          },
          {
            phrase_display: "Le jour de l'An, on se souhaite une bonne...",
            answer_correct: "année",
            hints: ["Ça commence le 1er janvier.", "C'est une période de 365 jours.", "On dit 'Bonne ...' à minuit."]
          },
          {
            phrase_display: "À Pâques, on cherche des...",
            answer_correct: "œufs",
            hints: ["Ils sont souvent en chocolat.", "Les poules les pondent normalement.", "On les cache dans le jardin."]
          },
          {
            phrase_display: "Le 14 février, c'est la Saint-...",
            answer_correct: "Valentin",
            hints: ["C'est la fête de l'amour.", "On offre des roses rouges.", "C'est un prénom masculin."]
          },
          {
            phrase_display: "Le 14 juillet, on regarde le feu d'...",
            answer_correct: "artifice",
            hints: ["Ça explose dans le ciel.", "C'est très coloré et bruyant.", "Ça illumine la nuit."]
          },
          {
            phrase_display: "À la Chandeleur, on mange des...",
            answer_correct: "crêpes",
            hints: ["C'est plat et rond.", "On les fait sauter dans une poêle.", "On peut les garnir de sucre ou de confiture."]
          },
          {
            phrase_display: "À Halloween, les enfants se...",
            answer_correct: "déguisent",
            hints: ["Ils mettent des costumes.", "Ils deviennent sorcières, vampires, etc.", "Ils changent d'apparence."]
          },
          {
            phrase_display: "Le 1er mai, on offre du...",
            answer_correct: "muguet",
            hints: ["C'est une petite fleur blanche.", "Elle porte bonheur.", "Elle a de petites clochettes."]
          },
          {
            phrase_display: "Pour Mardi Gras, il y a un...",
            answer_correct: "défilé",
            hints: ["C'est une parade dans la rue.", "Il y a des chars décorés.", "Les gens marchent en costume."]
          }
];

let questions = [];

const TIME_PER_QUESTION = 30000;
let currentQuestionIndex = 0;
let score = 0;
let timerInterval = null;
let timeRemaining = TIME_PER_QUESTION;
let hintsUsed = 0;
let currentHintIndex = 0;
let perfectScore = true;
let playerName = '';
let allScores = [];
let totalTimeInterval = null;
let totalTimeElapsed = 0;
let gameStartTime = 0;

const defaultConfig = {
    game_title: "Le Mot Manquant Chrono",
    welcome_text: "Bienvenue ! Entrez votre nom pour commencer",
    instructions: "Complétez la phrase le plus vite possible",
    correct_message: "Bravo !",
    incorrect_message: "Essaie encore",
    timeout_message: "Temps écoulé !",
    background_color: "#667eea",
    card_color: "#ffffff",
    text_color: "#2d3748",
    primary_action_color: "#48bb78",
    secondary_action_color: "#667eea",
    font_family: "Segoe UI",
    font_size: 16
};

// HANDLER PENTRU SDK-UL DE DATE
const dataHandler = {
    onDataChanged(data) {
        allScores = data;
        renderLeaderboard();
    }
};

function normalizeAnswer(answer) {
    return answer.toLowerCase().trim().replace(/\s+/g, ' ')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/oe/g, 'œ');
}

function startTimer() {
    timeRemaining = TIME_PER_QUESTION;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        timeRemaining -= 100;
        updateTimerDisplay();

        if (timeRemaining <= 0) {
            stopTimer();
            handleTimeout();
        }
    }, 100);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimerDisplay() {
    const seconds = Math.ceil(timeRemaining / 1000);
    const percentage = (timeRemaining / TIME_PER_QUESTION) * 100;
    
    const timerSecondsEl = document.getElementById('timer-seconds');
    const timerFillEl = document.getElementById('timer-fill');
    
    timerSecondsEl.textContent = seconds;
    timerFillEl.style.width = percentage + '%';
    
    timerSecondsEl.className = 'timer-seconds';
    timerFillEl.className = 'timer-fill';
    
    if (seconds <= 10) {
        timerSecondsEl.classList.add('danger');
        timerFillEl.classList.add('danger');
    } else if (seconds <= 20) {
        timerSecondsEl.classList.add('warning');
        timerFillEl.classList.add('warning');
    }
}

function startTotalTimer() {
    gameStartTime = Date.now();
    totalTimeElapsed = 0;
    updateTotalTimeDisplay();

    totalTimeInterval = setInterval(() => {
        totalTimeElapsed = Math.floor((Date.now() - gameStartTime) / 1000);
        updateTotalTimeDisplay();
    }, 1000);
}

function stopTotalTimer() {
    if (totalTimeInterval) {
        clearInterval(totalTimeInterval);
        totalTimeInterval = null;
    }
}

function updateTotalTimeDisplay() {
    const minutes = Math.floor(totalTimeElapsed / 60);
    const seconds = totalTimeElapsed % 60;
    document.getElementById('total-time').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function loadQuestion() {
    if (currentQuestionIndex >= questions.length) {
        showGameOver();
        return;
    }

    const question = questions[currentQuestionIndex];
    hintsUsed = 0;
    currentHintIndex = 0;

    const questionSection = document.querySelector('.question-section');
    questionSection.style.background = '#f7fafc';
    questionSection.style.border = 'none';

    // Reset state and show elements
    document.getElementById('phrase-display').textContent = question.phrase_display;
    document.getElementById('answer-input').value = '';
    document.getElementById('answer-input').disabled = false;
    document.getElementById('verify-button').disabled = false;
    document.getElementById('hint-button').disabled = false;
    document.getElementById('feedback').classList.add('hidden');
    document.getElementById('hint-display-section').classList.add('hidden');
    
    document.getElementById('input-section').classList.remove('hidden'); 
    document.getElementById('verify-button-container').classList.remove('hidden'); 
    document.getElementById('hint-button-section').classList.remove('hidden'); 
    
    document.getElementById('next-button-container').classList.add('hidden');
    document.getElementById('current-question').textContent = `${currentQuestionIndex + 1}/${questions.length}`;
    
    document.getElementById('hints-remaining').textContent = question.hints.length;
    
    stopTimer();
    timeRemaining = TIME_PER_QUESTION;
    
    document.getElementById('timer-fill').style.width = '100%';
    document.getElementById('timer-seconds').textContent = Math.ceil(TIME_PER_QUESTION / 1000);
    document.getElementById('timer-seconds').className = 'timer-seconds';
    document.getElementById('timer-fill').className = 'timer-fill';

    setTimeout(() => {
        startTimer();
        document.getElementById('answer-input').focus();
    }, 100);
}

function showHint() {
    const question = questions[currentQuestionIndex];
    
    if (currentHintIndex >= question.hints.length) {
        return;
    }

    hintsUsed++; 
    const hintSection = document.getElementById('hint-display-section');
    const hintText = document.getElementById('hint-text');
    
    hintText.textContent = question.hints[currentHintIndex];
    hintSection.classList.remove('hidden');
    
    currentHintIndex++;
    const hintsRemaining = question.hints.length - currentHintIndex;
    document.getElementById('hints-remaining').textContent = hintsRemaining;
    
    if (hintsRemaining === 0) {
        document.getElementById('hint-button').disabled = true;
    }
}

function verifyAnswer() {
    stopTimer();

    const userAnswer = document.getElementById('answer-input').value;
    const correctAnswer = questions[currentQuestionIndex].answer_correct;

    const normalizedUser = normalizeAnswer(userAnswer);
    const normalizedCorrect = normalizeAnswer(correctAnswer);

    const feedback = document.getElementById('feedback');
    const config = window.elementSdk ? window.elementSdk.config : defaultConfig;

    if (normalizedUser === normalizedCorrect) {
        let points = 1;
        
        // Deducere puncte pentru indicii (0.15 per indiciu)
        points = points - (hintsUsed * 0.15);
        if (points < 0) points = 0;
        
        score += points;
        document.getElementById('score').textContent = Math.round(score * 10) / 10;
        
        feedback.textContent = config.correct_message || defaultConfig.correct_message;
        feedback.className = 'feedback-section success';
        feedback.classList.remove('hidden');

        document.getElementById('answer-input').disabled = true;
        document.getElementById('verify-button').disabled = true;
        document.getElementById('hint-button').disabled = true;

        setTimeout(() => {
          currentQuestionIndex++;
          loadQuestion();
        }, 2000);
    } else {
        perfectScore = false;
        
        feedback.textContent = config.incorrect_message || defaultConfig.incorrect_message;
        feedback.className = 'feedback-section error';
        feedback.classList.remove('hidden');

        document.getElementById('answer-input').value = '';
        document.getElementById('answer-input').focus();

        setTimeout(() => {
          feedback.classList.add('hidden');
        }, 2000);
    }
}

function handleTimeout() {
    perfectScore = false;
    stopTimer();
    
    const config = window.elementSdk ? window.elementSdk.config : defaultConfig;
    const correctAnswer = questions[currentQuestionIndex].answer_correct;
    
    const phraseDisplay = document.getElementById('phrase-display');
    const questionSection = document.querySelector('.question-section');
    
    questionSection.style.background = '#fed7d7';
    questionSection.style.border = '3px solid #f56565';
    
    phraseDisplay.innerHTML = `
        <div style="text-align: center;">
          <div style="font-size: 3em; margin-bottom: 15px; animation: shake 0.5s ease-in-out;">⏰</div>
          <div style="font-size: 1.3em; font-weight: bold; color: #742a2a; margin-bottom: 15px;">${config.timeout_message || defaultConfig.timeout_message}</div>
          <div style="font-size: 1.5em; font-weight: bold; color: #2d3748; background: #fef5e7; padding: 15px; border-radius: 10px; border: 2px solid #f6ad55;">Réponse correcte : ${correctAnswer}</div>
        </div>
    `;

    // Ascunderea elementelor interactive
    document.getElementById('input-section').classList.add('hidden');
    document.getElementById('verify-button-container').classList.add('hidden');
    document.getElementById('hint-button-section').classList.add('hidden');
    
    document.getElementById('feedback').classList.add('hidden');
    document.getElementById('hint-display-section').classList.add('hidden');
    
    document.getElementById('next-button-container').classList.remove('hidden');
}

function nextQuestion() {
    currentQuestionIndex++;
    loadQuestion();
}

// 🛑 IMPLEMENTARE ROBUSTA A SALVARII SCORULUI
async function showGameOver() {
    stopTotalTimer();
    
    // Logica pentru punctajul perfect
    if (perfectScore && score === questions.length) {
        score += 10;
    }
    
    const finalScoreValue = Math.round(score * 10) / 10;
    
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.remove('hidden');
    
    const finalScoreText = perfectScore && score > questions.length 
        ? `${finalScoreValue} (${questions.length} + 10 bonus)`
        : `${finalScoreValue}/${questions.length}`;
    
    document.getElementById('final-score').textContent = finalScoreText;

    // Tentativa de salvare a scorului în clasament
    if (window.dataSdk) {
        try {
            console.log("Tentativa de salvare a scorului:", { playerName, finalScoreValue, totalTimeElapsed });
            
            const result = await window.dataSdk.create({
                player_name: playerName,
                score: finalScoreValue, 
                total_time: totalTimeElapsed,
                completed_at: new Date().toISOString()
            });

            if (result.isOk) {
                console.log('✅ Scorul a fost salvat cu succes!');
            } else {
                console.error('❌ Eșec la salvarea scorului în dataSdk:', result.error);
            }
        } catch (e) {
            console.error('❌ Eroare majoră la apelul dataSdk.create:', e);
        }
    } else {
        console.warn('SDK-ul de date (window.dataSdk) nu este disponibil. Salvarea scorului este ignorată.');
    }
}

function restartGame() {
    stopTotalTimer();
    currentQuestionIndex = 0;
    score = 0;
    perfectScore = true;
    totalTimeElapsed = 0;
    document.getElementById('score').textContent = score;
    document.getElementById('total-time').textContent = '0:00';
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('welcome-screen').classList.remove('hidden');
    document.getElementById('player-name-input').value = '';
    document.getElementById('start-game-button').disabled = true;
}

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function startGame() {
    playerName = document.getElementById('player-name-input').value.trim();
    if (!playerName) return;

    const shuffled = shuffleArray(allQuestions);
    questions = shuffled.slice(0, 10);

    document.getElementById('player-name-display').textContent = playerName;
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    
    currentQuestionIndex = 0;
    score = 0;
    perfectScore = true;
    document.getElementById('score').textContent = score;
    
    startTotalTimer();
    loadQuestion();
}

function showLeaderboard() {
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('leaderboard-screen').classList.remove('hidden');
    renderLeaderboard();
}

function hideLeaderboard() {
    document.getElementById('leaderboard-screen').classList.add('hidden');
    document.getElementById('welcome-screen').classList.remove('hidden');
}

function renderLeaderboard() {
    const content = document.getElementById('leaderboard-content');
    
    if (allScores.length === 0) {
        content.innerHTML = '<div class="no-data-message">Aucun score enregistré pour le moment. Soyez le premier à jouer !</div>';
        return;
    }

    // Sortarea scorurilor: întâi după scor (desc.), apoi după timp (asc.)
    const sortedScores = [...allScores].sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        return a.total_time - b.total_time;
    });

    let tableHTML = `
        <table class="leaderboard-table">
            <thead>
                <tr>
                    <th>Rang</th>
                    <th>Joueur</th>
                    <th>Score</th>
                    <th>Temps</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
    `;

    sortedScores.forEach((entry, index) => {
        const rank = index + 1;
        const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : 'rank-other';
        const date = new Date(entry.completed_at);
        // Folosește o formatare scurtă pentru a nu rupe aspectul pe desktop
        const dateStr = date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
        const timeStr = entry.total_time ? formatTime(entry.total_time) : '-';

        tableHTML += `
            <tr>
                <td><span class="rank-badge ${rankClass}">${rank}</span></td>
                <td>${entry.player_name}</td>
                <td><strong>${entry.score}</strong></td>
                <td>${timeStr}</td>
                <td>${dateStr}</td>
            </tr>
        `;
    });

    tableHTML += '</tbody></table>';
    content.innerHTML = tableHTML;
}

// ATASAREA EVENIMENTELOR
function attachGameEventListeners() {
    document.getElementById('hint-button').addEventListener('click', showHint);
    document.getElementById('verify-button').addEventListener('click', verifyAnswer);
    
    const answerInput = document.getElementById('answer-input');
    answerInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !document.getElementById('verify-button').disabled) {
            verifyAnswer();
        }
    });
}

document.getElementById('player-name-input').addEventListener('input', (e) => {
    const name = e.target.value.trim();
    document.getElementById('start-game-button').disabled = name.length === 0;
});

document.getElementById('player-name-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.target.value.trim().length > 0) {
        startGame();
    }
});

document.getElementById('start-game-button').addEventListener('click', startGame);
document.getElementById('view-leaderboard-button').addEventListener('click', showLeaderboard);
document.getElementById('view-leaderboard-final-button').addEventListener('click', showLeaderboard);
document.getElementById('back-to-welcome-button').addEventListener('click', hideLeaderboard);
document.getElementById('next-button').addEventListener('click', nextQuestion);
document.getElementById('restart-button').addEventListener('click', restartGame);

attachGameEventListeners();


// Configuratia SDK
async function onConfigChange(config) {
    // Se implementează logica pentru actualizarea culorilor / fonturilor din config
}

if (window.elementSdk) {
    window.elementSdk.init({
        defaultConfig,
        onConfigChange,
        mapToCapabilities: (config) => ({
            // Aici se mapează culorile de la config la stilurile CSS
        })
    });
}

if (window.dataSdk) {
    window.dataSdk.init(dataHandler);
}