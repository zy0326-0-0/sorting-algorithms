// 1. 抓取網頁上所有貼有 .algo-button 標籤的按鈕
const buttons = document.querySelectorAll('.algo-button');

// 2. 紫羅蘭與長條圖配色庫
const colors = ['#6D28D9', '#8B5CF6', '#A78BFA', '#C4B5FD', '#3B82F6', '#F59E0B'];

// 3. 全域共享狀態
let bottomPileHeights = {};   // 記錄螢幕底部每一小格（每 12px）的堆積高度
let activeSquares = [];       // 全域倉庫：存放畫面上所有還沒徹底消失的方塊
let startFadeTimer = null;    // 【計時器 A】離開按鈕後 0.5 秒啟動淡出的計時器
let destroyTimer = null;      // 【計時器 B】淡出開始後 2.5 秒徹底刪除元素的計時器

// 4. 對每顆按鈕綁定事件
buttons.forEach(btn => {
    let spawnTimer = null;

    // 每次噴出 3 顆方塊
    const spawnBurst = () => {
        for (let i = 0; i < 3; i++) {
            spawnOneSquare(btn);
        }
    };

    // 【滑鼠移入任何一顆按鈕】
    btn.addEventListener('mouseenter', () => {
        // 關鍵 1：立刻取消「0.5 秒後開始淡出」與「2.5 秒後徹底刪除」的兩個計時器！
        clearTimeout(startFadeTimer);
        clearTimeout(destroyTimer);

        // 關鍵 2：如果方塊正處於「慢慢消失到一半」的狀態，立刻把它們救回來！
        activeSquares.forEach(sq => {
            if (sq.classList.contains('fade-out')) {
                sq.classList.remove('fade-out'); // 移除淡出標籤，不透明度會立刻回升到 1
                // 恢復原本落地時的旋轉角度（若有紀錄的話）
                if (sq.dataset.landedRotation) {
                    sq.style.transform = `rotate(${sq.dataset.landedRotation}deg)`;
                }
            }
        });

        // 開始從目前這顆按鈕持續噴射新方塊
        spawnBurst();
        spawnTimer = setInterval(spawnBurst, 55);
    });

    // 【滑鼠移出這顆按鈕】
    btn.addEventListener('mouseleave', () => {
        clearInterval(spawnTimer); // 停止噴射新方塊

        // 先清除舊計時器，再重新啟動「0.5 秒 (500ms) 後開始慢慢消失」的倒數
        clearTimeout(startFadeTimer);
        clearTimeout(destroyTimer);

        startFadeTimer = setTimeout(() => {
            startFadingSquares();
        }, 500);
    });

    // 【點擊按鈕】播放全螢幕放大轉場動畫
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        clearInterval(spawnTimer);
        clearTimeout(startFadeTimer);
        clearTimeout(destroyTimer);

        const targetUrl = btn.getAttribute('href');
        btn.classList.add('expanding');

        setTimeout(() => {
            window.location.href = targetUrl;
        }, 520);
    });
});

// 5. 離開按鈕超過 0.5 秒時觸發：讓所有方塊進入「歷時 2.5 秒慢慢消失」的狀態
function startFadingSquares() {
    // 幫所有還在場上的方塊貼上 .fade-out，觸發 CSS 的 2.5 秒漸變消失
    activeSquares.forEach(sq => {
        sq.classList.add('fade-out');
    });

    // 啟動【計時器 B】：再過 2.5 秒（2500ms）等它們完全透明後，才真正清空倉庫與高度紀錄
    destroyTimer = setTimeout(() => {
        bottomPileHeights = {};
        activeSquares.forEach(sq => sq.remove());
        activeSquares = [];
    }, 2500);
}

// 6. 製造單顆小方塊：從上下左右外圍往四面八方噴射，撞牆後受重力掉落堆積
function spawnOneSquare(btn) {
    const sq = document.createElement('span');
    sq.classList.add('falling-square');

    const size = Math.random() * 6 + 8;
    sq.style.width = `${size}px`;
    sq.style.height = `${size}px`;
    sq.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

    const rect = btn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let x, y;
    const side = Math.floor(Math.random() * 4);

    if (side === 0) {
        x = rect.left + Math.random() * rect.width;
        y = rect.top - size - 6;
    } else if (side === 1) {
        x = rect.right + 6;
        y = rect.top + Math.random() * rect.height;
    } else if (side === 2) {
        x = rect.left + Math.random() * rect.width;
        y = rect.bottom + 6;
    } else {
        x = rect.left - size - 6;
        y = rect.top + Math.random() * rect.height;
    }

    const angle = Math.atan2(y + size / 2 - centerY, x + size / 2 - centerX);
    const launchSpeed = Math.random() * 12 + 12;

    let vx = Math.cos(angle) * launchSpeed;
    let vy = Math.sin(angle) * launchSpeed;

    const gravity = 0.45;
    const airDrag = 0.985;
    let rotation = Math.random() * 360;
    const rotSpeed = (Math.random() - 0.5) * 14;

    sq.style.left = `${x}px`;
    sq.style.top = `${y}px`;
    document.body.appendChild(sq);
    activeSquares.push(sq);

    function updatePhysics() {
        // 如果已經進入淡出階段就暫停物理計算；但若使用者半途滑回按鈕取消了 fade-out，會繼續完成掉落！
        if (sq.classList.contains('fade-out')) {
            requestAnimationFrame(updatePhysics);
            return;
        }

        vx *= airDrag;
        vy = vy * airDrag + gravity;

        x += vx;
        y += vy;
        rotation += rotSpeed;

        // 左邊界碰撞
        if (x <= 0) {
            x = 0;
            vx = -vx * 0.35;
        }
        // 右邊界碰撞
        else if (x + size >= window.innerWidth) {
            x = window.innerWidth - size;
            vx = -vx * 0.35;
        }

        // 頂端天花板碰撞
        if (y <= 0) {
            y = 0;
            vy = Math.abs(vy) * 0.3;
        }

        // 底部堆積判定
        const gridColumn = Math.max(0, Math.floor(x / 12));
        const currentStackHeight = bottomPileHeights[gridColumn] || 0;
        const floorY = window.innerHeight - size - currentStackHeight;

        if (y >= floorY) {
            y = floorY;
            const finalRot = Math.round(rotation / 90) * 90;
            sq.dataset.landedRotation = finalRot; // 記住落地角度，方便淡出中斷時恢復原狀
            sq.style.left = `${x}px`;
            sq.style.top = `${y}px`;
            sq.style.transform = `rotate(${finalRot}deg)`;

            if (currentStackHeight < 150) {
                bottomPileHeights[gridColumn] = currentStackHeight + size * 0.75;
            }
            return;
        }

        sq.style.left = `${x}px`;
        sq.style.top = `${y}px`;
        sq.style.transform = `rotate(${rotation}deg)`;
        requestAnimationFrame(updatePhysics);
    }

    requestAnimationFrame(updatePhysics);
}

// 7. 保險機制：從分頁按「上一頁」返回首頁時，恢復按鈕原貌
window.addEventListener('pageshow', () => {
    buttons.forEach(btn => btn.classList.remove('expanding'));
});