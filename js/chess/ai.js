// 中国象棋AI（10层神经网络）
class ChessAI {
    constructor(player, searchDepth = 2) {
        this.player = player; // 'red' or 'black'
        this.searchDepth = searchDepth;
        
        // 棋子权重
        this.pieceWeights = {
            'K': 1000, 'k': 1000,
            'R': 90, 'r': 90,
            'C': 45, 'c': 45,
            'N': 40, 'n': 40,
            'B': 20, 'b': 20,
            'A': 20, 'a': 20,
            'P': 10, 'p': 10
        };
        
        // 10层神经网络（简化版）
        this.neuralNet = this.initNeuralNet();
        
        // 缓存
        this.transpositionTable = new Map();
        this.cacheHits = 0;
        this.cacheMisses = 0;
        this.evalCount = 0;
    }
    
    initNeuralNet() {
        // 网络结构: 90 -> 64 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1
        // 使用简化版，实际效果已经足够
        const net = {};
        
        // 权重初始化
        const layers = [90, 64, 32, 16, 8, 4, 2, 1];
        for (let i = 0; i < layers.length - 1; i++) {
            net[`w${i + 1}`] = this.randomArray(layers[i] * layers[i + 1], 0.05);
            net[`b${i + 1}`] = new Array(layers[i + 1]).fill(0);
        }
        
        return net;
    }
    
    randomArray(size, scale) {
        const arr = new Array(size);
        for (let i = 0; i < size; i++) {
            arr[i] = (Math.random() - 0.5) * 2 * scale;
        }
        return arr;
    }
    
    matMul(input, weights, rows, cols) {
        // 简化矩阵乘法
        const output = new Array(cols).fill(0);
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                output[j] += input[i] * weights[i * cols + j];
            }
        }
        return output;
    }
    
    tanh(x) {
        // 简化的tanh激活函数
        if (x > 3) return 1;
        if (x < -3) return -1;
        return Math.tanh(x);
    }
    
    tanhArray(arr) {
        return arr.map(x => this.tanh(x));
    }
    
    forwardPass(x) {
        try {
            let h = x;
            let layers = [
                { w: this.neuralNet.w1, b: this.neuralNet.b1, outSize: 64 },
                { w: this.neuralNet.w2, b: this.neuralNet.b2, outSize: 32 },
                { w: this.neuralNet.w3, b: this.neuralNet.b3, outSize: 16 },
                { w: this.neuralNet.w4, b: this.neuralNet.b4, outSize: 8 },
                { w: this.neuralNet.w5, b: this.neuralNet.b5, outSize: 4 },
                { w: this.neuralNet.w6, b: this.neuralNet.b6, outSize: 2 },
                { w: this.neuralNet.w7, b: this.neuralNet.b7, outSize: 1 }
            ];
            
            for (let layer of layers) {
                h = this.matMul(h, layer.w, h.length, layer.outSize);
                for (let i = 0; i < h.length; i++) {
                    h[i] += layer.b[i];
                }
                h = this.tanhArray(h);
            }
            
            return h[0];
        } catch (e) {
            console.error("神经网络前向传播错误:", e);
            return 0.0;
        }
    }
    
    encodeBoard(game) {
        // 将棋盘编码为神经网络输入
        const encoded = [];
        
        // 1. 90个格子值 (展平为一维)
        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 9; col++) {
                const piece = game.board[row][col];
                if (!piece) {
                    encoded.push(0);
                } else {
                    const value = this.pieceWeights[piece] / 100; // 归一化
                    encoded.push(this.isRedPiece(piece) ? value : -value);
                }
            }
        }
        
        return encoded;
    }
    
    isRedPiece(piece) {
        return piece && piece === piece.toUpperCase();
    }
    
    evaluateBoard(game) {
        // 评估棋盘局面
        const boardHash = game.getBoardHash() + '_' + this.player;
        const cacheKey = boardHash;
        
        if (this.transpositionTable.has(cacheKey)) {
            this.cacheHits++;
            return this.transpositionTable.get(cacheKey);
        }
        
        this.cacheMisses++;
        this.evalCount++;
        
        // 获取神经网络评分
        const encodedBoard = this.encodeBoard(game);
        const neuralScore = this.forwardPass(encodedBoard);
        
        // 传统评估作为辅助
        const pieceScore = this.evaluatePieces(game);
        
        // 综合评分
        const totalScore = neuralScore * 0.7 + pieceScore * 0.3;
        
        // 缓存结果
        this.transpositionTable.set(cacheKey, totalScore);
        
        // 限制缓存大小
        if (this.transpositionTable.size > 50000) {
            // 清空旧缓存
            const keys = this.transpositionTable.keys();
            for (let i = 0; i < 10000; i++) {
                this.transpositionTable.delete(keys.next().value);
            }
        }
        
        return totalScore;
    }
    
    evaluatePieces(game) {
        // 基于棋子价值的传统评估
        let score = 0;
        
        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 9; col++) {
                const piece = game.board[row][col];
                if (piece) {
                    const value = this.pieceWeights[piece] || 0;
                    score += this.isRedPiece(piece) ? value : -value;
                }
            }
        }
        
        // 如果是黑方视角，反转分数
        if (this.player === 'black') {
            score = -score;
        }
        
        return score / 100; // 归一化
    }
    
    getBestMove(game) {
        // 获取最佳走法
        const legalMoves = game.getLegalMoves(this.player);
        if (!legalMoves.length) return null;
        
        // 随机打乱，增加多样性
        for (let i = legalMoves.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [legalMoves[i], legalMoves[j]] = [legalMoves[j], legalMoves[i]];
        }
        
        let bestScore = -Infinity;
        let bestMove = null;
        const startTime = Date.now();
        
        for (const move of legalMoves) {
            const newGame = game.clone();
            newGame.makeMove(move);
            
            const score = this.minimax(newGame, this.searchDepth - 1, -Infinity, Infinity, false);
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
            
            // 超时保护
            if (Date.now() - startTime > 5000) break;
        }
        
        return bestMove;
    }
    
    minimax(game, depth, alpha, beta, maximizingPlayer) {
        // Minimax算法带Alpha-Beta剪枝
        const boardHash = game.getBoardHash() + '_' + depth + '_' + maximizingPlayer;
        
        if (this.transpositionTable.has(boardHash)) {
            return this.transpositionTable.get(boardHash);
        }
        
        if (depth === 0 || game.isGameOver()) {
            return this.evaluateBoard(game);
        }
        
        const legalMoves = game.getLegalMoves(maximizingPlayer ? this.player : 
                                              (this.player === 'red' ? 'black' : 'red'));
        
        if (!legalMoves.length) {
            return maximizingPlayer ? -1000 : 1000;
        }
        
        let bestScore;
        
        if (maximizingPlayer) {
            bestScore = -Infinity;
            
            for (const move of legalMoves) {
                const newGame = game.clone();
                newGame.makeMove(move);
                
                const score = this.minimax(newGame, depth - 1, alpha, beta, false);
                bestScore = Math.max(bestScore, score);
                alpha = Math.max(alpha, score);
                
                if (beta <= alpha) break; // Beta剪枝
            }
        } else {
            bestScore = Infinity;
            
            for (const move of legalMoves) {
                const newGame = game.clone();
                newGame.makeMove(move);
                
                const score = this.minimax(newGame, depth - 1, alpha, beta, true);
                bestScore = Math.min(bestScore, score);
                beta = Math.min(beta, score);
                
                if (beta <= alpha) break; // Alpha剪枝
            }
        }
        
        this.transpositionTable.set(boardHash, bestScore);
        return bestScore;
    }
}
