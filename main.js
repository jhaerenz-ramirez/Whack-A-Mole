const cursor = document.querySelector('.cursor');
const holes = [...document.querySelectorAll('.hole')];

const scoreEl = document.querySelector('.score span');
const timerEl = document.querySelector('.timer span');
const highScoreEl = document.querySelector('.high-score span');

const resetBtn = document.querySelector('.reset');
const startBtn = document.querySelector('.start');

const startScreen = document.querySelector('.start-screen');
const readyText = document.querySelector('.ready-text');

let score = 0;
let highScore = Number(localStorage.getItem('whackHighScore')) || 0;

let timeLeft = 30;

let timer = null;
let countdownInterval = null;
let moleTimer = null;
let nextMoleTimer = null;

let gameOver = false;
let gameStarted = false;

const sound = new Audio('./smash.mp3');

highScoreEl.textContent = highScore;

function updateHighScore() {
    if (score > highScore) {
        highScore = score;

        highScoreEl.textContent = highScore;

        localStorage.setItem('whackHighScore', highScore);
    }
}

function run() {
    if (gameOver || !gameStarted) return;

    const i = Math.floor(Math.random() * holes.length);
    const hole = holes[i];

    const img = document.createElement('img');

    img.classList.add('mole');
    img.src = './mole.png';
    img.alt = 'Mole';

    img.addEventListener('pointerdown', (e) => {
        e.preventDefault();

        if (gameOver || !gameStarted || img.dataset.hit) return;

        img.dataset.hit = 'true';

        score += 10;

        sound.currentTime = 0;
        sound.play().catch(() => {});

        scoreEl.textContent = score;

        updateHighScore();

        img.src = './mole-whacked.png';

        clearTimeout(moleTimer);
        clearTimeout(nextMoleTimer);

        nextMoleTimer = setTimeout(() => {
            if (hole.contains(img)) {
                hole.removeChild(img);
            }

            run();
        }, 300);
    });

    hole.appendChild(img);

    moleTimer = setTimeout(() => {
        if (hole.contains(img)) {
            hole.removeChild(img);
        }

        run();
    }, 1500);
}

function startTimer() {
    clearInterval(timer);

    timer = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            timerEl.textContent = timeLeft;
        }

        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

function startCountdown() {
    if (gameStarted || startBtn.disabled) return;

    let count = 3;

    startBtn.disabled = true;
    startBtn.style.display = 'none';

    readyText.textContent = 'READY?';

    function nextCount() {
        if (count > 0) {
            readyText.textContent = count;
            count--;

            countdownInterval = setTimeout(nextCount, 1000);
        } else {
            readyText.textContent = 'GO!';

            countdownInterval = setTimeout(() => {
                startScreen.classList.add('hide');

                gameStarted = true;
                gameOver = false;

                run();
                startTimer();
            }, 700);
        }
    }

    nextCount();
}

function endGame() {
    if (gameOver) return;

    gameOver = true;
    gameStarted = false;

    clearInterval(timer);
    clearTimeout(moleTimer);
    clearTimeout(nextMoleTimer);

    holes.forEach(hole => {
        hole.innerHTML = '';
    });

    alert(
        "GAME OVER! Your score: " + score +
        "\nHighest Score: " + highScore
    );
}

function resetGame() {
    clearInterval(timer);

    clearTimeout(moleTimer);
    clearTimeout(nextMoleTimer);
    clearTimeout(countdownInterval);

    score = 0;
    timeLeft = 30;

    gameOver = false;
    gameStarted = false;

    scoreEl.textContent = score;
    timerEl.textContent = timeLeft;

    holes.forEach(hole => {
        hole.innerHTML = '';
    });

    readyText.textContent = 'READY?';

    startBtn.style.display = 'block';
    startBtn.disabled = false;

    startScreen.classList.remove('hide');
}

startBtn.addEventListener('click', startCountdown);

resetBtn.addEventListener('click', resetGame);

/* DESKTOP HAMMER */

window.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
        cursor.style.top = e.clientY + 'px';
        cursor.style.left = e.clientX + 'px';
    }
});

window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') {
        cursor.classList.add('active');
    }
});

window.addEventListener('pointerup', () => {
    cursor.classList.remove('active');
});

window.addEventListener('pointercancel', () => {
    cursor.classList.remove('active');
});