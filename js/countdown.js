// 倒计时系统
class CountdownSystem {
    constructor() {
        this.targetDate = new Date('2026-01-01 00:00:00').getTime(); // 2026年元旦
        this.timeLeftEl = document.getElementById('timeLeft');
        this.countdownDisplay = document.querySelector('.countdown-display');
        this.newYearGreeting = document.getElementById('newYearGreeting');
        this.intervalId = null;
        this.celebrated = false; // 添加 celebrated 属性
    }

    formatCountdown(distance) {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        return `${days}天 ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    update() {
        const now = Date.now();
        const distance = this.targetDate - now;
        if (distance <= 0) {
            this.timeLeftEl.textContent = '元旦到了！';
            this.countdownDisplay.style.display = 'none';
            this.newYearGreeting.style.display = 'block';
            // 元旦庆祝
            if (!this.celebrated) {
                fireworksSystem.celebrate();
                this.celebrated = true;
            }
            return;
        }
        this.timeLeftEl.textContent = this.formatCountdown(distance);
    }

    start() {
        this.update();
        this.intervalId = setInterval(() => this.update(), 1000);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }
}

// 全局倒计时实例
const countdownSystem = new CountdownSystem();
