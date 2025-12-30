// 五子棋
class GobangGame {
    constructor() {
        this.canvas = document.getElementById('gobangCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.statusEl = document.getElementById('gobangStatus');
        this.resetBtn = document.getElementById('gobangReset');
        this.modeSelect = document.getElementById('gobangMode');
        
        this.BOARD_SIZE = 15;
        this.CELL_SIZE = this.canvas.width / (this.BOARD_SIZE + 1);
        this.board = Array(this.BOARD_SIZE).fill(null).map(() => Array(this.BOARD_SIZE).fill(null));
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.mode = 'human'; // human, ai
        
        this.init();
    }
    
    init() {
        this.resetBtn.addEventListener('click', () => this.reset());
        this.modeSelect.addEventListener('change', (e) => {
            this.mode = e.target.value;
            this.reset();
        });
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.drawBoard();
    }
    
    drawBoard() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i < this.BOARD_SIZE; i++) {
            const pos = (i + 1) * this.CELL_SIZE;
            // 横线
            this.ctx.beginPath();
            this.ctx.moveTo(this.CELL_SIZE, pos);
            this.ctx.lineTo(this.BOARD_SIZE * this.CELL_SIZE, pos);
            this.ctx.stroke();
            // 竖线
            this.ctx.beginPath();
            this.ctx.moveTo(pos, this.CELL_SIZE);
            this.ctx.lineTo(pos, this.BOARD_SIZE * this.CELL_SIZE);
            this.ctx.stroke();
        }
        
        // 绘制星位
        const starPoints = [
            [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
        ];
        this.ctx.fillStyle = '#333';
        starPoints.forEach(([x, y]) => {
            const posX = (x + 1) * this.CELL_SIZE;
            const posY = (y + 1) * this.CELL_SIZE;
            this.ctx.beginPath();
            this.ctx.arc(posX, posY, 4, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        // 绘制棋子
        this.board.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell) {
                    const posX = (x + 1) * this.CELL_SIZE;
                    const posY = (y + 1) * this.CELL_SIZE;
                    this.ctx.beginPath();
                    this.ctx.arc(posX, posY, this.CELL_SIZE * 0.4, 0, Math.PI * 2);
                    this.ctx.fillStyle = cell === 'black' ? '#000' : '#fff';
                    this.ctx.fill();
                    if (cell === 'white') {
                        this.ctx.strokeStyle = '#333';
                        this.ctx.lineWidth = 1;
                        this.ctx.stroke();
                    }
                }
            });
        });
    }
    
    handleClick(e) {
        if (this.gameOver) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.round((e.clientX - rect.left) / this.CELL_SIZE - 1);
        const y = Math.round((e.clientY - rect.top) / this.CELL_SIZE - 1);
        
        if (x < 0 || x >= this.BOARD_SIZE || y < 0 || y >= this.BOARD_SIZE) return;
        if (this.board[y][x]) return;
        
        this.makeMove(x, y);
    }
    
    makeMove(x, y) {
        this.board[y][x] = this.currentPlayer;
        
        if (this.checkWin(x, y, this.currentPlayer)) {
            const winner = this.currentPlayer === 'black' ? '黑棋' : '白棋';
            this.statusEl.textContent = `${winner}获胜！`;
            this.gameOver = true;
            fireworksSystem.celebrate();
        } else {
            this.currentPlayer = this.currentPlayer === 'black' ? 'white' : 'black';
            const player = this.currentPlayer === 'black' ? '黑棋' : '白棋';
            this.statusEl.textContent = `${player}回合`;
            
            // AI回合
            if (this.mode === 'ai' && this.currentPlayer === 'white') {
                setTimeout(() => this.aiMove(), 500);
            }
        }
        
        this.drawBoard();
    }
    
    aiMove() {
        if (this.gameOver) return;
        
        // 简单AI策略：随机下子
        const emptyPositions = [];
        this.board.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (!cell) emptyPositions.push({x, y});
            });
        });
        
        if (emptyPositions.length > 0) {
            const pos = emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
            this.makeMove(pos.x, pos.y);
        }
    }
    
    checkWin(x, y, player) {
        const directions = [
            [[0, 1], [0, -1]],   // 竖
            [[1, 0], [-1, 0]],   // 横
            [[1, 1], [-1, -1]],  // 斜
            [[1, -1], [-1, 1]]   // 斜
        ];
        
        for (const dir of directions) {
            let count = 1;
            for (const [dx, dy] of dir) {
                let nx = x + dx, ny = y + dy;
                while (nx >= 0 && nx < this.BOARD_SIZE && ny >= 0 && ny < this.BOARD_SIZE && 
                       this.board[ny][nx] === player) {
                    count++;
                    nx += dx;
                    ny += dy;
                }
            }
            if (count >= 5) return true;
        }
        return false;
    }
    
    reset() {
        this.board = Array(this.BOARD_SIZE).fill(null).map(() => Array(this.BOARD_SIZE).fill(null));
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.statusEl.textContent = '黑棋先行';
        this.drawBoard();
    }
}

// 全局五子棋实例
// 实例由 main.js 延迟创建并管理（避免重复声明）
