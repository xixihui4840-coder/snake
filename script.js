document.addEventListener('DOMContentLoaded', () => {
    // 获取画布和上下文
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    
    // 游戏配置
    const gridSize = 25; // 网格大小
    const tileCount = canvas.width / gridSize; // 网格数量
    let speed = 7; // 游戏速度
    const speedRangeElement = document.getElementById('speedRange');
    const speedValueElement = document.getElementById('speedValue');
    
    // 蛇的初始位置和速度
    let snake = [
        { x: 5, y: 5 } // 蛇头
    ];
    let velocityX = 0;
    let velocityY = 0;
    
    // 食物初始位置
    let foodX = 10;
    let foodY = 10;
    
    // 游戏状态
    let gameRunning = false;
    let gamePaused = false;
    let gameOver = false;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    
    // 更新分数显示
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    highScoreElement.textContent = highScore;
    
    // 按钮元素
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    
    // 速度控制
    speedRangeElement.addEventListener('input', function() {
        speed = parseInt(this.value);
        speedValueElement.textContent = speed;
    });
    
    // 游戏循环
function gameLoop() {
    if (gameRunning && !gamePaused) {
        if (gameOver) {
            drawGameOver();
            return;
        }
        
        // 游戏开始后隐藏按钮
        if (gameRunning && !gameOver && !gamePaused) {
            gameControls.style.opacity = '0';
            gameControls.style.pointerEvents = 'none';
        }
        
        setTimeout(() => {
            clearCanvas();
            moveSnake();
            checkCollision();
            drawFood();
            drawSnake();
            gameLoop();
        }, 1000 / speed);
    }
}
    
    // 清空画布
    function clearCanvas() {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制网格
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= tileCount; i++) {
            ctx.beginPath();
            ctx.moveTo(i * gridSize, 0);
            ctx.lineTo(i * gridSize, canvas.height);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(0, i * gridSize);
            ctx.lineTo(canvas.width, i * gridSize);
            ctx.stroke();
        }
    }
    
    // 绘制蛇
function drawSnake() {
    // 绘制蛇身
    for (let i = 0; i < snake.length; i++) {
        // 计算蛇身体部分的大小比例（头大尾小的视觉差）
        const sizeRatio = 1 - (i / snake.length * 0.3); // 头部是100%大小，尾部是70%大小
        const partSize = gridSize * sizeRatio;
        const offset = (gridSize - partSize) / 2;
        
        // 蛇头特殊颜色
        if (i === 0) {
            ctx.fillStyle = '#34c759'; // Apple绿色
            // 绘制圆形蛇头
            ctx.beginPath();
            ctx.arc(
                snake[i].x * gridSize + gridSize/2,
                snake[i].y * gridSize + gridSize/2,
                (gridSize/2 - 1) * sizeRatio,
                0,
                Math.PI * 2
            );
            ctx.fill();
        } else {
            // 蛇身渐变色
            const gradientPosition = i / snake.length;
            ctx.fillStyle = `rgba(52, 199, 89, ${1 - gradientPosition * 0.4})`;
            
            // 圆角矩形蛇身，大小随着位置变化
            roundRect(
                ctx,
                snake[i].x * gridSize + offset,
                snake[i].y * gridSize + offset,
                partSize - 2,
                partSize - 2,
                4 * sizeRatio
            );
        }
    }
}
    
    // 移动蛇
    function moveSnake() {
        // 创建新的蛇头
        const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
        snake.unshift(head); // 添加到蛇身前面
        
        // 检查是否吃到食物
        if (head.x === foodX && head.y === foodY) {
            // 增加分数
            score += 10;
            scoreElement.textContent = score;
            
            // 添加吃到食物的视觉效果
            addRippleEffect(
                foodX * gridSize + gridSize/2,
                foodY * gridSize + gridSize/2
            );
            
            // 更新最高分
            if (score > highScore) {
                highScore = score;
                highScoreElement.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            // 生成新的食物
            generateFood();
            
            // 增加游戏速度（仅当未手动调整时）
            if (score % 50 === 0 && speed < 15) {
                speed += 1;
                speedRangeElement.value = speed;
                speedValueElement.textContent = speed;
            }
        } else {
            // 如果没吃到食物，移除蛇尾
            snake.pop();
        }
    }
    
    // 生成食物
    function generateFood() {
        // 随机生成食物位置
        function getRandomPosition() {
            return Math.floor(Math.random() * tileCount);
        }
        
        // 确保食物不会生成在蛇身上
        let newFoodPosition = false;
        while (!newFoodPosition) {
            foodX = getRandomPosition();
            foodY = getRandomPosition();
            
            // 检查是否与蛇身重叠
            newFoodPosition = true;
            for (let i = 0; i < snake.length; i++) {
                if (snake[i].x === foodX && snake[i].y === foodY) {
                    newFoodPosition = false;
                    break;
                }
            }
        }
    }
    
    // 绘制食物
    function drawFood() {
        ctx.fillStyle = '#ff3b30'; // Apple红色
        
        // 绘制苹果形状
        ctx.beginPath();
        ctx.arc(
            foodX * gridSize + gridSize/2,
            foodY * gridSize + gridSize/2,
            gridSize/2 - 1,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        // 添加苹果叶子
        ctx.fillStyle = '#34c759';
        ctx.beginPath();
        ctx.ellipse(
            foodX * gridSize + gridSize/2 + 2,
            foodY * gridSize + gridSize/2 - gridSize/3,
            gridSize/6,
            gridSize/4,
            Math.PI / 4,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
    
    // 检查碰撞
    function checkCollision() {
        const head = snake[0];
        
        // 检查是否撞墙
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            gameOver = true;
        }
        
        // 检查是否撞到自己
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                gameOver = true;
                break;
            }
        }
    }
    
    // 获取游戏控制按钮容器
    const gameControls = document.querySelector('.apple-game-controls');
    
    // 绘制游戏结束
function drawGameOver() {
    clearCanvas();
    
    // 半透明背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 游戏结束文字
    ctx.fillStyle = 'white';
    ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 50);
    
    // 分数
    ctx.font = '400 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
    ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2);
    
    // 提示
    ctx.font = '400 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText('点击下方按钮再来一局', canvas.width / 2, canvas.height / 2 + 30);
    
    // 显示游戏控制按钮
    gameControls.classList.add('show');
    gameControls.style.opacity = '1';
    gameControls.style.pointerEvents = 'auto';
    
    // 添加礼花效果
    createFireworks();
    
    gameRunning = false;
    startBtn.innerHTML = '▶';
}
    
    // 开始新游戏
function startNewGame() {
    // 重置游戏状态
    snake = [{ x: 5, y: 5 }];
    velocityX = 1;
    velocityY = 0;
    score = 0;
    scoreElement.textContent = '0';
    gameOver = false;
    gamePaused = false;
    speed = parseInt(speedRangeElement.value);
    speedValueElement.textContent = speed;
    
    // 生成新的食物
    generateFood();
    
    // 开始游戏循环
    if (!gameRunning) {
        gameRunning = true;
        gameLoop();
    }
    
    // 隐藏游戏控制按钮
    gameControls.classList.remove('show');
    gameControls.style.opacity = '0';
    gameControls.style.pointerEvents = 'none';
    
    startBtn.innerHTML = '⏹';
    pauseBtn.innerHTML = '⏸';
}
    
    // 暂停/继续游戏
    function togglePause() {
        if (!gameRunning || gameOver) return;
        
        gamePaused = !gamePaused;
        
        if (gamePaused) {
            pauseBtn.innerHTML = '▶';
            // 显示游戏控制按钮
            gameControls.classList.add('show');
        } else {
            pauseBtn.innerHTML = '⏸';
            // 隐藏游戏控制按钮（仅在悬停时显示）
            gameControls.classList.remove('show');
            gameLoop();
        }
    }
    
    // 按钮事件监听
    startBtn.addEventListener('click', () => {
        // 添加按钮点击效果
        startBtn.classList.add('apple-button-active');
        setTimeout(() => startBtn.classList.remove('apple-button-active'), 200);
        startNewGame();
    });
    
    pauseBtn.addEventListener('click', () => {
        pauseBtn.classList.add('apple-button-active');
        setTimeout(() => pauseBtn.classList.remove('apple-button-active'), 200);
        togglePause();
    });
    
    restartBtn.addEventListener('click', () => {
        restartBtn.classList.add('apple-button-active');
        setTimeout(() => restartBtn.classList.remove('apple-button-active'), 200);
        startNewGame();
    });
    
    // 鼠标移入游戏区域时显示控制按钮
    document.querySelector('.apple-game-container').addEventListener('mouseenter', () => {
        if (!gameOver && !gamePaused) {
            gameControls.style.opacity = '1';
            gameControls.style.pointerEvents = 'auto';
        }
    });
    
    // 鼠标移出游戏区域时隐藏控制按钮（除非游戏结束或暂停）
    document.querySelector('.apple-game-container').addEventListener('mouseleave', () => {
        if (!gameOver && !gamePaused) {
            gameControls.style.opacity = '0';
            gameControls.style.pointerEvents = 'none';
        }
    });
    
    // 键盘控制
    document.addEventListener('keydown', (e) => {
        // 如果游戏未开始或已结束，不响应键盘
        if (!gameRunning || gameOver) return;
        
        // 根据按键改变蛇的移动方向
        switch (e.key) {
            case 'ArrowUp':
                // 防止直接反向移动
                if (velocityY !== 1) {
                    velocityX = 0;
                    velocityY = -1;
                }
                break;
            case 'ArrowDown':
                if (velocityY !== -1) {
                    velocityX = 0;
                    velocityY = 1;
                }
                break;
            case 'ArrowLeft':
                if (velocityX !== 1) {
                    velocityX = -1;
                    velocityY = 0;
                }
                break;
            case 'ArrowRight':
                if (velocityX !== -1) {
                    velocityX = 1;
                    velocityY = 0;
                }
                break;
            case ' ': // 空格键暂停/继续
                togglePause();
                break;
        }
    });
    
    // 移动端触摸控制
    let touchStartX = 0;
    let touchStartY = 0;
    
    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        e.preventDefault();
    }, false);
    
    canvas.addEventListener('touchmove', (e) => {
        if (!gameRunning || gameOver || gamePaused) return;
        
        e.preventDefault();
        
        const touchEndX = e.touches[0].clientX;
        const touchEndY = e.touches[0].clientY;
        
        const dx = touchEndX - touchStartX;
        const dy = touchEndY - touchStartY;
        
        // 判断滑动方向
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平方向
            if (dx > 0 && velocityX !== -1) { // 右滑
                velocityX = 1;
                velocityY = 0;
            } else if (dx < 0 && velocityX !== 1) { // 左滑
                velocityX = -1;
                velocityY = 0;
            }
        } else {
            // 垂直方向
            if (dy > 0 && velocityY !== -1) { // 下滑
                velocityX = 0;
                velocityY = 1;
            } else if (dy < 0 && velocityY !== 1) { // 上滑
                velocityX = 0;
                velocityY = -1;
            }
        }
        
        // 更新起始点，使滑动更流畅
        touchStartX = touchEndX;
        touchStartY = touchEndY;
    }, false);
    
    // 辅助函数：绘制圆角矩形
    function roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
    }
    
    // 添加动画效果
function addRippleEffect(x, y) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    
    let radius = 0;
    const maxRadius = gridSize * 2;
    const rippleSpeed = 2;
    
    function drawRipple() {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.stroke();
        
        radius += rippleSpeed;
        
        if (radius < maxRadius) {
            requestAnimationFrame(drawRipple);
        }
    }
    
    drawRipple();
}

// 创建礼花效果
function createFireworks() {
    const fireworksCount = 20;
    const particles = [];
    
    // 创建粒子
    for (let i = 0; i < fireworksCount; i++) {
        particles.push({
            x: canvas.width / 2,
            y: canvas.height / 2,
            size: Math.random() * 3 + 1,
            color: getRandomColor(),
            speedX: Math.random() * 10 - 5,
            speedY: Math.random() * 10 - 5,
            life: 100
        });
    }
    
    // 获取随机颜色
    function getRandomColor() {
        const colors = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#5ac8fa', '#007aff', '#af52de'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    // 动画礼花
    function animateFireworks() {
        if (particles.length === 0) return;
        
        // 清除上一帧的礼花（不清除整个画布，保留游戏结束文字）
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 重新绘制游戏结束文字
        ctx.fillStyle = 'white';
        ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 50);
        
        ctx.font = '400 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
        ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2);
        
        ctx.font = '400 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillText('点击下方按钮再来一局', canvas.width / 2, canvas.height / 2 + 30);
        
        // 绘制并更新每个粒子
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            
            // 更新位置
            p.x += p.speedX;
            p.y += p.speedY;
            
            // 添加重力效果
            p.speedY += 0.1;
            
            // 减少生命值
            p.life--;
            
            // 如果粒子生命结束，从数组中移除
            if (p.life <= 0) {
                particles.splice(i, 1);
                i--;
            }
        }
        
        // 继续动画
        if (particles.length > 0) {
            requestAnimationFrame(animateFireworks);
        }
    }
    
    // 开始礼花动画
    animateFireworks();
}

// 初始化游戏
clearCanvas();
drawFood();
drawSnake();
});