const blockSize = 25, rows = 20, cols = 20;
let board, context, snakeX, snakeY, velocityX = 0, velocityY = 0, snakeBody = [];
let foodX, foodY, score = 0, level = 1, gameSpeed = 150, gameInterval, gameOver = false, highScore;

window.onload = function() {
    board = document.getElementById("board");
    board.height = rows * blockSize; board.width = cols * blockSize;
    context = board.getContext("2d");
    document.addEventListener("keydown", changeDirection);

    // High Score Init
    highScore = localStorage.getItem("snakeHighScore") || 0;
    document.getElementById("highScoreVal").innerText = highScore;

    // Theme Switcher Logic
    const toggleSwitch = document.querySelector('#checkbox');
    toggleSwitch.addEventListener('change', (e) => {
        const theme = e.target.checked ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        document.getElementById('theme-label').innerText = e.target.checked ? "Early Bird" : "Night Owl";
    });

    resetGame();
};

function resetGame() {
    snakeX = blockSize * 5; snakeY = blockSize * 5;
    velocityX = 0; velocityY = 0; snakeBody = [];
    score = 0; level = 1; gameSpeed = 150; gameOver = false;
    document.getElementById("game-over-screen").classList.add("hidden");
    document.getElementById("new-record-msg").classList.add("hidden");
    updateUI(); placeFood();
    clearInterval(gameInterval);
    gameInterval = setInterval(update, gameSpeed);
}

function update() {
    if (gameOver) return;
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent-color').trim();
    const foodColor = styles.getPropertyValue('--food-color').trim();
    
    context.clearRect(0, 0, board.width, board.height);

    // Draw Food
    context.shadowBlur = 15; context.shadowColor = foodColor;
    context.fillStyle = foodColor;
    context.fillRect(foodX+3, foodY+3, blockSize-6, blockSize-6);

    // Eat Food Logic
    if (snakeX == foodX && snakeY == foodY) {
        snakeBody.push([foodX, foodY]);
        score++;
        if (score > highScore) {
            highScore = score;
            localStorage.setItem("snakeHighScore", highScore);
        }
        updateUI(); placeFood(); checkLevel();
    }

    // Body Movement
    for (let i = snakeBody.length - 1; i > 0; i--) snakeBody[i] = snakeBody[i - 1];
    if (snakeBody.length) snakeBody[0] = [snakeX, snakeY];

    // Head Movement
    snakeX += velocityX * blockSize; snakeY += velocityY * blockSize;
    
    // Draw Snake
    context.shadowBlur = 10; context.shadowColor = accent;
    context.fillStyle = accent;
    context.fillRect(snakeX, snakeY, blockSize, blockSize);
    snakeBody.forEach(part => context.fillRect(part[0], part[1], blockSize, blockSize));
    context.shadowBlur = 0;

    // Collisions
    if (snakeX < 0 || snakeX >= cols*blockSize || snakeY < 0 || snakeY >= rows*blockSize) endGame();
    snakeBody.forEach(part => { if(snakeX == part[0] && snakeY == part[1]) endGame(); });
}

function changeDirection(e) {
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault();
    if (e.code == "ArrowUp" && velocityY != 1) { velocityX = 0; velocityY = -1; }
    else if (e.code == "ArrowDown" && velocityY != -1) { velocityX = 0; velocityY = 1; }
    else if (e.code == "ArrowLeft" && velocityX != 1) { velocityX = -1; velocityY = 0; }
    else if (e.code == "ArrowRight" && velocityX != -1) { velocityX = 1; velocityY = 0; }
}

function placeFood() {
    foodX = Math.floor(Math.random() * cols) * blockSize;
    foodY = Math.floor(Math.random() * rows) * blockSize;
}

function checkLevel() {
    let oldLevel = level;
    if (score >= 5 && score < 10) level = 2;
    else if (score >= 10) level = 3;

    if (level !== oldLevel) {
        gameSpeed = level === 2 ? 110 : 80;
        clearInterval(gameInterval);
        gameInterval = setInterval(update, gameSpeed);
        updateUI();
    }
}

function updateUI() {
    document.getElementById("scoreVal").innerText = score;
    document.getElementById("levelVal").innerText = level;
    document.getElementById("highScoreVal").innerText = highScore;
}

function endGame() {
    gameOver = true;
    document.getElementById("finalScore").innerText = score;
    if (score >= highScore && score > 0) document.getElementById("new-record-msg").classList.remove("hidden");
    document.getElementById("game-over-screen").classList.remove("hidden");
}