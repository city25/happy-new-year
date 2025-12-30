// 中国象棋引擎核心
class ChineseChessEngine {
    constructor() {
        // 棋子类型定义
        this.PIECE_TYPES = {
            // 红方 (正数)
            R: 5,  // 车
            N: 4,  // 马
            B: 3,  // 相
            A: 2,  // 仕
            K: 1,  // 帅
            C: 6,  // 炮
            P: 7,  // 兵
            
            // 黑方 (负数)
            r: -5, // 車
            n: -4, // 馬
            b: -3, // 象
            a: -2, // 士
            k: -1, // 将
            c: -6, // 砲
            p: -7  // 卒
        };
        
        // 棋子名称映射
        this.PIECE_NAMES = {
            'R': '车', 'N': '马', 'B': '相', 'A': '仕', 'K': '帅',
            'C': '炮', 'P': '兵',
            'r': '車', 'n': '馬', 'b': '象', 'a': '士', 'k': '将',
            'c': '砲', 'p': '卒'
        };
        
        // 初始棋盘布局
        this.INITIAL_BOARD = [
            ['R', 'N', 'B', 'A', 'K', 'A', 'B', 'N', 'R'],
            [null, null, null, null, null, null, null, null, null],
            [null, 'C', null, null, null, null, null, 'C', null],
            ['P', null, 'P', null, 'P', null, 'P', null, 'P'],
            [null, null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null, null],
            ['p', null, 'p', null, 'p', null, 'p', null, 'p'],
            [null, 'c', null, null, null, null, null, 'c', null],
            [null, null, null, null, null, null, null, null, null],
            ['r', 'n', 'b', 'a', 'k', 'a', 'b', 'n', 'r']
        ];
        
        this.reset();
    }
    
    reset() {
        // 深拷贝初始棋盘
        this.board = this.INITIAL_BOARD.map(row => [...row]);
        this.currentPlayer = 'red'; // red 或 black
        this.gameOver = false;
        this.winner = null;
        this.moveHistory = [];
    }
    
    clone() {
        const clone = new ChineseChessEngine();
        clone.board = this.board.map(row => [...row]);
        clone.currentPlayer = this.currentPlayer;
        clone.gameOver = this.gameOver;
        clone.winner = this.winner;
        return clone;
    }
    
    getPieceValue(piece) {
        const values = {
            'K': 1000, 'k': 1000,
            'R': 90, 'r': 90,
            'C': 45, 'c': 45,
            'N': 40, 'n': 40,
            'B': 20, 'b': 20,
            'A': 20, 'a': 20,
            'P': 10, 'p': 10
        };
        return values[piece] || 0;
    }
    
    isRedPiece(piece) {
        return piece && piece === piece.toUpperCase();
    }
    
    isBlackPiece(piece) {
        return piece && piece === piece.toLowerCase();
    }
    
    getLegalMoves(player) {
        const moves = [];
        const isRed = player === 'red';
        
        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 9; col++) {
                const piece = this.board[row][col];
                if (!piece) continue;
                
                if ((isRed && this.isRedPiece(piece)) || (!isRed && this.isBlackPiece(piece))) {
                    const pieceMoves = this.getPieceMoves(row, col, piece);
                    moves.push(...pieceMoves);
                }
            }
        }
        
        return moves;
    }
    
    getPieceMoves(row, col, piece) {
        const moves = [];
        const isRed = this.isRedPiece(piece);
        const up = isRed ? -1 : 1; // 红方向上，黑方向下
        
        switch (piece.toUpperCase()) {
            case 'P': // 兵/卒
                // 前进
                if (row + up >= 0 && row + up < 10 && !this.board[row + up][col]) {
                    moves.push([row, col, row + up, col]);
                } else if (row + up >= 0 && row + up < 10 && this.board[row + up][col] && 
                          this.isRedPiece(this.board[row + up][col]) !== isRed) {
                    moves.push([row, col, row + up, col]);
                }
                
                // 过河后可以横向移动
                const riverCrossed = isRed ? row <= 4 : row >= 5;
                if (riverCrossed) {
                    // 左
                    if (col > 0) {
                        if (!this.board[row][col - 1]) {
                            moves.push([row, col, row, col - 1]);
                        } else if (this.board[row][col - 1] && 
                                 this.isRedPiece(this.board[row][col - 1]) !== isRed) {
                            moves.push([row, col, row, col - 1]);
                        }
                    }
                    // 右
                    if (col < 8) {
                        if (!this.board[row][col + 1]) {
                            moves.push([row, col, row, col + 1]);
                        } else if (this.board[row][col + 1] && 
                                 this.isRedPiece(this.board[row][col + 1]) !== isRed) {
                            moves.push([row, col, row, col + 1]);
                        }
                    }
                }
                break;
                
            case 'K': // 将/帅
                const palaceTop = isRed ? 7 : 0;
                const palaceBottom = isRed ? 9 : 2;
                const movesK = [[-1, 0], [1, 0], [0, -1], [0, 1]];
                
                for (const [dr, dc] of movesK) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    
                    if (newRow >= palaceTop && newRow <= palaceBottom && 
                        newCol >= 3 && newCol <= 5) {
                        if (!this.board[newRow][newCol] || 
                            this.isRedPiece(this.board[newRow][newCol]) !== isRed) {
                            moves.push([row, col, newRow, newCol]);
                        }
                    }
                }
                break;
                
            case 'A': // 仕/士
                const palaceTopA = isRed ? 7 : 0;
                const palaceBottomA = isRed ? 9 : 2;
                const movesA = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
                
                for (const [dr, dc] of movesA) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    
                    if (newRow >= palaceTopA && newRow <= palaceBottomA && 
                        newCol >= 3 && newCol <= 5) {
                        if (!this.board[newRow][newCol] || 
                            this.isRedPiece(this.board[newRow][newCol]) !== isRed) {
                            moves.push([row, col, newRow, newCol]);
                        }
                    }
                }
                break;
                
            case 'B': // 相/象
                const movesB = [[-2, -2], [-2, 2], [2, -2], [2, 2]];
                const blocksB = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
                
                for (let i = 0; i < 4; i++) {
                    const newRow = row + movesB[i][0];
                    const newCol = col + movesB[i][1];
                    const blockRow = row + blocksB[i][0];
                    const blockCol = col + blocksB[i][1];
                    
                    if (newRow >= 0 && newRow < 10 && newCol >= 0 && newCol < 9 &&
                        ((isRed && newRow >= 5) || (!isRed && newRow <= 4))) {
                        if (!this.board[blockRow][blockCol]) { // 象眼不被塞
                            if (!this.board[newRow][newCol] || 
                                this.isRedPiece(this.board[newRow][newCol]) !== isRed) {
                                moves.push([row, col, newRow, newCol]);
                            }
                        }
                    }
                }
                break;
                
            case 'N': // 马
                const movesN = [[-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [1, -2], [-1, 2], [1, 2]];
                const blocksN = [[-1, 0], [-1, 0], [1, 0], [1, 0], [0, -1], [0, -1], [0, 1], [0, 1]];
                
                for (let i = 0; i < 8; i++) {
                    const newRow = row + movesN[i][0];
                    const newCol = col + movesN[i][1];
                    const blockRow = row + blocksN[i][0];
                    const blockCol = col + blocksN[i][1];
                    
                    if (newRow >= 0 && newRow < 10 && newCol >= 0 && newCol < 9) {
                        if (!this.board[blockRow][blockCol]) { // 马腿不被别
                            if (!this.board[newRow][newCol] || 
                                this.isRedPiece(this.board[newRow][newCol]) !== isRed) {
                                moves.push([row, col, newRow, newCol]);
                            }
                        }
                    }
                }
                break;
                
            case 'R': // 车
                // 上下左右直线移动
                const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
                
                for (const [dr, dc] of directions) {
                    let newRow = row + dr;
                    let newCol = col + dc;
                    
                    while (newRow >= 0 && newRow < 10 && newCol >= 0 && newCol < 9) {
                        if (!this.board[newRow][newCol]) {
                            moves.push([row, col, newRow, newCol]);
                        } else {
                            if (this.isRedPiece(this.board[newRow][newCol]) !== isRed) {
                                moves.push([row, col, newRow, newCol]); // 可以吃子
                            }
                            break; // 被阻挡
                        }
                        newRow += dr;
                        newCol += dc;
                    }
                }
                break;
                
            case 'C': // 炮
                const directionsC = [[-1, 0], [1, 0], [0, -1], [0, 1]];
                
                for (const [dr, dc] of directionsC) {
                    let newRow = row + dr;
                    let newCol = col + dc;
                    let hasBlock = false; // 是否遇到阻碍
                
                    while (newRow >= 0 && newRow < 10 && newCol >= 0 && newCol < 9) {
                        if (!this.board[newRow][newCol]) {
                            if (!hasBlock) {
                                moves.push([row, col, newRow, newCol]);
                            }
                        } else {
                            if (!hasBlock) {
                                hasBlock = true; // 第一个障碍
                            } else {
                                // 第二个障碍，可以隔子打
                                if (this.isRedPiece(this.board[newRow][newCol]) !== isRed) {
                                    moves.push([row, col, newRow, newCol]);
                                }
                                break;
                            }
                        }
                        newRow += dr;
                        newCol += dc;
                    }
                }
                break;
        }
        
        return moves;
    }
    
    makeMove(move) {
        const [fromRow, fromCol, toRow, toCol] = move;
        const piece = this.board[fromRow][fromCol];
        
        // 记录历史
        this.moveHistory.push({
            move: move,
            captured: this.board[toRow][toCol],
            player: this.currentPlayer
        });
        
        // 执行移动
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // 检查胜负
        this.checkGameOver();
        
        // 切换玩家
        if (!this.gameOver) {
            this.currentPlayer = this.currentPlayer === 'red' ? 'black' : 'red';
        }
    }
    
    checkGameOver() {
        // 检查将/帅是否还存在
        let redKing = false;
        let blackKing = false;
        
        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.board[row][col] === 'K') redKing = true;
                if (this.board[row][col] === 'k') blackKing = true;
            }
        }
        
        if (!redKing) {
            this.gameOver = true;
            this.winner = 'black';
        } else if (!blackKing) {
            this.gameOver = true;
            this.winner = 'red';
        }
    }
    
    isGameOver() {
        return this.gameOver;
    }
    
    getBoardHash() {
        // 计算棋盘哈希（用于AI缓存）
        let hash = '';
        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 9; col++) {
                hash += this.board[row][col] || '0';
            }
        }
        return hash;
    }
}
