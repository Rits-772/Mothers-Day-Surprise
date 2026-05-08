/* ===================================================================
   Phase Progression Logic
=================================================================== */
function nextHook(currentId, nextId) {
    document.getElementById(currentId).classList.add('hidden');
    document.getElementById(nextId).classList.remove('hidden');
    document.getElementById(nextId).style.animation = "fadeIn 0.8s ease forwards";
}

function startHero() {
    document.getElementById('phase-hook').classList.remove('active-phase');
    document.getElementById('phase-hook').classList.add('hidden-phase');
    document.getElementById('phase-hero').classList.remove('hidden-phase');
    document.getElementById('phase-hero').classList.add('active-phase');
    document.body.classList.remove('no-scroll');
    initCanvas();
}

function nextPhase(currentPhaseId, nextPhaseId) {
    document.getElementById(currentPhaseId).classList.remove('active-phase');
    document.getElementById(currentPhaseId).classList.add('hidden-phase');
    document.getElementById(nextPhaseId).classList.remove('hidden-phase');
    document.getElementById(nextPhaseId).classList.add('active-phase');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ===================================================================
   Envelope Animation Logic
=================================================================== */
function openEnvelope() {
    const env = document.querySelector('.envelope');
    if (!env.classList.contains('open')) {
        env.classList.add('open');
        setTimeout(() => {
            document.getElementById('envelope-view').classList.add('hidden');
            document.getElementById('letter-view').classList.remove('hidden');
            document.getElementById('letter-view').classList.add('active-phase');
        }, 1200);
    }
}

/* ===================================================================
   Intersection Observer (Scroll Animations)
=================================================================== */
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.2, rootMargin: "0px 0px -50px 0px" });

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    
    // Timeline Scroll Line Logic
    window.addEventListener('scroll', () => {
        const timeline = document.querySelector('.timeline-container');
        if (timeline && timeline.getBoundingClientRect().top < window.innerHeight) {
            const scrollPos = window.scrollY - (timeline.offsetTop - window.innerHeight / 2);
            const totalHeight = timeline.offsetHeight;
            let percentage = (scrollPos / totalHeight) * 100;
            percentage = Math.max(0, Math.min(100, percentage));
            document.documentElement.style.setProperty('--scroll-height', `${percentage}%`);
        }
    });

    renderGifts();
    startMemory(4); // default easy mode
    initWords();
});

/* ===================================================================
   Canvas Background
=================================================================== */
function initCanvas() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
    window.addEventListener('resize', resize); resize();

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.r = Math.random() * 2 + 1;
            this.sp = 0.1 + Math.random() * 0.4;
            this.op = Math.random();
            this.tw = 0.005 + Math.random() * 0.01;
            this.hue = [350, 340, 30, 280][Math.floor(Math.random() * 4)];
        }
        update() {
            this.y -= this.sp;
            this.op += this.tw;
            if (this.op > 1 || this.y < 0) this.reset();
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = Math.abs(Math.sin(this.op));
            ctx.fillStyle = `hsl(${this.hue},80%,75%)`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < 100; i++) particles.push(new Particle());

    (function loop() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(loop);
    })();
}

/* ===================================================================
   Global Score / Level / Streak System (Restored from test.html)
=================================================================== */
let score = 0, level = 1, xp = 0, streak = 0;
const XP_PER_LEVEL = 20;

function addScore(pts, el) {
    score += pts; xp += pts; streak++;
    
    // Streak bonus
    if (streak > 0 && streak % 5 === 0) { 
        addScore(5, null); 
        showToast(`🔥 ${streak} Streak BONUS! +5 ❤️`); 
    }
    
    // Level up
    while (xp >= XP_PER_LEVEL) { 
        xp -= XP_PER_LEVEL; 
        level++; 
        showToast(`🌟 Level Up! You're now Level ${level}!`); 
        checkVaultLock();
    }
    
    updateUI();
    
    // Pop animation
    if (el) {
        const pop = document.createElement('div');
        pop.className = 'score-pop';
        pop.textContent = `+${pts} ❤️`;
        const rect = el.getBoundingClientRect();
        pop.style.left = (rect.left + rect.width / 2) + 'px';
        pop.style.top = rect.top + 'px';
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 1300);
    }
}

function updateUI() {
    document.getElementById('score-display').textContent = score;
    document.getElementById('level-display').textContent = level;
    document.getElementById('streak-display').textContent = streak;
    document.getElementById('lvl-txt').textContent = level;
    document.getElementById('xp-txt').textContent = `${xp} / ${XP_PER_LEVEL} XP`;
    document.getElementById('xp-bar').style.width = (xp / XP_PER_LEVEL * 100) + '%';
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}

function switchGame(game, btnEl) {
    document.querySelectorAll('.game-view').forEach(p => p.classList.add('hidden'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('game-' + game).classList.remove('hidden');
    btnEl.classList.add('active');
}

/* Vault Lock Logic */
function checkVaultLock() {
    if (level >= 3) {
        const lock = document.getElementById('vault-lock');
        const btn = document.getElementById('vault-btn');
        if (lock) {
            lock.style.display = 'none';
            btn.disabled = false;
            btn.style.opacity = '1';
            showToast("🔓 Gift Vault Unlocked!");
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        }
    }
}

/* ===================================================================
   Game 1: Memory Match (Restored from test.html)
=================================================================== */
const MEMORY_EMOJIS = ['💖', '🌸', '🎀', '👑', '🌺', '🌹', '💐', '🌼', '🩷', '🌷', '🤍', '💝'];
let memCards = [], memFlipped = [], memMatched = 0, memLocked = false, memMoves = 0, memCols = 4;

function startMemory(cols) {
    memCols = cols;
    memFlipped = []; memMatched = 0; memMoves = 0; memLocked = false;
    const rows = 4;
    const pairs = (cols * rows) / 2;
    const chosen = MEMORY_EMOJIS.slice(0, pairs);
    memCards = [...chosen, ...chosen].sort(() => Math.random() - 0.5);
    
    const g = document.getElementById('memory-grid');
    g.innerHTML = '';
    g.style.gridTemplateColumns = `repeat(${memCols}, 80px)`;
    
    memCards.forEach((emoji, i) => {
        const card = document.createElement('div');
        card.className = 'mem-card';
        card.innerHTML = `
            <div class="mem-card-face mem-card-back">💖</div>
            <div class="mem-card-face mem-card-front">${emoji}</div>`;
        card.onclick = () => flipCard(card, i, emoji);
        g.appendChild(card);
    });
    document.getElementById('mem-status').textContent = `Moves: 0 | Matched: 0 / ${pairs}`;
}

function flipCard(card, idx, emoji) {
    if (memLocked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    card.classList.add('flipped');
    memFlipped.push({ card, idx, emoji });
    
    if (memFlipped.length === 2) {
        memMoves++;
        memLocked = true;
        const [a, b] = memFlipped;
        if (a.emoji === b.emoji) {
            a.card.classList.add('matched'); b.card.classList.add('matched');
            memMatched++;
            memFlipped = []; memLocked = false;
            const pairs = (memCols * 4) / 2;
            addScore(3, b.card);
            document.getElementById('mem-status').textContent = `Moves: ${memMoves} | Matched: ${memMatched} / ${pairs}`;
            
            if (memMatched === pairs) {
                setTimeout(() => {
                    addScore(15, null);
                    confetti();
                    showToast(`Amazing! Matched all in ${memMoves} moves! +15 ❤️`);
                }, 500);
            }
        } else {
            setTimeout(() => {
                a.card.classList.remove('flipped');
                b.card.classList.remove('flipped');
                memFlipped = []; memLocked = false;
                streak = Math.max(0, streak - 1); updateUI();
            }, 900);
        }
    }
}

/* ===================================================================
   Game 2: Word of Love (Restored from test.html)
=================================================================== */
const WORD_BANK = [
    { word: 'MOTHER', clue: 'The person who gave you life and loves you unconditionally', cat: '💖 Family' },
    { word: 'WARMTH', clue: 'The feeling of a mom\'s hug on a cold day', cat: '🌞 Feelings' },
    { word: 'FLOWER', clue: 'A beautiful gift for a beautiful person', cat: '🌸 Nature' },
    { word: 'TENDER', clue: 'Gentle care and loving patience', cat: '💝 Qualities' },
    { word: 'BRAVE', clue: 'A word that perfectly describes every mother', cat: '💪 Strength' },
    { word: 'HUGS', clue: 'Moms dispense these for free, unlimited supply', cat: '🤗 Love' },
    { word: 'GRACE', clue: 'Moving through life with beauty and dignity', cat: '👑 Elegance' },
    { word: 'LOYAL', clue: 'Always by your side no matter what, just like Mom', cat: '🛡️ Devotion' },
    { word: 'SMILE', clue: 'Mom\'s most powerful superpower', cat: '😊 Joy' },
    { word: 'HEART', clue: 'Mom keeps yours safe, always', cat: '💕 Love' },
];

let wordQueue = [], wordIdx = 0, currentWord = '', currentGuessed = [];

function initWords() {
    wordQueue = [...WORD_BANK].sort(() => Math.random() - 0.5);
    wordIdx = 0;
    renderWordProgress();
    loadWord();
}

function renderWordProgress() {
    const el = document.getElementById('word-progress');
    el.innerHTML = wordQueue.map((_, i) => `<div class="word-dot ${i < wordIdx ? 'done' : i === wordIdx ? 'current' : ''}"></div>`).join('');
}

function loadWord() {
    if (wordIdx >= wordQueue.length) {
        addScore(20, null);
        confetti();
        showToast("Completed all words! +20 ❤️");
        wordIdx = 0; renderWordProgress(); loadWord(); return;
    }
    const entry = wordQueue[wordIdx];
    currentWord = entry.word;
    currentGuessed = new Array(currentWord.length).fill(null);
    
    document.getElementById('word-clue').textContent = `"${entry.clue}"`;
    document.getElementById('word-cat').textContent = entry.cat;
    document.getElementById('word-feedback').textContent = '';
    document.getElementById('word-next-btn').classList.add('hidden');
    
    const blanks = document.getElementById('word-blanks');
    blanks.innerHTML = '';
    currentWord.split('').forEach((_, i) => {
        const b = document.createElement('div');
        b.className = 'letter-box';
        b.id = `lbox-${i}`;
        blanks.appendChild(b);
    });
    
    const choices = document.getElementById('letter-choices');
    choices.innerHTML = '';
    
    let chars = currentWord.split('');
    const extra = "ABCDEFGHILMNOPQRSTUV".split('').sort(() => Math.random() - 0.5).slice(0, 4);
    chars = [...chars, ...extra].sort(() => Math.random() - 0.5);
    
    chars.forEach(char => {
        const btn = document.createElement('button');
        btn.className = 'letter-choice';
        btn.textContent = char;
        btn.onclick = () => handleWordGuess(char, btn);
        choices.appendChild(btn);
    });
}

function handleWordGuess(char, btn) {
    let found = false;
    currentWord.split('').forEach((c, i) => {
        if (c === char && currentGuessed[i] === null) {
            currentGuessed[i] = char;
            const box = document.getElementById(`lbox-${i}`);
            box.textContent = char;
            box.classList.add('filled');
            found = true;
        }
    });

    if (found) {
        btn.disabled = true;
        btn.style.background = 'var(--gold)';
        btn.style.color = 'white';
        btn.style.borderColor = 'var(--gold)';
        addScore(1, document.getElementById('word-blanks'));
        
        if (!currentGuessed.includes(null)) {
            document.getElementById('word-feedback').textContent = "Perfect! 💕";
            document.getElementById('word-next-btn').classList.remove('hidden');
            addScore(10, null);
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
        }
    } else {
        btn.style.borderColor = '#ef4444';
        btn.style.color = '#ef4444';
        streak = Math.max(0, streak - 1); updateUI();
        setTimeout(() => { btn.style.borderColor = ''; btn.style.color = ''; }, 500);
    }
}

function nextWord() {
    wordIdx++;
    renderWordProgress();
    loadWord();
}

/* ===================================================================
   Phase 6: Gifts Vault
=================================================================== */
const giftData = [
    { icon: '🌺', title: 'Gift of Peace', msg: 'May your days be as calm and beautiful as a blooming garden.' },
    { icon: '✈️', title: 'Gift of Adventure', msg: 'To many more beautiful memories and trips together.' },
    { icon: '💆‍♀️', title: 'Gift of Rest', msg: 'A reminder to take time for yourself, because you deserve it.' },
    { icon: '🍫', title: 'Gift of Sweetness', msg: 'For the sweetest mom, bringing joy to everyone around her.' },
    { icon: '💎', title: 'Gift of Value', msg: 'You are precious to us, more than words can say.' },
    { icon: '💖', title: 'Gift of Endless Love', msg: 'My love for you will never fade. Thank you for everything.' }
];

function renderGifts() {
    const grid = document.getElementById('gifts-grid');
    if (!grid) return;
    grid.innerHTML = '';
    giftData.forEach((g, i) => {
        const b = document.createElement('div');
        b.className = 'gift-box';
        b.innerHTML = `
            <div class="gift-box-inner">
                <div class="gift-box-front">
                    <span class="box-icon">🎁</span>
                    <p>Tap to open</p>
                </div>
                <div class="gift-box-back">
                    <span class="box-icon">${g.icon}</span>
                    <p>${g.msg}</p>
                </div>
            </div>
        `;
        b.onclick = () => openGift(b);
        grid.appendChild(b);
    });
}

function openGift(el) {
    if (!el.classList.contains('opened')) {
        el.classList.add('opened');
        confetti({ particleCount: 60, spread: 80, origin: { y: 0.6 } });
    }
}

function closeModal() {
    document.getElementById('gift-modal').classList.remove('show');
    setTimeout(() => {
        document.getElementById('gift-modal').classList.add('hidden');
    }, 350);
}

function showTutorial() {
    const m = document.getElementById('tutorial-modal');
    m.classList.remove('hidden');
    m.style.display = 'flex';
    setTimeout(() => {
        m.classList.add('show');
    }, 50);
}

function closeTutorial() {
    const m = document.getElementById('tutorial-modal');
    m.classList.remove('show');
    setTimeout(() => {
        m.style.display = 'none';
        m.classList.add('hidden');
    }, 350);
}
