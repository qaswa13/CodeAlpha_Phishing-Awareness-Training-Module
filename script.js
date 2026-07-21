let totalSlides = 8;
let threatsFound = 0;
let foundItems = { domain: false, urgency: false, link: false };

function goToSlide(slideNumber) {
    // 1. Hide all slides and show target slide purely through CSS class
    document.querySelectorAll('.slide').forEach(slide => {
        slide.classList.remove('active');
    });
    document.getElementById(`slide-${slideNumber}`).classList.add('active');

    // 2. Update Sidebar Active State
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.getElementById(`nav-${slideNumber}`).classList.add('active');

    // 3. Update Progress Bar
    const progressPercentage = (slideNumber / totalSlides) * 100;
    document.getElementById('main-progress').style.width = `${progressPercentage}%`;
}

function findThreat(element, type) {
    if (foundItems[type]) return;
    
    foundItems[type] = true;
    element.classList.add('threat-found');
    threatsFound++;
    
    document.getElementById('threat-count').textContent = threatsFound;
    
    if (threatsFound === 3) {
        const nextBtn = document.getElementById('sim-next-btn');
        nextBtn.disabled = false;
        nextBtn.classList.remove('locked-btn');
        nextBtn.innerHTML = "Proceed to Prevention <i class='bx bx-right-arrow-alt'></i>";
    }
}

// Multi-Question Quiz Logic
const quizData = [
    {
        question: "If you receive an unexpected email from the CEO urgently requesting a wire transfer, what is the best course of action?",
        options: [
            "Reply immediately to confirm the details.",
            "Process the transfer to avoid upsetting the CEO.",
            "Call the CEO using a known, verified phone number to confirm."
        ],
        correct: 2,
        feedback: "Always verify urgent financial requests via a secondary communication channel."
    },
    {
        question: "Which of these domain names is a 'Typosquatting' attempt of paypal.com?",
        options: [
            "paypal-secure.com",
            "paypaI.com (with a capital i)",
            "paypal.co.uk"
        ],
        correct: 1,
        feedback: "Attackers substitute similar-looking characters (like a capital 'I' for a lowercase 'L') to trick your eyes."
    },
    {
        question: "What is the primary benefit of a Password Manager regarding phishing?",
        options: [
            "It automatically deletes phishing emails from your inbox.",
            "It will not auto-fill your password on a fake/typosquatted website.",
            "It scans all attachments for viruses before you download them."
        ],
        correct: 1,
        feedback: "A password manager checks the actual domain, not what it 'looks' like, preventing you from logging into a fake site."
    }
];

let currentQuestion = 0;
let score = 0;

function loadQuiz() {
    const qData = quizData[currentQuestion];
    document.getElementById('current-q-num').textContent = currentQuestion + 1;
    document.getElementById('total-q-num').textContent = quizData.length;
    document.getElementById('quiz-question-text').textContent = qData.question;
    
    const optionsContainer = document.getElementById('quiz-options');
    optionsContainer.innerHTML = '';
    
    qData.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-btn';
        btn.textContent = opt;
        btn.onclick = () => selectAnswer(index, btn);
        optionsContainer.appendChild(btn);
    });

    // Safely reset feedback styles
    const feedbackEl = document.getElementById('quiz-feedback');
    feedbackEl.classList.add('hidden');
    feedbackEl.classList.remove('feedback-success', 'feedback-error');
    
    // Reset navigation buttons to only show 'Previous' initially
    const navContainer = document.getElementById('quiz-nav-container');
    navContainer.innerHTML = `<button class="secondary-btn" onclick="goToSlide(6)">Previous</button>`;
}

function selectAnswer(selectedIndex, buttonElement) {
    const qData = quizData[currentQuestion];
    
    // Disable all buttons to prevent multiple clicks
    const allButtons = document.querySelectorAll('.quiz-btn');
    allButtons.forEach(btn => btn.disabled = true); 
    
    const feedbackEl = document.getElementById('quiz-feedback');
    feedbackEl.classList.remove('hidden', 'feedback-success', 'feedback-error');

    // Check correctness
    if (selectedIndex === qData.correct) {
        buttonElement.classList.add('correct');
        score++;
        feedbackEl.classList.add('feedback-success');
        feedbackEl.innerHTML = `<i class='bx bx-check-circle'></i> Correct! ${qData.feedback}`;
    } else {
        buttonElement.classList.add('wrong');
        allButtons[qData.correct].classList.add('correct'); // Highlight correct answer
        feedbackEl.classList.add('feedback-error');
        feedbackEl.innerHTML = `<i class='bx bx-x-circle'></i> Incorrect. ${qData.feedback}`;
    }

    // Add 'Next Question' or 'Finish' button
    const navContainer = document.getElementById('quiz-nav-container');
    if (currentQuestion < quizData.length - 1) {
        navContainer.innerHTML += `<button class="primary-btn" onclick="nextQuestion()">Next Question <i class='bx bx-right-arrow-alt'></i></button>`;
    } else {
        navContainer.innerHTML += `<button class="primary-btn glow-effect" onclick="goToSlide(8)">Finish Course & Get Certificate</button>`;
    }
}

function nextQuestion() {
    currentQuestion++;
    loadQuiz();
}

async function generateCert() {
    const nameInput = document.getElementById('trainee-name').value;
    if (!nameInput) {
        alert("Please enter your name.");
        return;
    }
    
    const finalScore = Math.round((score / quizData.length) * 100);

    try {
        if (window.location.protocol === 'file:') {
            console.warn("Backend connection skipped: You are running this file directly instead of through the Python server. Please open http://localhost:5000 to enable database saving.");
        } else {
            await fetch('/api/scores', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: nameInput, score: finalScore })
            });
            console.log("Score successfully saved to database!");
        }
    } catch (e) {
        console.error("Failed to save score to backend:", e);
    }
    
    document.getElementById('cert-form').classList.add('hidden');
    document.getElementById('certificate').classList.remove('hidden');
    document.getElementById('cert-name-display').textContent = nameInput;
    document.getElementById('final-score').textContent = finalScore;
    
    const today = new Date();
    document.getElementById('cert-date').textContent = today.toLocaleDateString();
}

// Initialize Quiz on load
window.onload = loadQuiz;
