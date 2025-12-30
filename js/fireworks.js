// 烟花系统
const fireworksCanvas = document.getElementById('fireworksCanvas');
const fireworksCtx = fireworksCanvas.getContext('2d');

class Particle {
    constructor(x, y, radius, color, velocity, decay = 0.015, gravity = 0.05) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.velocity = velocity;
        this.decay = decay;
        this.alpha = 1;
        this.gravity = gravity;
    }

    draw() {
        fireworksCtx.save();
        fireworksCtx.globalAlpha = this.alpha;
        fireworksCtx.beginPath();
        fireworksCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        fireworksCtx.fillStyle = this.color;
        fireworksCtx.fill();
        fireworksCtx.restore();
    }

    update() {
        this.velocity.y += this.gravity;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= this.decay;
        if (this.alpha < 0) this.alpha = 0;
        this.draw();
    }

    isAlive() {
        return this.alpha > 0;
    }
}

class Firework {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.riseSpeed = -Math.random() * 5 - 10;
        this.particleSize = Math.random() * 3 + 2;
        this.particles = [];
        this.exploded = false;
        this.velocity = { x: Math.random() * 2 - 1, y: this.riseSpeed };
    }

    explode() {
        const pattern = Math.floor(Math.random() * 5);
        const particleCount = 60 + Math.random() * 40;

        for (let i = 0; i < particleCount; i++) {
            let speed, angle;

            switch(pattern) {
                case 0: // 圆形
                    speed = Math.random() * 4 + 2;
                    angle = (Math.PI * 2 * i) / particleCount;
                    break;
                case 1: // 星星
                    speed = Math.random() * 4 + 2;
                    angle = (Math.PI * 2 * i) / particleCount + Math.PI / 5;
                    break;
                case 2: // 心形
                    const t = (Math.PI * 2 * i) / particleCount;
                    speed = Math.random() * 3 + 1;
                    angle = t;
                    break;
                case 3: // 散射
                    speed = Math.random() * 4 + 2;
                    angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5 - 0.25;
                    break;
                case 4: // 螺旋
                    speed = Math.random() * 4 + 2;
                    angle = (Math.PI * 2 * i) / particleCount + Math.PI * 1.25 * Math.sin(Math.PI * 2 * i / particleCount);
                    break;
            }

            const decay = Math.random() * 0.03 + 0.01;
            const gravity = Math.random() * 0.05 + 0.02;
            const hue = Math.random() * 360;

            this.particles.push(new Particle(
                this.x, this.y,
                this.particleSize,
                `hsl(${hue}, 100%, 50%)`,
                { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
                decay,
                gravity
            ));
        }
    }

    draw() {
        fireworksCtx.save();
        fireworksCtx.beginPath();
        fireworksCtx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        fireworksCtx.fillStyle = this.color;
        fireworksCtx.fill();
        fireworksCtx.restore();
    }

    update() {
        if (!this.exploded) {
            this.y += this.velocity.y;
            this.x += this.velocity.x;
            this.draw();

            if (this.y < fireworksCanvas.height * 0.3 || this.velocity.y >= 0) {
                this.exploded = true;
                this.explode();
            }
        } else {
            this.particles = this.particles.filter(p => p.isAlive());
            this.particles.forEach(p => p.update());
        }
    }

    isDead() {
        return this.exploded && this.particles.length === 0;
    }
}

class FireworksSystem {
    constructor() {
        this.fireworks = [];
        this.animationId = null;
        this.firingId = null; // 新增定时器ID
        this.setupCanvas();
    }

    setupCanvas() {
        fireworksCanvas.width = window.innerWidth;
        fireworksCanvas.height = window.innerHeight;
        window.addEventListener('resize', () => {
            fireworksCanvas.width = window.innerWidth;
            fireworksCanvas.height = window.innerHeight;
        });
    }

    createFirework() {
        const x = Math.random() * fireworksCanvas.width;
        const y = fireworksCanvas.height;
        const color = `hsl(${Math.random() * 360}, 100%, 50%)`;
        this.fireworks.push(new Firework(x, y, color));
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        fireworksCtx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        fireworksCtx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
        this.fireworks = this.fireworks.filter(fw => {
            fw.update();
            return !fw.isDead();
        });
    }

    start() {
        this.animate();
    }

    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    startFiring() {
        this.firingId = setInterval(() => this.createFirework(), 1000); // 每秒生成一个烟花
    }

    stopFiring() {
        if (this.firingId) {
            clearInterval(this.firingId);
        }
    }

    // 庆祝方法：快速生成一组烟花（供倒计时结束或游戏胜利时调用）
    celebrate() {
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                // 生成多发以形成庆祝效果
                for (let j = 0; j < 3; j++) {
                    this.createFirework();
                }
            }, i * 150);
        }
    }
}

// 全局烟花系统实例
const fireworksSystem = new FireworksSystem();
