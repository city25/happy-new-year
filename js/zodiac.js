// 生肖消消乐
class ZodiacGame {
    constructor() {
        this.ZODIAC_EMOJIS = ['🐭', '🐮', '🐯', '🐰', '🐲', '🐍', '🐴', '🐑', '🐵', '🐔', '🐶', '🐷'];
        this.BOARD_SIZE = 8;
        this.boardEl = document.getElementById('zodiacBoard');
        this.scoreEl = document.getElementById('zodiacScore');
        this.resetBtn = document.getElementById('zodiacReset');
        
        this.score = 0;
        this.selectedTile = null;
        this.boardData = [];
        this.init();
    }
    
    init() {
        this.resetBtn.addEventListener('click', () => this.reset());
        this.initBoard();
    }
    
    initBoard() {
        this.boardEl.innerHTML = '';
        this.boardData = [];
        
        for (let i = 0; i < this.BOARD_SIZE * this.BOARD_SIZE; i++) {
            const emoji = this.ZODIAC_EMOJIS[Math.floor(Math.random() * this.ZODIAC_EMOJIS.length)];
            this.boardData.push(emoji);
            
            const tile = document.createElement('div');
            tile.className = 'zodiac-tile';
            tile.textContent = emoji;
            tile.dataset.index = i;
            tile.addEventListener('click', (e) => this.handleTileClick(e));
            this.boardEl.appendChild(tile);
        }
    }
    
    handleTileClick(e) {
        const tile = e.target;
        const index = parseInt(tile.dataset.index);
        
        if (!this.selectedTile) {
            this.selectedTile = tile;
            tile.classList.add('selected');
        } else {
            const selectedIndex = parseInt(this.selectedTile.dataset.index);
            
            const row1 = Math.floor(selectedIndex / this.BOARD_SIZE);
            const col1 = selectedIndex % this.BOARD_SIZE;
            const row2 = Math.floor(index / this.BOARD_SIZE);
            const col2 = index % this.BOARD_SIZE;
            
            const isAdjacent = (Math.abs(row1 - row2) === 1 && col1 === col2) ||
                             (Math.abs(col1 - col2) === 1 && row1 === row2);
            
            if (isAdjacent) {
                // 交换
                [this.boardData[selectedIndex], this.boardData[index]] = 
                [this.boardData[index], this.boardData[selectedIndex]];
                this.renderBoard();
                
                // 检查匹配
                setTimeout(() => {
                    const matches = this.findMatches();
                    if (matches.length > 0) {
                        this.score += matches.length * 10;
                        this.scoreEl.textContent = this.score;
                        this.removeMatches(matches);
                    } else {
                        // 未产生匹配则回退交换
                        [this.boardData[selectedIndex], this.boardData[index]] = 
                        [this.boardData[index], this.boardData[selectedIndex]];
                        this.renderBoard();
                    }
                }, 300);
            }
            
            this.selectedTile.classList.remove('selected');
            this.selectedTile = null;
        }
    }
    
    renderBoard() {
        const tiles = this.boardEl.querySelectorAll('.zodiac-tile');
        tiles.forEach((tile, i) => {
            tile.textContent = this.boardData[i];
        });
    }
    
    findMatches() {
        const matches = new Set();
        
        // 检查行
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE - 2; col++) {
                const idx = row * this.BOARD_SIZE + col;
                if (this.boardData[idx] === this.boardData[idx + 1] && 
                    this.boardData[idx] === this.boardData[idx + 2]) {
                    matches.add(idx);
                    matches.add(idx + 1);
                    matches.add(idx + 2);
                }
            }
        }
        
        // 检查列
        for (let col = 0; col < this.BOARD_SIZE; col++) {
            for (let row = 0; row < this.BOARD_SIZE - 2; row++) {
                const idx = row * this.BOARD_SIZE + col;
                if (this.boardData[idx] === this.boardData[idx + this.BOARD_SIZE] && 
                    this.boardData[idx] === this.boardData[idx + 2 * this.BOARD_SIZE]) {
                    matches.add(idx);
                    matches.add(idx + this.BOARD_SIZE);
                    matches.add(idx + 2 * this.BOARD_SIZE);
                }
            }
        }
        
        return Array.from(matches);
    }
    
    removeMatches(matches) {
        matches.forEach(idx => {
            this.boardData[idx] = this.ZODIAC_EMOJIS[Math.floor(Math.random() * this.ZODIAC_EMOJIS.length)];
        });
        
        // 动画效果
        const tiles = this.boardEl.querySelectorAll('.zodiac-tile');
        matches.forEach(idx => {
            tiles[idx].style.transform = 'scale(0)';
        });
        
        setTimeout(() => {
            this.renderBoard();
            tiles.forEach(tile => tile.style.transform = 'scale(1)');
        }, 300);
    }
    
    reset() {
        this.score = 0;
        this.scoreEl.textContent = this.score;
        this.selectedTile = null;
        this.initBoard();
    }
}

// 全局生肖消消乐实例
// 实例由 main.js 延迟创建并管理（避免重复声明）
