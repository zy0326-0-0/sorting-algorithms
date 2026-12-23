// 1. 抓取網頁上所有貼有 .algo-button 標籤的按鈕
const buttons = document.querySelectorAll('.algo-button'); // querySelectorAll 會回傳所有符合的元素（7 顆演算法按鈕）

// 2. 紫羅蘭與長條圖配色庫
const colors = ['#6D28D9', '#8B5CF6', '#A78BFA', '#C4B5FD', '#3B82F6', '#F59E0B']; // 小方塊隨機挑的 6 種顏色：深紫、紫、淺紫、極淺紫、藍、琥珀黃

// 3. 全域共享狀態
let bottomPileHeights = {};   // 記錄螢幕底部每一小格（每 12px）的堆積高度
let activeSquares = [];       // 全域倉庫：存放畫面上所有還沒徹底消失的方塊
let startFadeTimer = null;    // 【計時器 A】離開按鈕後 0.5 秒啟動淡出的計時器
let destroyTimer = null;      // 【計時器 B】淡出開始後 2.5 秒徹底刪除元素的計時器

// 4. 對每顆按鈕綁定事件
buttons.forEach(btn => { // 對每一顆按鈕（btn）各自做一次下面的設定
    let spawnTimer = null; // 這顆按鈕「持續噴射」的計時器編號（setInterval 回傳的），停止噴射時要用它

    // 每次噴出 3 顆方塊
    const spawnBurst = () => { // 箭頭函式：呼叫一次就噴出一小波方塊
        for (let i = 0; i < 3; i++) { // 重複 3 次
            spawnOneSquare(btn); // 從這顆按鈕旁邊製造一顆小方塊
        }
    };

    // 【滑鼠移入任何一顆按鈕】
    btn.addEventListener('mouseenter', () => { // mouseenter：滑鼠游標移進按鈕的範圍時觸發
        // 關鍵 1：立刻取消「0.5 秒後開始淡出」與「2.5 秒後徹底刪除」的兩個計時器！
        clearTimeout(startFadeTimer); // 取消【計時器 A】：不要開始淡出
        clearTimeout(destroyTimer); // 取消【計時器 B】：不要刪除方塊

        // 關鍵 2：如果方塊正處於「慢慢消失到一半」的狀態，立刻把它們救回來！
        activeSquares.forEach(sq => { // 檢查畫面上每一顆方塊
            if (sq.classList.contains('fade-out')) { // 這顆方塊正在淡出
                sq.classList.remove('fade-out'); // 移除淡出標籤，不透明度會立刻回升到 1
                // 恢復原本落地時的旋轉角度（若有紀錄的話）
                if (sq.dataset.landedRotation) { // dataset 會讀取元素上的 data-landed-rotation 屬性（落地時 JS 寫上去的）
                    sq.style.transform = `rotate(${sq.dataset.landedRotation}deg)`; // 轉回落地時的角度
                }
            }
        });

        // 開始從目前這顆按鈕持續噴射新方塊
        spawnBurst(); // 先立刻噴一波，不用等第一次計時
        spawnTimer = setInterval(spawnBurst, 55); // 之後每 55 毫秒噴一波，直到滑鼠離開
    });

    // 【滑鼠移出這顆按鈕】
    btn.addEventListener('mouseleave', () => { // mouseleave：滑鼠游標離開按鈕的範圍時觸發
        clearInterval(spawnTimer); // 停止噴射新方塊

        // 先清除舊計時器，再重新啟動「0.5 秒 (500ms) 後開始慢慢消失」的倒數
        clearTimeout(startFadeTimer); // 清除舊的【計時器 A】，避免同時有兩個在倒數
        clearTimeout(destroyTimer); // 清除舊的【計時器 B】

        startFadeTimer = setTimeout(() => { // 重新啟動【計時器 A】
            startFadingSquares(); // 時間到：讓所有方塊開始淡出
        }, 500); // 等 500 毫秒（0.5 秒）
    });

    // 【點擊按鈕】播放全螢幕放大轉場動畫
    btn.addEventListener('click', (e) => { // e 是點擊事件的資訊（例如有沒有按著 Ctrl）
        // 按著 Ctrl／⌘／Shift 點擊（想在新分頁或新視窗開啟）時，不播放轉場動畫，交給瀏覽器照平常的方式開啟連結
        if (e.ctrlKey || e.metaKey || e.shiftKey) return; // ctrlKey：Windows 的 Ctrl；metaKey：Mac 的 ⌘；shiftKey：Shift

        e.preventDefault(); // 取消連結的預設動作（先不要馬上換頁，等轉場動畫播完）
        clearInterval(spawnTimer); // 停止噴射新方塊
        clearTimeout(startFadeTimer); // 取消【計時器 A】
        clearTimeout(destroyTimer); // 取消【計時器 B】

        const targetUrl = btn.getAttribute('href'); // 讀取按鈕要前往的網址（例如 1_bubble.html）
        btn.classList.add('expanding'); // 加上 expanding，CSS 就會開始播放全螢幕放大動畫

        setTimeout(() => { // 等動畫快播完再換頁
            window.location.href = targetUrl; // 前往目標頁面
        }, 520); // 等 520 毫秒（CSS 動畫是 0.55 秒，快結束時就換頁）
    });
});

// 5. 離開按鈕超過 0.5 秒時觸發：讓所有方塊進入「歷時 2.5 秒慢慢消失」的狀態
function startFadingSquares() {
    // 幫所有還在場上的方塊貼上 .fade-out，觸發 CSS 的 2.5 秒漸變消失
    activeSquares.forEach(sq => { // 每一顆方塊
        sq.classList.add('fade-out'); // 加上 fade-out，CSS 會把不透明度慢慢降到 0
    });

    // 啟動【計時器 B】：再過 2.5 秒（2500ms）等它們完全透明後，才真正清空倉庫與高度紀錄
    destroyTimer = setTimeout(() => { // 2.5 秒後執行
        bottomPileHeights = {}; // 清空底部堆積高度（之後的方塊重新從地板開始堆）
        activeSquares.forEach(sq => sq.remove()); // 把每一顆方塊從網頁上移除
        activeSquares = []; // 清空倉庫
    }, 2500); // 等 2500 毫秒（2.5 秒），和 CSS 的淡出時間相同
}

// 6. 製造單顆小方塊：從上下左右外圍往四面八方噴射，撞牆後受重力掉落堆積
function spawnOneSquare(btn) { // btn：從哪一顆按鈕噴出來
    const sq = document.createElement('span'); // 建立一個 <span> 當作小方塊
    sq.classList.add('falling-square'); // 加上 falling-square，套用 CSS 的方塊樣式

    const size = Math.random() * 6 + 8; // 方塊大小：8～14px 之間隨機
    sq.style.width = `${size}px`; // 設定寬度
    sq.style.height = `${size}px`; // 設定高度（和寬度一樣，所以是正方形）
    sq.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)]; // 從配色庫隨機挑一個顏色

    const rect = btn.getBoundingClientRect(); // 取得按鈕在畫面上的位置和大小（left、top、right、bottom、width、height）
    const centerX = rect.left + rect.width / 2; // 按鈕中心點的 X 座標
    const centerY = rect.top + rect.height / 2; // 按鈕中心點的 Y 座標

    let x, y; // 方塊一開始的位置
    const side = Math.floor(Math.random() * 4); // 隨機決定從按鈕的哪一邊噴出：0 上、1 右、2 下、3 左

    if (side === 0) { // 從上邊噴出
        x = rect.left + Math.random() * rect.width; // 上邊的任意位置
        y = rect.top - size - 6; // 按鈕上緣再往上 6px（還要扣掉方塊自己的大小）
    } else if (side === 1) { // 從右邊噴出
        x = rect.right + 6; // 按鈕右緣再往右 6px
        y = rect.top + Math.random() * rect.height; // 右邊的任意高度
    } else if (side === 2) { // 從下邊噴出
        x = rect.left + Math.random() * rect.width; // 下邊的任意位置
        y = rect.bottom + 6; // 按鈕下緣再往下 6px
    } else { // 從左邊噴出
        x = rect.left - size - 6; // 按鈕左緣再往左 6px（扣掉方塊自己的大小）
        y = rect.top + Math.random() * rect.height; // 左邊的任意高度
    }

    const angle = Math.atan2(y + size / 2 - centerY, x + size / 2 - centerX); // 從按鈕中心指向方塊中心的角度（atan2 用 Y、X 的差算出角度），方塊會往這個方向飛出去
    const launchSpeed = Math.random() * 12 + 12; // 發射速度：12～24 之間隨機

    let vx = Math.cos(angle) * launchSpeed; // 水平速度（cos 取角度的水平分量）
    let vy = Math.sin(angle) * launchSpeed; // 垂直速度（sin 取角度的垂直分量，往下為正）

    const gravity = 0.45; // 重力：每一格垂直速度加 0.45（往下拉）
    const airDrag = 0.985; // 空氣阻力：每一格速度乘 0.985（慢慢變慢）
    let rotation = Math.random() * 360; // 一開始的旋轉角度：0～360 度隨機
    const rotSpeed = (Math.random() - 0.5) * 14; // 旋轉速度：每一格轉 -7～7 度（正負代表順時針或逆時針）

    sq.style.left = `${x}px`; // 設定一開始的水平位置
    sq.style.top = `${y}px`; // 設定一開始的垂直位置
    document.body.appendChild(sq); // 把方塊放進網頁
    activeSquares.push(sq); // 放進全域倉庫，之後淡出、刪除時才找得到

    function updatePhysics() { // 每一格畫面更新一次方塊的位置（物理模擬）
        // 方塊已經從網頁上移除（淡出結束被清掉）就停止這個迴圈，不再預約下一格，避免背景一直空轉耗效能
        if (!sq.isConnected) return; // isConnected：元素還在網頁（DOM）裡是 true，被 remove() 之後變成 false

        // 如果已經進入淡出階段就暫停物理計算；但若使用者半途滑回按鈕取消了 fade-out，會繼續完成掉落！
        if (sq.classList.contains('fade-out')) { // 正在淡出
            requestAnimationFrame(updatePhysics); // 下一格再檢查一次（位置不動）
            return; // 這一格不計算移動
        }

        vx *= airDrag; // 水平速度受空氣阻力影響，慢慢變小
        vy = vy * airDrag + gravity; // 垂直速度受空氣阻力影響，再加上重力（越掉越快）

        x += vx; // 依水平速度移動
        y += vy; // 依垂直速度移動
        rotation += rotSpeed; // 依旋轉速度轉動

        // 左邊界碰撞
        if (x <= 0) { // 碰到螢幕左邊
            x = 0; // 不能超出左邊
            vx = -vx * 0.35; // 水平速度反向，並只剩 35%（像撞牆後彈回來）
        }
        // 右邊界碰撞
        else if (x + size >= window.innerWidth) { // 碰到螢幕右邊（方塊右緣超過視窗寬度）
            x = window.innerWidth - size; // 不能超出右邊
            vx = -vx * 0.35; // 水平速度反向，並只剩 35%
        }

        // 頂端天花板碰撞
        if (y <= 0) { // 碰到螢幕上緣
            y = 0; // 不能超出上方
            vy = Math.abs(vy) * 0.3; // 垂直速度改成往下，並只剩 30%（Math.abs 取絕對值，確保是正數＝往下）
        }

        // 底部堆積判定
        const gridColumn = Math.max(0, Math.floor(x / 12)); // 方塊在螢幕底部的第幾格（每 12px 一格），最小是第 0 格
        const currentStackHeight = bottomPileHeights[gridColumn] || 0; // 這一格目前已經堆了多高（還沒堆過就是 0）
        const floorY = window.innerHeight - size - currentStackHeight; // 這一格的「地板」位置：螢幕底部往上扣掉方塊大小和已堆的高度

        if (y >= floorY) { // 掉到地板（或已經堆起來的方塊上面）
            y = floorY; // 停在地板上
            const finalRot = Math.round(rotation / 90) * 90; // 落地角度取最接近的 90 度倍數，方塊才會平平地躺著
            sq.dataset.landedRotation = finalRot; // 記住落地角度，方便淡出中斷時恢復原狀
            sq.style.left = `${x}px`; // 更新最後的水平位置
            sq.style.top = `${y}px`; // 更新最後的垂直位置
            sq.style.transform = `rotate(${finalRot}deg)`; // 轉成落地角度

            if (currentStackHeight < 150) { // 這一格堆得還不到 150px
                bottomPileHeights[gridColumn] = currentStackHeight + size * 0.75; // 堆積高度增加（乘 0.75 讓方塊稍微疊在一起，看起來比較自然）
            }
            return; // 落地後就不再預約下一格，這顆方塊的物理模擬結束
        }

        sq.style.left = `${x}px`; // 更新水平位置
        sq.style.top = `${y}px`; // 更新垂直位置
        sq.style.transform = `rotate(${rotation}deg)`; // 更新旋轉角度
        requestAnimationFrame(updatePhysics); // 預約下一格繼續計算
    }

    requestAnimationFrame(updatePhysics); // 啟動這顆方塊的物理模擬（瀏覽器下次重畫畫面前會呼叫 updatePhysics）
}

// 7. 保險機制：從分頁按「上一頁」返回首頁時，恢復按鈕原貌
window.addEventListener('pageshow', () => { // pageshow：網頁顯示時觸發（包含按「上一頁」從瀏覽器快取回來的時候）
    buttons.forEach(btn => btn.classList.remove('expanding')); // 拿掉每顆按鈕的 expanding，按鈕恢復原本大小
});