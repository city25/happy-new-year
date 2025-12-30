document.addEventListener('DOMContentLoaded', () => {
    // 启动烟花
    fireworksSystem.start();
    fireworksSystem.startFiring(); // 启动烟花生成定时器

    // 启动倒计时
    countdownSystem.start();

    // 确保所有 tab 容器存在（有些页面只包含倒计时，需要动态创建其余容器）
    ensureTabContainers();

    // 默认显示倒计时页面
    // console.log('元旦快乐 - 游戏合集已加载完成！');
});

// 页面可见性变化时控制烟花
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        fireworksSystem.stop();
        countdownSystem.stop();
        fireworksSystem.stopFiring(); // 停止烟花生成定时器
    } else {
        fireworksSystem.start();
        countdownSystem.start();
        fireworksSystem.startFiring(); // 启动烟花生成定时器
    }
});

// Tab切换系统
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        switchTab(tabName);
    });
});

function switchTab(tabName) {
    // 更新按钮状态
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // 更新内容显示
    Object.values(TABS).forEach(content => content.classList.remove('active'));
    TABS[tabName].classList.add('active');

    // 更新当前标签
    currentTab = tabName;

    // 当切换到倒计时时，确保烟花/倒计时运行
    if (tabName === 'countdown') {
        fireworksSystem.start();
        fireworksSystem.startFiring();
        countdownSystem.start();
    } else {
        // 非倒计时时降低烟花密度（可选）
        fireworksSystem.start();
        fireworksSystem.stopFiring();
    }

    // 延迟初始化游戏模块（仅初始化一次）
    if (tabName === 'zodiac' && !window.zodiacGame) {
        createZodiacDOM();
        window.zodiacGame = new ZodiacGame();
    }
    if (tabName === 'gobang' && !window.gobangGame) {
        createGobangDOM();
        window.gobangGame = new GobangGame();
    }
    if (tabName === 'chess' && !window.chessUI) {
        createChessDOM();
        window.chessUI = new ChessUI();
    }
    if (tabName === 'draw' && !window.drawState) {
        createDrawDOM();
    }
}

// 全局变量
const TABS = {
    countdown: document.getElementById('countdown'),
    zodiac: document.getElementById('zodiac'),
    gobang: document.getElementById('gobang'),
    chess: document.getElementById('chess')
};

let currentTab = 'countdown';
// 全局游戏实例（在切换时延迟创建）
let gobangGame, zodiacGame, chessUI;

function ensureTabContainers() {
    const names = ['countdown', 'zodiac', 'gobang', 'chess', 'draw'];
    const mainContainer = document.getElementById('mainContainer');
    names.forEach(name => {
        let el = document.getElementById(name);
        if (!el) {
            el = document.createElement('div');
            el.id = name;
            el.className = 'tab-content';
            mainContainer.appendChild(el);
        }
        TABS[name] = document.getElementById(name);
    });
}

function createZodiacDOM() {
    const container = document.getElementById('zodiac');
    if (!container) return;
    container.innerHTML = `
        <div class="zodiac-header">
            <button id="zodiacReset">重置</button>
            <div>得分: <span id="zodiacScore">0</span></div>
        </div>
        <div id="zodiacBoard" class="zodiac-board"></div>
    `;
}

function createGobangDOM() {
    const container = document.getElementById('gobang');
    if (!container) return;
    container.innerHTML = `
        <div class="gobang-header">
            <button id="gobangReset">重置</button>
            <select id="gobangMode"><option value="human">人 vs 人</option><option value="ai">人 vs AI</option></select>
            <div id="gobangStatus">黑棋先行</div>
        </div>
        <canvas id="gobangCanvas" width="600" height="600"></canvas>
    `;
}

function createChessDOM() {
    const container = document.getElementById('chess');
    if (!container) return;
    container.innerHTML = `
        <div class="chess-header">
            <button id="chessReset">重置</button>
            <select id="chessMode"><option value="human">人 vs 人</option><option value="ai">人 vs AI</option></select>
            AI深度: <select id="chessAIDepth"><option>2</option><option>3</option><option selected>4</option></select>
            <div id="chessStatus">红方先行</div>
        </div>
        <canvas id="chessCanvas" width="600" height="660"></canvas>
    `;
}

function createDrawDOM() {
    const container = document.getElementById('draw');
    if (!container) return;
    container.innerHTML = `
        <div class="draw-header">
            最小学号: <input id="drawMin" type="number" value="1" style="width:80px"> 
            最大学号: <input id="drawMax" type="number" value="52" style="width:100px"> 
            <button id="drawDefault">抽取</button>
            <button id="drawFlickerBtn">▶️ 开始闪烁</button>
            抽速(ms): <input id="drawFast" type="number" value="80" style="width:80px">
            <div id="drawResult" style="margin-top:12px;font-size:1.2em;color:#ff6b6b"></div>
        </div>
    `;

    // 初始化状态
    window.drawState = {
        min: 1,
        max: 52,
        fast: 80,
        isFlickering: false,
        intervalId: null
    };

    const minEl = document.getElementById('drawMin');
    const maxEl = document.getElementById('drawMax');
    const fastEl = document.getElementById('drawFast');
    const resultEl = document.getElementById('drawResult');
    const flickerBtn = document.getElementById('drawFlickerBtn');
    const defaultBtn = document.getElementById('drawDefault');

    function updateStateFromInputs() {
        const min = parseInt(minEl.value) || 1;
        const max = parseInt(maxEl.value) || 1;
        const fast = parseInt(fastEl.value) || 80;
        window.drawState.min = min;
        window.drawState.max = max;
        window.drawState.fast = fast;
    }

    defaultBtn.addEventListener('click', () => {
        updateStateFromInputs();
        const range = window.drawState.max - window.drawState.min + 1;
        if (range <= 0) {
            resultEl.textContent = '学号范围无效';
            return;
        }
        const r = Math.floor(Math.random() * range) + window.drawState.min;
        resultEl.textContent = `🎉 抽中学号： ${r}`;
    });

    flickerBtn.addEventListener('click', () => {
        updateStateFromInputs();
        if (!window.drawState.isFlickering) {
            window.drawState.isFlickering = true;
            flickerBtn.textContent = '⏸️ 暂停闪烁';
            window.drawState.intervalId = setInterval(() => {
                const range = window.drawState.max - window.drawState.min + 1;
                const temp = Math.floor(Math.random() * range) + window.drawState.min;
                resultEl.textContent = `✨ 闪烁中： ${temp}`;
            }, window.drawState.fast);
        } else {
            window.drawState.isFlickering = false;
            flickerBtn.textContent = '▶️ 开始闪烁';
            clearInterval(window.drawState.intervalId);
            window.drawState.intervalId = null;
        }
    });
}

// 启动系统
console.log('元旦快乐 - 游戏合集已加载完成！');
