// 中国象棋UI
class ChessUI {
    constructor() {
        this.canvas = document.getElementById('chessCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.statusEl = document.getElementById('chessStatus');
        this.resetBtn = document.getElementById('chessReset');
        this.modeSelect = document.getElementById('chessMode');
        this.depthSelect = document.getElementById('chessAIDepth');
        
        // 棋盘设置
        this.BOARD_ROWS = 10;
        this.BOARD_COLS = 9;
        this.CELL_SIZE = 60;
        this.BOARD_OFFSET_X = 30;
        this.BOARD_OFFSET_Y = 30;
        
        // 游戏状态
        this.game = new ChineseChessEngine();
        this.ai = null;
        this.mode = 'human'; // human, ai
        this.selectedPiece = null;
        this.validMoves = [];
        
        this.init();
    }
    
    init() {
        this.resetBtn.addEventListener('click', () => this.reset());
        this.modeSelect.addEventListener('change', (e) => {
            this.mode = e.target.value;
            this.reset();
        });
        this.depthSelect.addEventListener('change', () => {
            if (this.ai) {
                this.ai.searchDepth = parseInt(this.depthSelect.value);
            }
        });
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.drawBoard();
    }
    
    drawBoard() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制背景
        this.ctx.fillStyle = '#f4d03f';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        
        // 绘制网格
        for (let row = 0; row < this.BOARD_ROWS; row++) {
            for (let col = 0; col < this.BOARD_COLS; col++) {
                const x = this.BOARD_OFFSET_X + col * this.CELL_SIZE;
                const y = this.BOARD_OFFSET_Y + row * this.CELL_SIZE;
                
                // 绘制横线
                if (col === 0) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x, y);
                    this.ctx.lineTo(x + (this.BOARD_COLS - 1) * this.CELL_SIZE, y);
                    this.ctx.stroke();
                }
                
                // 绘制竖线
                if (row === 0 || row === this.BOARD_ROWS - 1 || (row >= 4 && row <= 5)) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x, y);
                    this.ctx.lineTo(x, y + (this.BOARD_COLS - 1) * this.CELL_SIZE);
                    this.ctx.stroke();
                }
            }
        }
        
        // 绘制楚河汉界
        this.ctx.font = '24px serif';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('楚河', this.BOARD_OFFSET_X + this.CELL_SIZE * 2, 
                         this.BOARD_OFFSET_Y + this.CELL_SIZE * 4.5);
        this.ctx.fillText('汉界', this.BOARD_OFFSET_X + this.CELL_SIZE * 5, 
                         this.BOARD_OFFSET_Y + this.CELL_SIZE * 4.5);
        
        // 绘制九宫斜线
        // 红方九宫
        this.ctx.beginPath();
        this.ctx.moveTo(this.BOARD_OFFSET_X + 3 * this.CELL_SIZE, 
                       this.BOARD_OFFSET_Y + 7 * this.CELL_SIZE);
        this.ctx.lineTo(this.BOARD_OFFSET_X + 5 * this.CELL_SIZE, 
                       this.BOARD_OFFSET_Y + 9 * this.CELL_SIZE);
        this.ctx.moveTo(this.BOARD_OFFSET_X + 5 * this.CELL_SIZE, 
                       this.BOARD_OFFSET_Y + 7 * this.CELL_SIZE);
        this.ctx.lineTo(this.BOARD_OFFSET_X + 3 * this.CELL_SIZE, 
                       this.BOARD_OFFSET_Y + 9 * this.CELL_SIZE);
        this.ctx.stroke();
        
        // 黑方九宫
        this.ctx.beginPath();
        this.ctx.moveTo(this.BOARD_OFFSET_X + 3 * this.CELL_SIZE, this.BOARD_OFFSET_Y);
        this.ctx.lineTo(this.BOARD_OFFSET_X + 5 * this.CELL_SIZE, 
                       this.BOARD_OFFSET_Y + 2 * this.CELL_SIZE);
        this.ctx.moveTo(this.BOARD_OFFSET_X + 5 * this.CELL_SIZE, this.BOARD_OFFSET_Y);
        this.ctx.lineTo(this.BOARD_OFFSET_X + 3 * this.CELL_SIZE, 
                       this.BOARD_OFFSET_Y + 2 * this.CELL_SIZE);
        this.ctx.stroke();
        
        // 绘制棋子
        this.drawPieces();
        
        // 高亮选中
        if (this.selectedPiece) {
            const {row, col} = this.selectedPiece;
            this.ctx.strokeStyle = '#ff6b6b';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(
                this.BOARD_OFFSET_X + col * this.CELL_SIZE - 25,
                this.BOARD_OFFSET_Y + row * this.CELL_SIZE - 25,
                50, 50
            );
        }
        
        // 绘制合法走法提示
        this.drawValidMoves();
    }
    
    drawPieces() {
        const pieceNames = this.game.PIECE_NAMES;
        
        for (let row = 0; row < this.BOARD_ROWS; row++) {
            for (let col = 0; col < this.BOARD_COLS; col++) {
                const piece = this.game.board[row][col];
                if (piece) {
                    const x = this.BOARD_OFFSET_X + col * this.CELL_SIZE;
                    const y = this.BOARD_OFFSET_Y + row * this.CELL_SIZE;
                    
                    // 棋子背景
                    this.ctx.beginPath();
                    this.ctx.arc(x, y, 22, 0, Math.PI * 2);
                    this.ctx.fillStyle = this.game.isRedPiece(piece) ? '#ff0000' : '#000';
                    this.ctx.fill();
                    this.ctx.strokeStyle = '#333';
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                    
                    // 棋子文字
                    this.ctx.font = '20px serif';
                    this.ctx.fillStyle = '#fff';
                    this.ctx.textAlign = 'center';
                    this.ctx.textBaseline = 'middle';
                    this.ctx.fillText(pieceNames[piece], x, y);
                }
            }
        }
    }
    
    drawValidMoves() {
        // 绘制绿色提示点
        this.ctx.fillStyle = '#00ff00';
        for (const move of this.validMoves) {
            const [fromRow, fromCol, toRow, toCol] = move;
            if (fromRow === this.selectedPiece.row && fromCol === this.selectedPiece.col) {
                const x = this.BOARD_OFFSET_X + toCol * this.CELL_SIZE;
                const y = this.BOARD_OFFSET_Y + toRow * this.CELL_SIZE;
                this.ctx.beginPath();
                this.ctx.arc(x, y, 8, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }
    
    handleClick(e) {
        if (this.game.gameOver) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const col = Math.round((x - this.BOARD_OFFSET_X) / this.CELL_SIZE);
        const row = Math.round((y - this.BOARD_OFFSET_Y) / this.CELL_SIZE);
        
        if (row < 0 || row >= this.BOARD_ROWS || col < 0 || col >= this.BOARD_COLS) return;
        
        const clickedPiece = this.game.board[row][col];
        const isRedTurn = this.game.currentPlayer === 'red';
        
        // 处理玩家选择
        if (this.mode === 'ai' && !isRedTurn) return; // AI回合
        
        if (this.selectedPiece) {
            // 尝试移动
            const move = this.validMoves.find(m => 
                m[2] === row && m[3] === col && 
                m[0] === this.selectedPiece.row && m[1] === this.selectedPiece.col
            );
            
            if (move) {
                this.executeMove(move);
                this.selectedPiece = null;
                this.validMoves = [];
                
                // AI回合
                if (this.mode === 'ai' && !this.game.gameOver) {
                    setTimeout(() => this.aiMove(), 300);
                }
            } else if (clickedPiece && (isRedTurn === this.game.isRedPiece(clickedPiece))) {
                // 选择其他棋子
                this.selectedPiece = {row, col};
                this.validMoves = this.game.getLegalMoves(this.game.currentPlayer);
                this.validMoves = this.validMoves.filter(m => m[0] === row && m[1] === col);
            } else {
                // 取消选择
                this.selectedPiece = null;
                this.validMoves = [];
            }
        } else if (clickedPiece && (isRedTurn === this.game.isRedPiece(clickedPiece))) {
            // 选择棋子
            this.selectedPiece = {row, col};
            this.validMoves = this.game.getLegalMoves(this.game.currentPlayer);
            this.validMoves = this.validMoves.filter(m => m[0] === row && m[1] === col);
        }
        
        this.drawBoard();
    }
    
    executeMove(move) {
        this.game.makeMove(move);
        this.updateStatus();
        this.drawBoard();
        
        if (this.game.gameOver) {
            fireworksSystem.celebrate();
        }
    }
    
    aiMove() {
        if (this.game.gameOver) return;
        
        // 创建AI实例
        if (!this.ai) {
            this.ai = new ChessAI('black', parseInt(this.depthSelect.value));
        }
        
        const move = this.ai.getBestMove(this.game);
        if (move) {
            this.executeMove(move);
        }
    }
    
    updateStatus() {
        const player = this.game.currentPlayer === 'red' ? '红方' : '黑方';
        this.statusEl.textContent = `${player}回合`;
        
        if (this.game.gameOver) {
            const winner = this.game.winner === 'red' ? '红方' : '黑方';
            this.statusEl.textContent = `${winner}获胜！`;
        }
    }
    
    reset() {
        this.game.reset();
        this.selectedPiece = null;
        this.validMoves = [];
        this.updateStatus();
        this.drawBoard();
        
        // 重置AI
        if (this.ai) {
            this.ai = new ChessAI('black', parseInt(this.depthSelect.value));
        }
        
        // 如果AI先手
        if (this.mode === 'ai' && this.game.currentPlayer === 'black') {
            setTimeout(() => this.aiMove(), 500);
        }
    }
}

// 全局象棋UI实例
// 实例由 main.js 延迟创建并管理（避免重复声明）
