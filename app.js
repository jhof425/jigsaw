// 전역 변수
let currentImage = null;
let currentMode = 'free';
let currentDifficulty = 9;
let currentTimeLimit = 0;
let gameTimer = null;
let startTime = 0;
let elapsedTime = 0;
let isPaused = false;
let score = 0;
let hints = 3;
let pieces = [];
let slots = [];
let draggedPiece = null;

// 통계 데이터
let stats = {
    totalGames: 0,
    bestTime: null,
    totalScore: 0
};

// 로컬 스토리지에서 통계 불러오기
function loadStats() {
    const saved = localStorage.getItem('puzzleStats');
    if (saved) {
        stats = JSON.parse(saved);
        updateStatsDisplay();
    }
}

// 통계 저장
function saveStats() {
    localStorage.setItem('puzzleStats', JSON.stringify(stats));
    updateStatsDisplay();
}

// 통계 표시 업데이트
function updateStatsDisplay() {
    document.getElementById('totalGames').textContent = stats.totalGames;
    document.getElementById('bestTime').textContent = stats.bestTime || '--:--';
    document.getElementById('totalScore').textContent = stats.totalScore;
}

// 화면 전환
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// 이미지 선택
function selectImage() {
    document.getElementById('imageInput').click();
}

document.getElementById('imageInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentImage = event.target.result;
            document.getElementById('selectedImage').src = currentImage;
            showScreen('difficultyScreen');
        };
        reader.readAsDataURL(file);
    }
});

// 게임 모드 선택
function selectMode(mode) {
    currentMode = mode;
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
    
    // 타임어택 모드일 때만 시간 표시
    document.querySelectorAll('.time-limit').forEach(el => {
        if (mode === 'timeattack') {
            el.style.display = 'block';
        } else {
            el.style.display = 'none';
        }
    });
}

// 게임 시작
function startGame(difficulty, timeLimit) {
    currentDifficulty = difficulty;
    currentTimeLimit = currentMode === 'timeattack' ? timeLimit : 0;
    
    // 난이도에 따른 힌트 개수
    hints = difficulty === 9 ? 3 : difficulty === 16 ? 2 : difficulty === 25 ? 1 : 0;
    score = 0;
    elapsedTime = 0;
    isPaused = false;
    
    showScreen('gameScreen');
    initializeGame();
}

// 퍼즐 탭 정보 저장 (가로선과 세로선)
let horizontalTabs = []; // 가로 경계선의 탭
let verticalTabs = [];   // 세로 경계선의 탭

// 게임 초기화
function initializeGame() {
    const board = document.getElementById('puzzleBoard');
    const container = document.getElementById('piecesContainer');
    
    board.innerHTML = '';
    container.innerHTML = '';
    pieces = [];
    slots = [];
    horizontalTabs = [];
    verticalTabs = [];
    
    const gridSize = Math.sqrt(currentDifficulty);
    const boardRect = board.getBoundingClientRect();
    const pieceSize = boardRect.width / gridSize;
    
    // 전체 그리드의 경계선 탭 생성
    generateGridTabs(gridSize);
    
    // 이미지 로드
    const img = new Image();
    img.onload = function() {
        // 슬롯 생성 (퍼즐 보드)
        const actualPieceSize = boardRect.width / gridSize;
        const tabSize = actualPieceSize * 0.2;
        
        for (let i = 0; i < currentDifficulty; i++) {
            const row = Math.floor(i / gridSize);
            const col = i % gridSize;
            
            const slot = document.createElement('div');
            slot.className = 'puzzle-slot';
            slot.style.width = `${actualPieceSize}px`;
            slot.style.height = `${actualPieceSize}px`;
            slot.style.left = `${col * actualPieceSize}px`;
            slot.style.top = `${row * actualPieceSize}px`;
            slot.dataset.index = i;
            
            // 슬롯에 직소 모양 배경 추가
            const slotCanvas = createJigsawSlot(i, gridSize, actualPieceSize);
            slotCanvas.className = 'slot-shape';
            slot.appendChild(slotCanvas);
            
            slot.addEventListener('dragover', handleDragOver);
            slot.addEventListener('drop', handleDrop);
            slot.addEventListener('dragleave', handleDragLeave);
            
            board.appendChild(slot);
            slots.push(slot);
        }
        
        // 실제 조각 크기 업데이트
        const actualSize = actualPieceSize;
        
        // 퍼즐 조각 생성
        const indices = Array.from({length: currentDifficulty}, (_, i) => i);
        shuffleArray(indices);
        
        indices.forEach((index, i) => {
            const row = Math.floor(index / gridSize);
            const col = index % gridSize;
            
            const piece = document.createElement('div');
            piece.className = 'puzzle-piece';
            piece.draggable = true;
            piece.dataset.correctIndex = index;
            
            // 퍼즐 조각을 직소 모양으로 생성
            const jigsawCanvas = createJigsawPiece(img, row, col, gridSize, actualSize);
            
            piece.style.width = `${actualSize}px`;
            piece.style.height = `${actualSize}px`;
            piece.appendChild(jigsawCanvas);
            
            piece.addEventListener('dragstart', handleDragStart);
            piece.addEventListener('dragend', handleDragEnd);
            piece.addEventListener('touchstart', handleTouchStart, {passive: false});
            piece.addEventListener('touchmove', handleTouchMove, {passive: false});
            piece.addEventListener('touchend', handleTouchEnd);
            
            container.appendChild(piece);
            pieces.push(piece);
        });
        
        startTimer();
        updateGameStats();
    };
    img.src = currentImage;
}

// 전체 그리드의 경계선 탭 생성
function generateGridTabs(gridSize) {
    // 가로 경계선 (gridSize - 1개의 가로선, 각각 gridSize개의 열)
    horizontalTabs = [];
    for (let row = 0; row < gridSize - 1; row++) {
        const rowTabs = [];
        for (let col = 0; col < gridSize; col++) {
            // 1: 위쪽 조각이 나옴, -1: 아래쪽 조각이 나옴
            rowTabs.push(Math.random() > 0.5 ? 1 : -1);
        }
        horizontalTabs.push(rowTabs);
    }
    
    // 세로 경계선 (gridSize개의 행, 각각 gridSize - 1개의 세로선)
    verticalTabs = [];
    for (let row = 0; row < gridSize; row++) {
        const colTabs = [];
        for (let col = 0; col < gridSize - 1; col++) {
            // 1: 왼쪽 조각이 나옴, -1: 오른쪽 조각이 나옴
            colTabs.push(Math.random() > 0.5 ? 1 : -1);
        }
        verticalTabs.push(colTabs);
    }
}

// 특정 조각의 탭 정보 가져오기
function getPieceTabs(row, col, gridSize) {
    return {
        top: row === 0 ? 0 : -horizontalTabs[row - 1][col],
        right: col === gridSize - 1 ? 0 : verticalTabs[row][col],
        bottom: row === gridSize - 1 ? 0 : horizontalTabs[row][col],
        left: col === 0 ? 0 : -verticalTabs[row][col - 1]
    };
}

// bezierCurveTo를 사용한 직소 퍼즐 탭/블랭크 그리기
function drawJigsawEdge(ctx, x1, y1, x2, y2, tabType, tabSize, isHorizontal) {
    if (tabType === 0) {
        // 평평한 가장자리
        ctx.lineTo(x2, y2);
        return;
    }
    
    if (isHorizontal) {
        // 수평 가장자리
        const midX = (x1 + x2) / 2;
        const y = y1;
        const neckWidth = tabSize * 0.3;
        const tabDepth = tabSize * tabType; // 양수면 위로, 음수면 아래로
        
        // 탭/블랭크 시작점까지
        ctx.lineTo(midX - neckWidth, y);
        
        // bezierCurveTo로 부드러운 곡선 그리기
        ctx.bezierCurveTo(
            midX - neckWidth, y + tabDepth * 0.2,
            midX - tabSize * 0.5, y + tabDepth * 0.8,
            midX, y + tabDepth
        );
        
        ctx.bezierCurveTo(
            midX + tabSize * 0.5, y + tabDepth * 0.8,
            midX + neckWidth, y + tabDepth * 0.2,
            midX + neckWidth, y
        );
        
        // 끝점까지
        ctx.lineTo(x2, y2);
    } else {
        // 수직 가장자리
        const x = x1;
        const midY = (y1 + y2) / 2;
        const neckWidth = tabSize * 0.3;
        const tabDepth = tabSize * tabType; // 양수면 오른쪽, 음수면 왼쪽
        
        // 탭/블랭크 시작점까지
        ctx.lineTo(x, midY - neckWidth);
        
        // bezierCurveTo로 부드러운 곡선 그리기
        ctx.bezierCurveTo(
            x + tabDepth * 0.2, midY - neckWidth,
            x + tabDepth * 0.8, midY - tabSize * 0.5,
            x + tabDepth, midY
        );
        
        ctx.bezierCurveTo(
            x + tabDepth * 0.8, midY + tabSize * 0.5,
            x + tabDepth * 0.2, midY + neckWidth,
            x, midY + neckWidth
        );
        
        // 끝점까지
        ctx.lineTo(x2, y2);
    }
}

// 슬롯에 직소 모양 배경 생성
function createJigsawSlot(index, gridSize, pieceSize) {
    const canvas = document.createElement('canvas');
    const tabSize = pieceSize * 0.15;
    
    canvas.width = pieceSize;
    canvas.height = pieceSize;
    canvas.style.width = pieceSize + 'px';
    canvas.style.height = pieceSize + 'px';
    
    const ctx = canvas.getContext('2d');
    const row = Math.floor(index / gridSize);
    const col = index % gridSize;
    const tabs = getPieceTabs(row, col, gridSize);
    
    // 직소 모양 그리기 (점선)
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.5)';
    
    ctx.beginPath();
    ctx.moveTo(0, 0);
    
    // 위쪽 변
    drawJigsawEdge(ctx, 0, 0, pieceSize, 0, row === 0 ? 0 : tabs.top, tabSize, true);
    
    // 오른쪽 변
    drawJigsawEdge(ctx, pieceSize, 0, pieceSize, pieceSize, col === gridSize - 1 ? 0 : tabs.right, tabSize, false);
    
    // 아래쪽 변
    drawJigsawEdge(ctx, pieceSize, pieceSize, 0, pieceSize, row === gridSize - 1 ? 0 : tabs.bottom, tabSize, true);
    
    // 왼쪽 변
    drawJigsawEdge(ctx, 0, pieceSize, 0, 0, col === 0 ? 0 : tabs.left, tabSize, false);
    
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    return canvas;
}

// 직소 모양의 퍼즐 조각 생성 (bezierCurveTo 사용)
function createJigsawPiece(img, row, col, gridSize, pieceSize) {
    const canvas = document.createElement('canvas');
    const tabSize = pieceSize * 0.15;
    
    canvas.width = pieceSize;
    canvas.height = pieceSize;
    
    const ctx = canvas.getContext('2d');
    const tabs = getPieceTabs(row, col, gridSize);
    
    // 이미지 소스 좌표
    const sourceX = (col * img.width) / gridSize - (img.width / gridSize) * 0.08;
    const sourceY = (row * img.height) / gridSize - (img.height / gridSize) * 0.08;
    const sourceWidth = (img.width / gridSize) * 1.16;
    const sourceHeight = (img.height / gridSize) * 1.16;
    
    // 직소 모양 경로 생성 및 클리핑
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    
    // 위쪽 변
    drawJigsawEdge(ctx, 0, 0, pieceSize, 0, row === 0 ? 0 : tabs.top, tabSize, true);
    
    // 오른쪽 변
    drawJigsawEdge(ctx, pieceSize, 0, pieceSize, pieceSize, col === gridSize - 1 ? 0 : tabs.right, tabSize, false);
    
    // 아래쪽 변
    drawJigsawEdge(ctx, pieceSize, pieceSize, 0, pieceSize, row === gridSize - 1 ? 0 : tabs.bottom, tabSize, true);
    
    // 왼쪽 변
    drawJigsawEdge(ctx, 0, pieceSize, 0, 0, col === 0 ? 0 : tabs.left, tabSize, false);
    
    ctx.closePath();
    ctx.clip();
    
    // 이미지 그리기
    ctx.drawImage(
        img,
        sourceX, sourceY, sourceWidth, sourceHeight,
        -pieceSize * 0.08, -pieceSize * 0.08, pieceSize * 1.16, pieceSize * 1.16
    );
    
    ctx.restore();
    
    // 그림자 효과
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    // 테두리
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    
    // 위쪽 변
    drawJigsawEdge(ctx, 0, 0, pieceSize, 0, row === 0 ? 0 : tabs.top, tabSize, true);
    
    // 오른쪽 변
    drawJigsawEdge(ctx, pieceSize, 0, pieceSize, pieceSize, col === gridSize - 1 ? 0 : tabs.right, tabSize, false);
    
    // 아래쪽 변
    drawJigsawEdge(ctx, pieceSize, pieceSize, 0, pieceSize, row === gridSize - 1 ? 0 : tabs.bottom, tabSize, true);
    
    // 왼쪽 변
    drawJigsawEdge(ctx, 0, pieceSize, 0, 0, col === 0 ? 0 : tabs.left, tabSize, false);
    
    ctx.stroke();
    ctx.restore();
    
    return canvas;
}


// 배열 섞기
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// 드래그 앤 드롭 핸들러
function handleDragStart(e) {
    if (isPaused) return;
    draggedPiece = e.target;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

function handleDragOver(e) {
    if (isPaused) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!e.target.classList.contains('filled')) {
        e.target.classList.add('highlight');
    }
}

function handleDragLeave(e) {
    e.target.classList.remove('highlight');
}

function handleDrop(e) {
    if (isPaused) return;
    e.preventDefault();
    e.target.classList.remove('highlight');
    
    if (draggedPiece && !e.target.classList.contains('filled')) {
        const slotIndex = parseInt(e.target.dataset.index);
        const pieceIndex = parseInt(draggedPiece.dataset.correctIndex);
        
        placePiece(draggedPiece, e.target, slotIndex, pieceIndex);
    }
}

// 터치 이벤트 핸들러
let touchPiece = null;
let touchClone = null;
let touchStartX = 0;
let touchStartY = 0;

function handleTouchStart(e) {
    if (isPaused) return;
    e.preventDefault();
    touchPiece = e.target;
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    touchClone = touchPiece.cloneNode(true);
    touchClone.style.position = 'fixed';
    touchClone.style.zIndex = '1000';
    touchClone.style.opacity = '0.8';
    touchClone.style.pointerEvents = 'none';
    touchClone.style.width = touchPiece.offsetWidth + 'px';
    touchClone.style.height = touchPiece.offsetHeight + 'px';
    document.body.appendChild(touchClone);
    
    updateTouchClonePosition(touch.clientX, touch.clientY);
    touchPiece.style.opacity = '0.3';
}

function handleTouchMove(e) {
    if (isPaused || !touchClone) return;
    e.preventDefault();
    const touch = e.touches[0];
    updateTouchClonePosition(touch.clientX, touch.clientY);
}

function handleTouchEnd(e) {
    if (isPaused || !touchPiece) return;
    e.preventDefault();
    
    const touch = e.changedTouches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    
    if (element && element.classList.contains('puzzle-slot') && !element.classList.contains('filled')) {
        const slotIndex = parseInt(element.dataset.index);
        const pieceIndex = parseInt(touchPiece.dataset.correctIndex);
        placePiece(touchPiece, element, slotIndex, pieceIndex);
    }
    
    touchPiece.style.opacity = '1';
    if (touchClone) {
        document.body.removeChild(touchClone);
        touchClone = null;
    }
    touchPiece = null;
}

function updateTouchClonePosition(x, y) {
    if (touchClone) {
        touchClone.style.left = (x - touchClone.offsetWidth / 2) + 'px';
        touchClone.style.top = (y - touchClone.offsetHeight / 2) + 'px';
    }
}

// 조각 배치
function placePiece(piece, slot, slotIndex, pieceIndex) {
    const isCorrect = slotIndex === pieceIndex;
    
    // 슬롯의 배경 형태 숨기기
    const slotShape = slot.querySelector('.slot-shape');
    if (slotShape) {
        slotShape.style.display = 'none';
    }
    
    // 조각을 슬롯에 배치
    const placedPiece = piece.cloneNode(true);
    
    // 위치 조정
    placedPiece.style.position = 'absolute';
    placedPiece.style.top = '0';
    placedPiece.style.left = '0';
    placedPiece.style.width = '100%';
    placedPiece.style.height = '100%';
    placedPiece.style.cursor = 'default';
    placedPiece.draggable = false;
    placedPiece.classList.add('placed');
    
    slot.appendChild(placedPiece);
    slot.classList.add('filled');
    
    // 원본 조각 제거
    piece.remove();
    
    if (isCorrect) {
        // 정답
        score += 100;
        playSound('correct');
        showFeedback(slot, '✓');
    } else {
        // 오답
        score = Math.max(0, score - 20);
        playSound('wrong');
        showFeedback(slot, '✗');
    }
    
    updateGameStats();
    checkCompletion();
}

// 피드백 표시
function showFeedback(element, text) {
    const feedback = document.createElement('div');
    feedback.textContent = text;
    feedback.style.position = 'absolute';
    feedback.style.top = '50%';
    feedback.style.left = '50%';
    feedback.style.transform = 'translate(-50%, -50%)';
    feedback.style.fontSize = '48px';
    feedback.style.fontWeight = 'bold';
    feedback.style.color = text === '✓' ? '#10b981' : '#ef4444';
    feedback.style.animation = 'fadeOut 1s forwards';
    feedback.style.pointerEvents = 'none';
    feedback.style.zIndex = '100';
    
    element.appendChild(feedback);
    setTimeout(() => feedback.remove(), 1000);
}

// 사운드 재생 (간단한 비프음)
function playSound(type) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = type === 'correct' ? 800 : 400;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

// 타이머 시작
function startTimer() {
    startTime = Date.now();
    updateTimer();
}

function updateTimer() {
    if (isPaused) return;
    
    const now = Date.now();
    elapsedTime = Math.floor((now - startTime) / 1000);
    
    const timerElement = document.getElementById('timer');
    
    if (currentMode === 'timeattack') {
        const remaining = currentTimeLimit - elapsedTime;
        if (remaining <= 0) {
            gameOver();
            return;
        }
        
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        timerElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        timerElement.classList.remove('warning', 'danger');
        if (remaining <= 10) {
            timerElement.classList.add('danger');
        } else if (remaining <= 30) {
            timerElement.classList.add('warning');
        }
    } else {
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = elapsedTime % 60;
        timerElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    
    gameTimer = setTimeout(updateTimer, 1000);
}

// 게임 통계 업데이트
function updateGameStats() {
    document.getElementById('score').textContent = score;
    document.getElementById('hints').textContent = hints;
}

// 힌트 사용
function showHint() {
    if (hints <= 0 || isPaused) {
        alert('힌트를 모두 사용했습니다!');
        return;
    }
    
    // 아직 배치되지 않은 조각 중 하나를 하이라이트
    const unplacedPieces = Array.from(document.querySelectorAll('.pieces-container .puzzle-piece'));
    if (unplacedPieces.length > 0) {
        const randomPiece = unplacedPieces[Math.floor(Math.random() * unplacedPieces.length)];
        const correctIndex = parseInt(randomPiece.dataset.correctIndex);
        const correctSlot = slots[correctIndex];
        
        // 조각과 슬롯을 하이라이트
        randomPiece.style.boxShadow = '0 0 20px 5px #f59e0b';
        correctSlot.style.borderColor = '#f59e0b';
        correctSlot.style.borderWidth = '3px';
        correctSlot.style.background = 'rgba(245, 158, 11, 0.2)';
        
        setTimeout(() => {
            randomPiece.style.boxShadow = '';
            correctSlot.style.borderColor = '';
            correctSlot.style.borderWidth = '';
            correctSlot.style.background = '';
        }, 2000);
        
        hints--;
        score = Math.max(0, score - 50);
        updateGameStats();
    }
}

// 완성 확인
function checkCompletion() {
    const filledSlots = document.querySelectorAll('.puzzle-slot.filled').length;
    if (filledSlots === currentDifficulty) {
        // 모든 조각이 올바른 위치에 있는지 확인
        let allCorrect = true;
        slots.forEach((slot, index) => {
            if (slot.classList.contains('filled')) {
                const piece = slot.querySelector('.puzzle-piece');
                if (piece && parseInt(piece.dataset.correctIndex) !== index) {
                    allCorrect = false;
                }
            }
        });
        
        if (allCorrect) {
            completeGame();
        }
    }
}

// 게임 완료
function completeGame() {
    clearTimeout(gameTimer);
    
    // 광고 표시 (게임 완료 시)
    if (window.AdSenseManager) {
        window.AdSenseManager.onGameComplete();
    }
    
    // 통계 업데이트
    stats.totalGames++;
    stats.totalScore += score;
    
    const timeString = document.getElementById('timer').textContent;
    if (!stats.bestTime || elapsedTime < parseTimeString(stats.bestTime)) {
        stats.bestTime = timeString;
    }
    
    saveStats();
    
    // 메달 계산
    let medal = '🥉';
    if (currentMode === 'timeattack') {
        const timeUsed = elapsedTime / currentTimeLimit;
        if (timeUsed <= 0.5) medal = '🥇';
        else if (timeUsed <= 0.7) medal = '🥈';
    }
    
    // 완료 모달 표시
    document.getElementById('finalTime').textContent = timeString;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('medal').textContent = medal;
    document.getElementById('completeModal').classList.add('active');
    
    // 축하 효과
    createConfetti();
}

// 시간 문자열을 초로 변환
function parseTimeString(timeString) {
    const [minutes, seconds] = timeString.split(':').map(Number);
    return minutes * 60 + seconds;
}

// 게임 오버
function gameOver() {
    clearTimeout(gameTimer);
    alert('시간 초과! 다시 도전해보세요.');
    showScreen('difficultyScreen');
}

// 일시정지
function pauseGame() {
    isPaused = true;
    clearTimeout(gameTimer);
    document.getElementById('pauseModal').classList.add('active');
}

function resumeGame() {
    isPaused = false;
    document.getElementById('pauseModal').classList.remove('active');
    startTime = Date.now() - (elapsedTime * 1000);
    updateTimer();
}

function restartGame() {
    document.getElementById('pauseModal').classList.remove('active');
    startGame(currentDifficulty, currentTimeLimit);
}

function quitGame() {
    clearTimeout(gameTimer);
    document.getElementById('pauseModal').classList.remove('active');
    showScreen('mainScreen');
}

// 보상형 광고
function showRewardedAd() {
    if (window.AdSenseManager) {
        window.AdSenseManager.showRewarded(() => {
            // 보상 지급
            score *= 2;
            document.getElementById('finalScore').textContent = score;
            stats.totalScore += score;
            saveStats();
        });
    } else {
        // AdSense가 로드되지 않은 경우
        alert('광고를 시청하셨습니다!');
        score *= 2;
        document.getElementById('finalScore').textContent = score;
        stats.totalScore += score;
        saveStats();
    }
}

// 다음 퍼즐
function nextPuzzle() {
    document.getElementById('completeModal').classList.remove('active');
    showScreen('mainScreen');
}

// 색종이 효과
function createConfetti() {
    const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#ef4444'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.style.borderRadius = '50%';
            confetti.style.zIndex = '9999';
            confetti.style.pointerEvents = 'none';
            
            document.body.appendChild(confetti);
            
            const duration = 2000 + Math.random() * 1000;
            const rotation = Math.random() * 360;
            const xMovement = (Math.random() - 0.5) * 200;
            
            confetti.animate([
                { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: 1 },
                { transform: `translateY(${window.innerHeight}px) translateX(${xMovement}px) rotate(${rotation}deg)`, opacity: 0 }
            ], {
                duration: duration,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            }).onfinish = () => confetti.remove();
        }, i * 30);
    }
}

// 페이드아웃 애니메이션 CSS 추가
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        to { opacity: 0; transform: translate(-50%, -50%) scale(1.5); }
    }
`;
document.head.appendChild(style);

// 초기화
loadStats();

// 서비스 워커 등록 (PWA)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('service-worker.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed'));
    });
}

