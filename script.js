// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const livesDisplay = document.querySelector('.lives');
const scoreDisplay = document.querySelector('.score');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreDisplay = document.getElementById('finalScore');

// Game state
let gameRunning = true;
let lives = 3;
let score = 0;
let gameSpeed = 5;
let gravity = 0.8;
let jumpForce = -15;

// Player object
const player = {
    x: 100,
    y: canvas.height - 100,
    width: 30,
    height: 50,
    velocityY: 0,
    isJumping: false,
    lane: 1, // 0: left, 1: center, 2: right
    laneWidth: 200
};

// Obstacles array
let obstacles = [];
let coins = [];

// Input handling
const keys = {};
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    // Prevent default for game keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Game functions
function updatePlayer() {
    // Handle movement
    if ((keys['ArrowLeft'] || keys['a']) && player.lane > 0) {
        player.lane--;
    }
    if ((keys['ArrowRight'] || keys['d']) && player.lane < 2) {
        player.lane++;
    }
    
    // Update player x position based on lane
    player.x = 100 + (player.lane * player.laneWidth);
    
    // Handle jumping
    if ((keys['ArrowUp'] || keys['w'] || keys[' ']) && !player.isJumping) {
        player.velocityY = jumpForce;
        player.isJumping = true;
    }
    
    // Apply gravity
    player.velocityY += gravity;
    player.y += player.velocityY;
    
    // Ground collision
    if (player.y > canvas.height - 100) {
        player.y = canvas.height - 100;
        player.velocityY = 0;
        player.isJumping = false;
    }
}

function createObstacle() {
    if (Math.random() < 0.02) { // 2% chance per frame
        const lane = Math.floor(Math.random() * 3);
        const x = 100 + (lane * player.laneWidth);
        obstacles.push({
            x: x,
            y: canvas.height - 80,
            width: 40,
            height: 60,
            lane: lane
        });
    }
}

function createCoin() {
    if (Math.random() < 0.03) { // 3% chance per frame
        const lane = Math.floor(Math.random() * 3);
        const x = 100 + (lane * player.laneWidth);
        coins.push({
            x: x + 15,
            y: canvas.height - 120,
            width: 20,
            height: 20,
            lane: lane
        });
    }
}

function updateObstacles() {
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= gameSpeed;
        
        // Remove obstacles that are off screen
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
        }
    }
}

function updateCoins() {
    for (let i = coins.length - 1; i >= 0; i--) {
        coins[i].x -= gameSpeed;
        
        // Remove coins that are off screen
        if (coins[i].x + coins[i].width < 0) {
            coins.splice(i, 1);
        }
    }
}

function checkCollisions() {
    // Check obstacle collisions
    for (let obstacle of obstacles) {
        if (player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y) {
            
            // Collision detected
            lives--;
            updateLivesDisplay();
            
            // Remove the obstacle
            const index = obstacles.indexOf(obstacle);
            if (index > -1) {
                obstacles.splice(index, 1);
            }
            
            // Check if game over
            if (lives <= 0) {
                gameOver();
            }
            
            // Brief invincibility
            player.x = -100;
            setTimeout(() => {
                player.x = 100 + (player.lane * player.laneWidth);
            }, 1000);
        }
    }
    
    // Check coin collisions
    for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        if (player.x < coin.x + coin.width &&
            player.x + player.width > coin.x &&
            player.y < coin.y + coin.height &&
            player.y + player.height > coin.y) {
            
            // Collect coin
            score += 10;
            updateScoreDisplay();
            coins.splice(i, 1);
        }
    }
}

function updateLivesDisplay() {
    const hearts = '❤️'.repeat(lives);
    livesDisplay.textContent = `Lives: ${hearts}`;
}

function updateScoreDisplay() {
    scoreDisplay.textContent = `Score: ${score}`;
}

function gameOver() {
    gameRunning = false;
    finalScoreDisplay.textContent = score;
    gameOverScreen.style.display = 'block';
}

function restartGame() {
    // Reset game state
    gameRunning = true;
    lives = 3;
    score = 0;
    gameSpeed = 5;
    
    // Reset player
    player.x = 100;
    player.y = canvas.height - 100;
    player.velocityY = 0;
    player.isJumping = false;
    player.lane = 1;
    
    // Clear obstacles and coins
    obstacles = [];
    coins = [];
    
    // Update displays
    updateLivesDisplay();
    updateScoreDisplay();
    
    // Hide game over screen
    gameOverScreen.style.display = 'none';
}

function drawPlayer() {
    ctx.fillStyle = '#4A90E2';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Draw player details (simple stick figure)
    ctx.fillStyle = '#000';
    // Head
    ctx.beginPath();
    ctx.arc(player.x + player.width/2, player.y + 10, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Arms
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(player.x + 5, player.y + 20);
    ctx.lineTo(player.x - 5, player.y + 25);
    ctx.moveTo(player.x + player.width - 5, player.y + 20);
    ctx.lineTo(player.x + player.width + 5, player.y + 25);
    ctx.stroke();
    
    // Legs
    ctx.beginPath();
    ctx.moveTo(player.x + 8, player.y + player.height);
    ctx.lineTo(player.x + 5, player.y + player.height + 15);
    ctx.moveTo(player.x + player.width - 8, player.y + player.height);
    ctx.lineTo(player.x + player.width - 5, player.y + player.height + 15);
    ctx.stroke();
}

function drawObstacles() {
    ctx.fillStyle = '#E74C3C';
    obstacles.forEach(obstacle => {
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Draw obstacle details
        ctx.fillStyle = '#C0392B';
        ctx.fillRect(obstacle.x + 5, obstacle.y + 5, obstacle.width - 10, obstacle.height - 10);
        ctx.fillStyle = '#E74C3C';
    });
}

function drawCoins() {
    ctx.fillStyle = '#F1C40F';
    coins.forEach(coin => {
        ctx.beginPath();
        ctx.arc(coin.x + coin.width/2, coin.y + coin.height/2, coin.width/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Coin shine
        ctx.fillStyle = '#F39C12';
        ctx.beginPath();
        ctx.arc(coin.x + coin.width/2 - 2, coin.y + coin.height/2 - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F1C40F';
    });
}

function drawBackground() {
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#98FB98');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Ground
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, canvas.height - 40, canvas.width, 40);
    
    // Lane markers
    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 2;
    ctx.setLineDash([20, 20]);
    
    for (let i = 1; i < 3; i++) {
        const x = 100 + (i * player.laneWidth);
        ctx.beginPath();
        ctx.moveTo(x, canvas.height - 40);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    ctx.setLineDash([]);
}

function gameLoop() {
    if (!gameRunning) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    drawBackground();
    
    // Update game objects
    updatePlayer();
    createObstacle();
    createCoin();
    updateObstacles();
    updateCoins();
    checkCollisions();
    
    // Draw game objects
    drawObstacles();
    drawCoins();
    drawPlayer();
    
    // Increase score over time
    score += 0.1;
    updateScoreDisplay();
    
    // Increase game speed gradually
    gameSpeed += 0.001;
    
    // Continue game loop
    requestAnimationFrame(gameLoop);
}

// Initialize game
updateLivesDisplay();
updateScoreDisplay();

// Start the game
gameLoop();
