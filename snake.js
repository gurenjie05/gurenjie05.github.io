// 贪吃蛇游戏逻辑
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.levelElement = document.getElementById('level');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        // 游戏设置
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // 游戏状态
        this.gameRunning = false;
        this.gamePaused = false;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.level = 1;
        this.speed = 150; // 初始速度（毫秒）
        
        // 蛇的属性
        this.snake = [];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        
        // 食物属性
        this.food = { x: 0, y: 0 };
        
        // 初始化游戏
        this.init();
    }
    
    init() {
        // 设置事件监听器
        this.setupEventListeners();
        
        // 初始化蛇
        this.resetSnake();
        
        // 生成食物
        this.spawnFood();
        
        // 更新显示
        this.updateDisplay();
        
        // 绘制游戏
        this.draw();
    }
    
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // 按钮控制
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resetBtn.addEventListener('click', () => this.resetGame());
    }
    
    handleKeyPress(e) {
        // 防止默认行为
        e.preventDefault();
        
        // 根据按键设置方向
        switch(e.key) {
            case 'ArrowUp':
                if (this.direction.y !== 1) {
                    this.nextDirection = { x: 0, y: -1 };
                }
                break;
            case 'ArrowDown':
                if (this.direction.y !== -1) {
                    this.nextDirection = { x: 0, y: 1 };
                }
                break;
            case 'ArrowLeft':
                if (this.direction.x !== 1) {
                    this.nextDirection = { x: -1, y: 0 };
                }
                break;
            case 'ArrowRight':
                if (this.direction.x !== -1) {
                    this.nextDirection = { x: 1, y: 0 };
                }
                break;
            case ' ':
                e.preventDefault();
                if (this.gameRunning) {
                    this.togglePause();
                } else {
                    this.startGame();
                }
                break;
        }
    }
    
    resetSnake() {
        // 初始化蛇的位置（在画布中心）
        const centerX = Math.floor(this.tileCount / 2);
        const centerY = Math.floor(this.tileCount / 2);
        
        this.snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
    }
    
    spawnFood() {
        // 生成随机位置的食物，确保不在蛇身上
        let validPosition = false;
        let x, y;
        
        while (!validPosition) {
            x = Math.floor(Math.random() * this.tileCount);
            y = Math.floor(Math.random() * this.tileCount);
            
            // 检查是否在蛇身上
            validPosition = !this.snake.some(segment => segment.x === x && segment.y === y);
        }
        
        this.food = { x, y };
    }
    
    startGame() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.gamePaused = false;
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.gameLoop();
        }
    }
    
    togglePause() {
        if (this.gameRunning) {
            this.gamePaused = !this.gamePaused;
            this.pauseBtn.textContent = this.gamePaused ? '继续游戏' : '暂停游戏';
            
            if (!this.gamePaused) {
                this.gameLoop();
            }
        }
    }
    
    resetGame() {
        this.gameRunning = false;
        this.gamePaused = false;
        this.score = 0;
        this.level = 1;
        this.speed = 150;
        this.resetSnake();
        this.spawnFood();
        this.updateDisplay();
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = '暂停游戏';
        this.draw();
    }
    
    gameLoop() {
        if (!this.gameRunning || this.gamePaused) return;
        
        setTimeout(() => {
            this.update();
            this.draw();
            this.gameLoop();
        }, this.speed);
    }
    
    update() {
        // 更新方向
        this.direction = this.nextDirection;
        
        // 计算新的头部位置
        const head = { x: this.snake[0].x + this.direction.x, y: this.snake[0].y + this.direction.y };
        
        // 检查碰撞
        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }
        
        // 将新头部添加到蛇的前面
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.updateLevel();
            this.spawnFood();
        } else {
            // 移除尾部
            this.snake.pop();
        }
        
        // 更新显示
        this.updateDisplay();
    }
    
    checkCollision(head) {
        // 检查边界碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            return true;
        }
        
        // 检查自身碰撞
        for (let i = 1; i < this.snake.length; i++) {
            if (this.snake[i].x === head.x && this.snake[i].y === head.y) {
                return true;
            }
        }
        
        return false;
    }
    
    updateLevel() {
        // 每100分升一级
        this.level = Math.floor(this.score / 100) + 1;
        
        // 增加速度（最低速度为50ms）
        this.speed = Math.max(50, 150 - (this.level - 1) * 10);
    }
    
    updateDisplay() {
        // 更新分数
        this.scoreElement.textContent = this.score;
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
        this.highScoreElement.textContent = this.highScore;
        
        // 更新等级
        this.levelElement.textContent = this.level;
    }
    
    draw() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制背景
        this.drawBackground();
        
        // 绘制蛇
        this.drawSnake();
        
        // 绘制食物
        this.drawFood();
        
        // 如果游戏暂停，绘制暂停提示
        if (this.gamePaused) {
            this.drawPauseScreen();
        }
        
        // 如果游戏未开始，绘制开始提示
        if (!this.gameRunning) {
            this.drawStartScreen();
        }
    }
    
    drawBackground() {
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格线
        this.ctx.strokeStyle = '#bdc3c7';
        this.ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= this.tileCount; i++) {
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    drawSnake() {
        // 绘制蛇的身体
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            
            // 设置颜色（头部和身体不同）
            if (i === 0) {
                this.ctx.fillStyle = '#27ae60'; // 头部绿色
            } else {
                this.ctx.fillStyle = '#2ecc71'; // 身体浅绿色
            }
            
            // 绘制蛇段
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
            
            // 绘制边框
            this.ctx.strokeStyle = '#229954';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        }
    }
    
    drawFood() {
        this.ctx.fillStyle = '#e74c3c'; // 红色食物
        
        // 绘制食物（圆形）
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        // 绘制食物边框
        this.ctx.strokeStyle = '#c0392b';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
    
    drawStartScreen() {
        // 半透明背景
        this.ctx.fillStyle = 'rgba(44, 62, 80, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 文字
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '36px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('贪吃蛇游戏', this.canvas.width / 2, this.canvas.height / 2 - 50);
        
        this.ctx.font = '20px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.fillText('点击"开始游戏"按钮或按空格键开始', this.canvas.width / 2, this.canvas.height / 2);
        this.ctx.fillText('使用方向键控制蛇的移动', this.canvas.width / 2, this.canvas.height / 2 + 30);
    }
    
    drawPauseScreen() {
        // 半透明背景
        this.ctx.fillStyle = 'rgba(44, 62, 80, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 文字
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '48px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏暂停', this.canvas.width / 2, this.canvas.height / 2);
        
        this.ctx.font = '20px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.fillText('点击"继续游戏"按钮或按空格键继续', this.canvas.width / 2, this.canvas.height / 2 + 40);
    }
    
    gameOver() {
        this.gameRunning = false;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.updateDisplay();
        }
        
        // 显示游戏结束信息
        alert(`游戏结束！\n分数: ${this.score}\n等级: ${this.level}\n\n点击"确定"重新开始游戏`);
        this.resetGame();
    }
}

// 当页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});