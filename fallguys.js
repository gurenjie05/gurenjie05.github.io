// 糖豆人游戏逻辑
class FallGuysGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.playersElement = document.getElementById('players');
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.statusElement = document.getElementById('status');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        // 游戏设置
        this.scale = 2;
        this.tileSize = 16;
        this.gravity = 0.5;
        this.friction = 0.8;
        
        // 游戏状态
        this.gameRunning = false;
        this.gamePaused = false;
        this.score = 0;
        this.level = 1;
        this.gameSpeed = 1;
        
        // 玩家属性
        this.player = {
            x: 50,
            y: 400,
            width: 20,
            height: 30,
            velX: 0,
            velY: 0,
            speed: 5,
            jumpPower: -15,
            onGround: false,
            color: '#e74c3c',
            direction: 1 // 1: 右, -1: 左
        };
        
        // 键盘状态
        this.keys = {
            left: false,
            right: false,
            jump: false
        };
        
        // 游戏对象
        this.platforms = [];
        this.coins = [];
        this.obstacles = [];
        this.particles = [];
        
        // 初始化游戏
        this.init();
    }
    
    init() {
        // 设置事件监听器
        this.setupEventListeners();
        
        // 生成初始关卡
        this.generateLevel();
        
        // 更新显示
        this.updateDisplay();
        
        // 绘制游戏
        this.draw();
    }
    
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // 按钮控制
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resetBtn.addEventListener('click', () => this.resetGame());
    }
    
    handleKeyDown(e) {
        // 防止默认行为
        e.preventDefault();
        
        switch(e.key) {
            case 'ArrowLeft':
                this.keys.left = true;
                this.player.direction = -1;
                break;
            case 'ArrowRight':
                this.keys.right = true;
                this.player.direction = 1;
                break;
            case 'ArrowUp':
            case ' ':
                this.keys.jump = true;
                break;
        }
    }
    
    handleKeyUp(e) {
        e.preventDefault();
        
        switch(e.key) {
            case 'ArrowLeft':
                this.keys.left = false;
                break;
            case 'ArrowRight':
                this.keys.right = false;
                break;
            case 'ArrowUp':
            case ' ':
                this.keys.jump = false;
                break;
        }
    }
    
    generateLevel() {
        // 清空游戏对象
        this.platforms = [];
        this.coins = [];
        this.obstacles = [];
        this.particles = [];
        
        // 基础平台
        this.platforms.push({
            x: 0,
            y: this.canvas.height - 30,
            width: this.canvas.width,
            height: 30,
            color: '#27ae60'
        });
        
        // 根据关卡生成不同的平台布局
        switch(this.level) {
            case 1:
                this.generateLevel1();
                break;
            case 2:
                this.generateLevel2();
                break;
            case 3:
                this.generateLevel3();
                break;
            default:
                this.generateRandomLevel();
        }
    }
    
    generateLevel1() {
        // 简单的平台布局
        this.platforms.push(
            { x: 100, y: 500, width: 100, height: 20, color: '#3498db' },
            { x: 250, y: 450, width: 100, height: 20, color: '#3498db' },
            { x: 400, y: 400, width: 100, height: 20, color: '#3498db' },
            { x: 550, y: 350, width: 100, height: 20, color: '#3498db' },
            { x: 700, y: 300, width: 100, height: 20, color: '#f39c12' } // 终点平台
        );
        
        // 添加金币
        for (let i = 0; i < 10; i++) {
            this.coins.push({
                x: Math.random() * (this.canvas.width - 20) + 10,
                y: Math.random() * (this.canvas.height - 100) + 50,
                width: 15,
                height: 15,
                collected: false,
                value: 10
            });
        }
    }
    
    generateLevel2() {
        // 更复杂的平台布局
        this.platforms.push(
            { x: 50, y: 500, width: 80, height: 20, color: '#3498db' },
            { x: 180, y: 470, width: 80, height: 20, color: '#3498db' },
            { x: 310, y: 440, width: 80, height: 20, color: '#3498db' },
            { x: 440, y: 410, width: 80, height: 20, color: '#3498db' },
            { x: 570, y: 380, width: 80, height: 20, color: '#3498db' },
            { x: 300, y: 300, width: 150, height: 20, color: '#3498db' },
            { x: 500, y: 250, width: 80, height: 20, color: '#3498db' },
            { x: 650, y: 200, width: 100, height: 20, color: '#f39c12' } // 终点平台
        );
        
        // 添加金币
        for (let i = 0; i < 15; i++) {
            this.coins.push({
                x: Math.random() * (this.canvas.width - 20) + 10,
                y: Math.random() * (this.canvas.height - 100) + 50,
                width: 15,
                height: 15,
                collected: false,
                value: 10
            });
        }
        
        // 添加简单障碍物
        this.obstacles.push(
            { x: 200, y: 450, width: 20, height: 40, color: '#7f8c8d', moving: true, dirX: 1, speed: 2 },
            { x: 500, y: 390, width: 20, height: 40, color: '#7f8c8d', moving: true, dirX: -1, speed: 1.5 }
        );
    }
    
    generateLevel3() {
        // 高级关卡
        this.platforms.push(
            { x: 0, y: 500, width: 120, height: 20, color: '#3498db' },
            { x: 150, y: 450, width: 100, height: 20, color: '#3498db' },
            { x: 300, y: 400, width: 100, height: 20, color: '#3498db' },
            { x: 450, y: 350, width: 100, height: 20, color: '#3498db' },
            { x: 200, y: 280, width: 150, height: 20, color: '#3498db' },
            { x: 450, y: 230, width: 100, height: 20, color: '#3498db' },
            { x: 600, y: 180, width: 150, height: 20, color: '#3498db' },
            { x: 700, y: 130, width: 80, height: 20, color: '#f39c12' } // 终点平台
        );
        
        // 添加金币
        for (let i = 0; i < 20; i++) {
            this.coins.push({
                x: Math.random() * (this.canvas.width - 20) + 10,
                y: Math.random() * (this.canvas.height - 100) + 50,
                width: 15,
                height: 15,
                collected: false,
                value: 10
            });
        }
        
        // 添加更多障碍物
        for (let i = 0; i < 5; i++) {
            this.obstacles.push({
                x: Math.random() * (this.canvas.width - 100) + 50,
                y: Math.random() * (this.canvas.height - 200) + 100,
                width: 25,
                height: 25,
                color: '#7f8c8d',
                moving: true,
                dirX: Math.random() > 0.5 ? 1 : -1,
                speed: Math.random() * 2 + 1
            });
        }
    }
    
    generateRandomLevel() {
        // 随机生成关卡
        const platformCount = 5 + Math.floor(this.level / 2);
        
        // 添加基础平台
        this.platforms.push({
            x: 0,
            y: this.canvas.height - 30,
            width: this.canvas.width,
            height: 30,
            color: '#27ae60'
        });
        
        // 生成随机平台
        for (let i = 0; i < platformCount; i++) {
            this.platforms.push({
                x: Math.random() * (this.canvas.width - 100),
                y: this.canvas.height - 100 - (i * 60),
                width: Math.random() * 100 + 80,
                height: 20,
                color: i === platformCount - 1 ? '#f39c12' : '#3498db'
            });
        }
        
        // 添加金币
        const coinCount = 10 + this.level * 2;
        for (let i = 0; i < coinCount; i++) {
            this.coins.push({
                x: Math.random() * (this.canvas.width - 20) + 10,
                y: Math.random() * (this.canvas.height - 100) + 50,
                width: 15,
                height: 15,
                collected: false,
                value: 10
            });
        }
        
        // 添加障碍物
        const obstacleCount = Math.floor(this.level / 2) + 2;
        for (let i = 0; i < obstacleCount; i++) {
            this.obstacles.push({
                x: Math.random() * (this.canvas.width - 100) + 50,
                y: Math.random() * (this.canvas.height - 200) + 100,
                width: 25,
                height: 25,
                color: '#7f8c8d',
                moving: true,
                dirX: Math.random() > 0.5 ? 1 : -1,
                speed: Math.random() * 2 + 1
            });
        }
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
        this.gameSpeed = 1;
        
        // 重置玩家位置
        this.player.x = 50;
        this.player.y = 400;
        this.player.velX = 0;
        this.player.velY = 0;
        this.player.onGround = false;
        
        // 清空游戏对象
        this.platforms = [];
        this.coins = [];
        this.obstacles = [];
        this.particles = [];
        
        // 生成新关卡
        this.generateLevel();
        
        // 更新显示
        this.updateDisplay();
        
        // 重置按钮状态
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = '暂停游戏';
        
        // 绘制游戏
        this.draw();
    }
    
    gameLoop() {
        if (!this.gameRunning || this.gamePaused) return;
        
        requestAnimationFrame(() => {
            this.update();
            this.draw();
            this.gameLoop();
        });
    }
    
    update() {
        // 更新玩家输入
        this.updatePlayerInput();
        
        // 应用物理
        this.applyPhysics();
        
        // 检测碰撞
        this.checkCollisions();
        
        // 更新障碍物
        this.updateObstacles();
        
        // 更新粒子
        this.updateParticles();
        
        // 检查游戏状态
        this.checkGameState();
    }
    
    updatePlayerInput() {
        // 水平移动
        if (this.keys.left) {
            this.player.velX = -this.player.speed;
        } else if (this.keys.right) {
            this.player.velX = this.player.speed;
        } else {
            this.player.velX *= this.friction;
        }
        
        // 跳跃
        if (this.keys.jump && this.player.onGround) {
            this.player.velY = this.player.jumpPower;
            this.player.onGround = false;
            this.createJumpParticles();
        }
    }
    
    applyPhysics() {
        // 应用重力
        this.player.velY += this.gravity;
        
        // 更新位置
        this.player.x += this.player.velX * this.gameSpeed;
        this.player.y += this.player.velY * this.gameSpeed;
        
        // 边界检查
        if (this.player.x < 0) {
            this.player.x = 0;
            this.player.velX = 0;
        } else if (this.player.x + this.player.width > this.canvas.width) {
            this.player.x = this.canvas.width - this.player.width;
            this.player.velX = 0;
        }
        
        // 防止掉出屏幕底部
        if (this.player.y + this.player.height > this.canvas.height) {
            this.player.y = this.canvas.height - this.player.height;
            this.player.velY = 0;
            this.player.onGround = true;
        }
    }
    
    checkCollisions() {
        this.player.onGround = false;
        
        // 平台碰撞
        for (const platform of this.platforms) {
            if (this.checkCollision(this.player, platform)) {
                // 从上方碰撞
                if (this.player.velY > 0 && this.player.y + this.player.height <= platform.y + 10) {
                    this.player.y = platform.y - this.player.height;
                    this.player.velY = 0;
                    this.player.onGround = true;
                }
                // 从下方碰撞
                else if (this.player.velY < 0 && this.player.y >= platform.y + platform.height - 10) {
                    this.player.y = platform.y + platform.height;
                    this.player.velY = 0;
                }
                // 从侧面碰撞
                else if (this.player.velX !== 0) {
                    if (this.player.direction === 1) {
                        this.player.x = platform.x - this.player.width;
                    } else {
                        this.player.x = platform.x + platform.width;
                    }
                    this.player.velX = 0;
                }
            }
        }
        
        // 金币收集
        for (let i = this.coins.length - 1; i >= 0; i--) {
            const coin = this.coins[i];
            if (!coin.collected && this.checkCollision(this.player, coin)) {
                coin.collected = true;
                this.score += coin.value;
                this.createCoinParticles(coin);
                this.updateDisplay();
            }
        }
        
        // 障碍物碰撞
        for (const obstacle of this.obstacles) {
            if (this.checkCollision(this.player, obstacle)) {
                // 碰撞效果
                this.player.velY = -10;
                this.player.x += this.player.direction * -20;
                this.createImpactParticles();
                this.score -= 5;
                this.updateDisplay();
            }
        }
    }
    
    checkCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }
    
    updateObstacles() {
        for (const obstacle of this.obstacles) {
            if (obstacle.moving) {
                obstacle.x += obstacle.dirX * obstacle.speed * this.gameSpeed;
                
                // 边界反弹
                if (obstacle.x < 0 || obstacle.x + obstacle.width > this.canvas.width) {
                    obstacle.dirX *= -1;
                }
            }
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            particle.x += particle.velX;
            particle.y += particle.velY;
            particle.velY += 0.2;
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    checkGameState() {
        // 检查是否到达终点平台
        const endPlatform = this.platforms[this.platforms.length - 1];
        if (this.checkCollision(this.player, endPlatform)) {
            this.nextLevel();
        }
    }
    
    nextLevel() {
        this.level++;
        this.gameSpeed = 1 + (this.level - 1) * 0.1;
        
        // 重置玩家位置
        this.player.x = 50;
        this.player.y = 400;
        this.player.velX = 0;
        this.player.velY = 0;
        
        // 清空游戏对象
        this.platforms = [];
        this.coins = [];
        this.obstacles = [];
        this.particles = [];
        
        // 生成新关卡
        this.generateLevel();
        
        // 更新显示
        this.updateDisplay();
    }
    
    createJumpParticles() {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: this.player.x + this.player.width / 2,
                y: this.player.y + this.player.height,
                velX: (Math.random() - 0.5) * 5,
                velY: Math.random() * -3,
                size: Math.random() * 3 + 2,
                color: '#f39c12',
                life: 30
            });
        }
    }
    
    createCoinParticles(coin) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: coin.x + coin.width / 2,
                y: coin.y + coin.height / 2,
                velX: (Math.random() - 0.5) * 8,
                velY: (Math.random() - 0.5) * 8,
                size: Math.random() * 4 + 2,
                color: '#f1c40f',
                life: 40
            });
        }
    }
    
    createImpactParticles() {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: this.player.x + this.player.width / 2,
                y: this.player.y + this.player.height / 2,
                velX: (Math.random() - 0.5) * 10,
                velY: (Math.random() - 0.5) * 10,
                size: Math.random() * 5 + 3,
                color: '#e74c3c',
                life: 50
            });
        }
    }
    
    updateDisplay() {
        this.playersElement.textContent = '1/10';
        this.scoreElement.textContent = this.score;
        this.levelElement.textContent = this.level;
        this.statusElement.textContent = this.gameRunning ? (this.gamePaused ? '游戏暂停' : '游戏中') : '准备开始';
    }
    
    draw() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制背景
        this.drawBackground();
        
        // 绘制平台
        this.drawPlatforms();
        
        // 绘制金币
        this.drawCoins();
        
        // 绘制障碍物
        this.drawObstacles();
        
        // 绘制玩家
        this.drawPlayer();
        
        // 绘制粒子
        this.drawParticles();
        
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
        // 渐变背景
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87ceeb');
        gradient.addColorStop(1, '#e0f7fa');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 简单的云朵
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 5; i++) {
            const x = i * 180 + Math.sin(Date.now() * 0.001 + i) * 50;
            const y = 50 + i * 30;
            this.drawCloud(x, y);
        }
    }
    
    drawCloud(x, y) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, 20, 0, Math.PI * 2);
        this.ctx.arc(x + 20, y, 25, 0, Math.PI * 2);
        this.ctx.arc(x + 40, y, 20, 0, Math.PI * 2);
        this.ctx.arc(x + 25, y - 15, 20, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawPlatforms() {
        for (const platform of this.platforms) {
            this.ctx.fillStyle = platform.color;
            this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // 添加阴影
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            this.ctx.fillRect(platform.x + 2, platform.y + 2, platform.width, platform.height);
        }
    }
    
    drawCoins() {
        for (const coin of this.coins) {
            if (!coin.collected) {
                const time = Date.now() * 0.005;
                const bounce = Math.sin(time) * 3;
                
                this.ctx.fillStyle = '#f1c40f';
                this.ctx.beginPath();
                this.ctx.arc(coin.x + coin.width / 2, coin.y + coin.height / 2 + bounce, coin.width / 2, 0, Math.PI * 2);
                this.ctx.fill();
                
                // 金币细节
                this.ctx.fillStyle = '#f39c12';
                this.ctx.beginPath();
                this.ctx.arc(coin.x + coin.width / 2, coin.y + coin.height / 2 + bounce, coin.width / 4, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }
    
    drawObstacles() {
        for (const obstacle of this.obstacles) {
            this.ctx.fillStyle = obstacle.color;
            this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            // 障碍物细节
            this.ctx.fillStyle = '#95a5a6';
            this.ctx.fillRect(obstacle.x + 5, obstacle.y + 5, obstacle.width - 10, obstacle.height - 10);
        }
    }
    
    drawPlayer() {
        // 绘制玩家身体
        this.ctx.fillStyle = this.player.color;
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // 绘制玩家头部
        this.ctx.beginPath();
        this.ctx.arc(
            this.player.x + this.player.width / 2,
            this.player.y + 10,
            10,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        // 绘制眼睛
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(
            this.player.x + this.player.width / 2 + (this.player.direction === 1 ? 3 : -3),
            this.player.y + 8,
            3,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        // 绘制瞳孔
        this.ctx.fillStyle = '#000000';
        this.ctx.beginPath();
        this.ctx.arc(
            this.player.x + this.player.width / 2 + (this.player.direction === 1 ? 4 : -2),
            this.player.y + 8,
            1.5,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        // 绘制腿部
        this.ctx.fillStyle = '#34495e';
        this.ctx.fillRect(this.player.x + 5, this.player.y + this.player.height - 5, 5, 5);
        this.ctx.fillRect(this.player.x + 10, this.player.y + this.player.height - 5, 5, 5);
    }
    
    drawParticles() {
        for (const particle of this.particles) {
            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.life / 50;
            this.ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
        }
        this.ctx.globalAlpha = 1;
    }
    
    drawStartScreen() {
        // 半透明背景
        this.ctx.fillStyle = 'rgba(44, 62, 80, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 文字
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '36px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('糖豆人游戏', this.canvas.width / 2, this.canvas.height / 2 - 50);
        
        this.ctx.font = '20px "Segoe UI", Tahoma, Geneva, Verdana, sans-serif';
        this.ctx.fillText('点击"开始游戏"按钮或按空格键开始', this.canvas.width / 2, this.canvas.height / 2);
        this.ctx.fillText('使用方向键控制角色移动和跳跃', this.canvas.width / 2, this.canvas.height / 2 + 30);
        this.ctx.fillText('收集金币，避开障碍物，到达终点', this.canvas.width / 2, this.canvas.height / 2 + 60);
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
}

// 当页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new FallGuysGame();
});