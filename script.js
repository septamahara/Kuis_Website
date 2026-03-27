const DB = {
    biologi: [
        { q: "Organel sel yang berfungsi sebagai tempat respirasi sel adalah?", options: ["Ribosom", "Mitokondria", "Nukleus", "Lisosom"], a: 1 },
        { q: "Enzim pepsin yang terdapat di lambung berfungsi untuk memecah?", options: ["Karbohidrat", "Lemak", "Protein", "Vitamin"], a: 2 },
        { q: "Proses pembuatan makanan pada tumbuhan hijau dengan bantuan cahaya matahari disebut?", options: ["Kemosintesis", "Respirasi", "Transpirasi", "Fotosintesis"], a: 3 },
        { q: "Peredaran darah kecil pada manusia melalui...", options: ["Bilik Kiri - Seluruh Tubuh - Serambi Kanan", "Bilik Kanan - Paru Paru - Serambi Kiri", "Bilik Kiri - Paru Paru - Serambi Kanan", "Serambi Kanan - Tubuh - Bilik Kiri"], a: 1 },
        { q: "Hormon yang mengatur kadar gula darah adalah?", options: ["Adrenalin", "Testosteron", "Insulin", "Tiroksin"], a: 2 }
    ],
    fisika: [
        { q: "Satuan gaya dalam Sistem Internasional (SI) adalah?", options: ["Joule", "Watt", "Newton", "Pascal"], a: 2 },
        { q: "Hukum I Newton sering disebut juga sebagai Hukum...", options: ["Aksi-Reaksi", "Kelembaman (Inersia)", "Gravitasi", "Termodinamika"], a: 1 },
        { q: "Jika sebuah benda jatuh bebas, maka energi kinetiknya akan?", options: ["Berkurang", "Bertambah", "Tetap", "Menjadi Nol"], a: 1 },
        { q: "Alat yang digunakan untuk mengukur kuat arus listrik adalah?", options: ["Voltmeter", "Amperemeter", "Ohmmeter", "Galvanometer"], a: 1 },
        { q: "Besaran yang diakibatkan oleh gaya yang bekerja pada luasan tertentu disebut?", options: ["Usaha", "Daya", "Tekanan", "Massa Jenis"], a: 2 }
    ],
    kimia: [
        { q: "Rumus kimia dari air adalah?", options: ["CO2", "H2O", "O2", "NaCl"], a: 1 },
        { q: "Partikel subatomik yang bermuatan positif adalah?", options: ["Elektron", "Proton", "Neutron", "Positron"], a: 1 },
        { q: "Ikatan yang terjadi antara unsur logam dan non-logam disebut ikatan?", options: ["Kovalen", "Logam", "Ionik", "Hidrogen"], a: 2 },
        { q: "pH larutan asam adalah...", options: ["Kurang dari 7", "Lebih dari 7", "Sama dengan 7", "Sama dengan 0"], a: 0 },
        { q: "Reaksi antara asam dan basa akan menghasilkan?", options: ["Garam dan Air", "Gas Hidrogen", "Emulsi", "Logam murni"], a: 0 }
    ]
};

const UI = {
    container: document.getElementById('app-container'),
    tmplHome: document.getElementById('tmpl-home').content,
    tmplQuiz: document.getElementById('tmpl-quiz').content,
    tmplResult: document.getElementById('tmpl-result').content,
    navHome: document.getElementById('nav-home')
};

let STATE = {
    currentSubject: null,
    questions: [],
    currentIndex: 0,
    score: 0,
    timer: null,
    timeLeft: 30
};

function renderView(templateContent) {
    UI.container.innerHTML = '';
    UI.container.appendChild(templateContent.cloneNode(true));
    lucide.createIcons();
}

function initHome() {
    renderView(UI.tmplHome);
    const cards = document.querySelectorAll('.subject-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            startQuiz(card.dataset.subject);
        });
    });
}

function startQuiz(subject) {
    STATE.currentSubject = subject;
    STATE.questions = [...DB[subject]].sort(() => Math.random() - 0.5); // Shuffle
    STATE.currentIndex = 0;
    STATE.score = 0;
    
    renderView(UI.tmplQuiz);
    
    // Set Badge Color
    const badge = document.getElementById('quiz-subject-badge');
    badge.textContent = subject.toUpperCase();
    if(subject === 'biologi') badge.style.color = 'var(--accent-bio)';
    if(subject === 'fisika') badge.style.color = 'var(--accent-phys)';
    if(subject === 'kimia') badge.style.color = 'var(--accent-chem)';

    document.getElementById('total-q').textContent = STATE.questions.length;
    
    loadQuestion();
}

function loadQuestion() {
    const qData = STATE.questions[STATE.currentIndex];
    
    document.getElementById('current-q').textContent = STATE.currentIndex + 1;
    document.getElementById('question-text').textContent = qData.q;
    
    // Update Progress Bar
    const progress = (STATE.currentIndex / STATE.questions.length) * 100;
    document.getElementById('progress-bar').style.width = `${progress}%`;
    
    const optionsGrid = document.getElementById('options-grid');
    optionsGrid.innerHTML = '';
    
    qData.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span>${String.fromCharCode(65 + idx)}. ${opt}</span>`;
        btn.addEventListener('click', () => handleAnswer(idx, btn));
        optionsGrid.appendChild(btn);
    });

    startTimer();
}

function startTimer() {
    clearInterval(STATE.timer);
    STATE.timeLeft = 30;
    updateTimerUI();
    
    STATE.timer = setInterval(() => {
        STATE.timeLeft--;
        updateTimerUI();
        
        if(STATE.timeLeft <= 0) {
            clearInterval(STATE.timer);
            handleAnswer(-1, null); // Time's up
        }
    }, 1000);
}

function updateTimerUI() {
    const timerSpan = document.getElementById('time-left');
    timerSpan.textContent = `00:${STATE.timeLeft < 10 ? '0' : ''}${STATE.timeLeft}`;
    
    const timerDiv = document.querySelector('.timer');
    if(STATE.timeLeft <= 10) {
        timerDiv.classList.add('warning');
    } else {
        timerDiv.classList.remove('warning');
    }
}

function handleAnswer(selectedIndex, btnElement) {
    clearInterval(STATE.timer);
    const qData = STATE.questions[STATE.currentIndex];
    const buttons = document.querySelectorAll('.option-btn');
    
    buttons.forEach(btn => btn.disabled = true);
    
    if (selectedIndex === qData.a) {
        STATE.score++;
        if(btnElement) {
            btnElement.classList.add('correct');
            btnElement.innerHTML += '<i data-lucide="check-circle" style="color:var(--success)"></i>';
        }
    } else {
        if(btnElement) {
            btnElement.classList.add('wrong');
            btnElement.innerHTML += '<i data-lucide="x-circle" style="color:var(--danger)"></i>';
        }
        // Highlight correct option
        if(buttons[qData.a]) {
            buttons[qData.a].classList.add('correct');
            buttons[qData.a].innerHTML += '<i data-lucide="check-circle" style="color:var(--success)"></i>';
        }
    }
    lucide.createIcons();

    setTimeout(() => {
        STATE.currentIndex++;
        if (STATE.currentIndex < STATE.questions.length) {
            loadQuestion();
        } else {
            showResult();
        }
    }, 1500);
}

function showResult() {
    renderView(UI.tmplResult);
    
    const percentage = Math.round((STATE.score / STATE.questions.length) * 100);
    const resultMsg = document.getElementById('result-message');
    const ringGroup = document.querySelector('.score-ring');
    const scoreCircle = document.getElementById('score-circle');
    
    if(percentage >= 80) {
        resultMsg.textContent = "Luar Biasa!";
        ringGroup.classList.add('score-high');
    } else if(percentage >= 50) {
        resultMsg.textContent = "Kerja Bagus!";
        ringGroup.classList.add('score-med');
    } else {
        resultMsg.textContent = "Belajar Lagi Ya!";
        ringGroup.classList.add('score-low');
    }
    
    document.getElementById('score-percentage').textContent = `${percentage}%`;
    document.getElementById('correct-count').textContent = STATE.score;
    document.getElementById('total-count').textContent = STATE.questions.length;
    
    // Animate Circle
    setTimeout(() => {
        scoreCircle.style.strokeDasharray = `${percentage}, 100`;
    }, 100);
    
    document.getElementById('btn-restart').addEventListener('click', () => startQuiz(STATE.currentSubject));
    document.getElementById('btn-home').addEventListener('click', initHome);
}

// Nav events
UI.navHome.addEventListener('click', initHome);

// Boot
initHome();
