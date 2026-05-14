const allImages = [
  'images/baba.png', 'images/haruyo.png', 'images/hirai.png',
  'images/kunie.png', 'images/masuda.png', 'images/masudaei.png',
  'images/masudaman.png', 'images/masudaman2.png', 'images/mitani.png',
  'images/miyazaki.png', 'images/okazaki.png', 'images/oobayashi.png',
  'images/sasaki.png', 'images/sato.png', 'images/tanaka.png',
  'images/tani.png', 'images/tazima.png', 'images/toshiro.png',
  'images/yamane.png', 'images/yamashita.png', 'images/yokota.png',
  'images/yonezawa.png', 'images/yudou.png'
];

const backImage = 'images/cover.png';

let currentLevel = 'easy';
let cards = [];
let flippedCards = [];
let matchedCount = 0;
let moves = 0;
let timer = null;
let seconds = 0;
let isLocked = false; // Prevent clicking while animating

// DOM Elements
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const clearScreen = document.getElementById('clear-screen');
const gameBoard = document.getElementById('game-board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const clearMessage = document.getElementById('clear-message');

const levelConfig = {
  easy: { pairs: 8, class: 'easy' },
  normal: { pairs: 12, class: 'normal' },
  hard: { pairs: 18, class: 'hard' }
};

// Event Listeners
document.querySelectorAll('.level-buttons .btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    currentLevel = e.target.dataset.level;
    startGame();
  });
});

document.getElementById('btn-back').addEventListener('click', showStartScreen);
document.getElementById('btn-retry').addEventListener('click', showStartScreen);

function showStartScreen() {
  clearInterval(timer);
  startScreen.classList.add('active');
  gameScreen.classList.remove('active');
  clearScreen.classList.remove('active');
}

function startGame() {
  startScreen.classList.remove('active');
  clearScreen.classList.remove('active');
  gameScreen.classList.add('active');

  // Reset stats
  moves = 0;
  seconds = 0;
  matchedCount = 0;
  flippedCards = [];
  isLocked = false;
  updateStats();
  
  clearInterval(timer);
  timer = setInterval(() => {
    seconds++;
    updateStats();
  }, 1000);

  // Configure Board
  gameBoard.className = `game-board ${levelConfig[currentLevel].class}`;
  gameBoard.innerHTML = '';

  // Prepare cards
  const numPairs = levelConfig[currentLevel].pairs;
  
  // Shuffle allImages and pick numPairs
  let shuffledImages = [...allImages].sort(() => Math.random() - 0.5);
  let selectedImages = shuffledImages.slice(0, numPairs);
  
  // Create pairs
  let deck = [...selectedImages, ...selectedImages];
  deck.sort(() => Math.random() - 0.5); // Shuffle deck

  // Create DOM elements
  deck.forEach((imgSrc, index) => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.image = imgSrc;
    card.dataset.index = index;

    card.innerHTML = `
      <div class="card-face card-face-back">
        <img src="${backImage}" alt="Back" class="card-back">
      </div>
      <div class="card-face card-face-front">
        <img src="${imgSrc}" alt="Front" class="card-front">
      </div>
    `;

    card.addEventListener('click', () => flipCard(card));
    gameBoard.appendChild(card);
  });
}

function flipCard(card) {
  if (isLocked) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    updateStats();
    checkForMatch();
  }
}

function checkForMatch() {
  const [card1, card2] = flippedCards;
  const isMatch = card1.dataset.image === card2.dataset.image;

  if (isMatch) {
    card1.classList.add('matched');
    card2.classList.add('matched');
    matchedCount += 2;
    flippedCards = [];
    
    // Check win condition
    if (matchedCount === levelConfig[currentLevel].pairs * 2) {
      setTimeout(gameClear, 500);
    }
  } else {
    isLocked = true;
    setTimeout(() => {
      card1.classList.remove('flipped');
      card2.classList.remove('flipped');
      flippedCards = [];
      isLocked = false;
    }, 1000);
  }
}

function updateStats() {
  movesEl.textContent = `手数: ${moves}`;
  timerEl.textContent = `時間: ${seconds}秒`;
}

function gameClear() {
  clearInterval(timer);
  gameScreen.classList.remove('active');
  clearScreen.classList.add('active');
  clearMessage.innerHTML = `クリアおめでとうございます！<br>手数: ${moves}<br>クリア時間: ${seconds}秒`;
  
  // 賑やかな紙吹雪アニメーション
  const duration = 3000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#ffb3ba', '#bae1ff', '#baffc9', '#ffffba', '#ffd8b1']
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#ffb3ba', '#bae1ff', '#baffc9', '#ffffba', '#ffd8b1']
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
}
