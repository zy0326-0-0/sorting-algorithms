document.addEventListener('DOMContentLoaded', () => { // 等 HTML 全部載入、DOM 建立完成後，才執行裡面的程式（避免抓不到元素）
    // =========================================================
    // 1. 取得 DOM 元素
    // =========================================================
    const content = document.querySelector('.workspace'); // 主要內容 <main class="workspace">（用來讓使用者按住拖曳）
    const page = document.scrollingElement || document.documentElement; // 整個網頁的捲動元素（現代瀏覽器是 <html>）；自動捲動捲的是整個網頁，所以粉紫色背景會一起動

    // =========================================================
    // 2. 設定值（想調整手感時改這裡就好）
    // =========================================================
    const SCROLL_SPEED = 36; // 自動捲動的速度：每秒往下捲 36px（數字越大捲越快）
    const START_DELAY = 1500; // 網頁打開後先等 1500 毫秒（1.5 秒）才開始捲，讓使用者先看清楚最上面的標題
    const RESUME_DELAY = 1000; // 使用者停止操作後，等 1000 毫秒（1 秒）再自動繼續捲動
    const DRAG_THRESHOLD = 4; // 滑鼠按下後至少移動 4px 才算「拖曳」，避免單純點擊連結也被當成拖曳

    // =========================================================
    // 3. 狀態變數
    // =========================================================
    let autoScroll = true; // 要不要自動捲動（系統設定「減少動態效果」時會改成 false）
    let isUserControlling = true; // 使用者「現在是不是正在自己捲」；一開始先設成 true，等 START_DELAY 過了才開始自動捲
    let position = 0; // 目前捲到的位置（用小數記錄，因為瀏覽器的捲動位置可能會把小數捨去，慢慢捲時會卡住不動）
    let lastSetTop = 0; // 程式最後一次捲動完後，瀏覽器實際停在的位置（用來分辨「是程式捲的」還是「使用者捲的」）
    let lastTime = null; // 上一格動畫的時間戳記（毫秒），用來算出兩格之間經過多久
    let resumeTimerId = null; // 「幾秒後自動繼續」的計時器編號（之後要用它來取消計時器）
    let drag = null; // 拖曳中的資訊（沒有在拖曳時是 null）
    let justDragged = false; // 剛剛是不是拖曳過（拖曳放開時瀏覽器會觸發 click，要用它擋掉，避免不小心點到連結）

    // =========================================================
    // 4. 小工具函式
    // =========================================================

    // 整個網頁最多能往下捲多少 px（網頁總高度 − 視窗看得到的高度）
    function getMaxScroll() {
        return Math.max(0, page.scrollHeight - window.innerHeight); // 用 Math.max 確保不會變成負數（網頁比視窗短的時候）
    }

    // 由程式把整個網頁捲到指定位置
    function scrollToPosition(top) {
        position = top; // 記住小數位置
        window.scrollTo(0, top); // 真的去捲動網頁（X 軸 0，Y 軸 top）
        lastSetTop = window.scrollY; // 讀回瀏覽器實際停在的位置（可能被捨去小數），之後拿來比對
    }

    // =========================================================
    // 5. 自動捲動（requestAnimationFrame 迴圈）
    // =========================================================
    // requestAnimationFrame 會在瀏覽器每次重畫畫面前（通常每秒 60 次）呼叫 frame，並傳入目前時間
    function frame(time) {
        if (lastTime === null) { // 第一格還沒有上一格的時間
            lastTime = time; // 先記下來
        }
        const dt = Math.min(0.1, (time - lastTime) / 1000); // 距離上一格經過幾秒；最多算 0.1 秒，避免切到別的分頁再回來時一次跳一大段
        lastTime = time; // 更新上一格的時間

        if (autoScroll && !isUserControlling) { // 要自動捲動，而且使用者現在沒有自己在捲
            const max = getMaxScroll(); // 最多能捲多少
            if (position < max) { // 還沒捲到最底才需要捲（到底之後就停在那裡）
                scrollToPosition(Math.min(max, position + SCROLL_SPEED * dt)); // 新位置 = 舊位置 + 每秒速度 × 經過秒數（不能超過最底）
            }
        }

        requestAnimationFrame(frame); // 預約下一格，讓迴圈一直跑下去
    }

    // =========================================================
    // 6. 手動控制：使用者一動手，就先讓自動捲動讓位，停手 1 秒後再接回來
    // =========================================================
    function takeControl() {
        isUserControlling = true; // 標記成「使用者正在自己捲」，frame() 就不會去搶捲動位置
        clearTimeout(resumeTimerId); // 每次使用者有動作就把計時器重新計算（一直滾就一直不會恢復）
        resumeTimerId = setTimeout(releaseControl, RESUME_DELAY); // 1 秒後呼叫 releaseControl 把控制權交回自動捲動
    }

    function releaseControl() {
        if (drag && drag.moved) { // 滑鼠還按著在拖曳（只是超過 1 秒沒有移動）
            resumeTimerId = setTimeout(releaseControl, RESUME_DELAY); // 先不要恢復，再等 1 秒
            return; // 結束這次呼叫
        }
        isUserControlling = false; // 取消手動控制
        position = window.scrollY; // 從使用者停下來的位置接著捲（不會跳回原本的位置）
    }

    // =========================================================
    // 7. 事件監聽
    // =========================================================

    // 滾輪、觸控、鍵盤：一開始操作就立刻讓自動捲動讓位（不等 scroll 事件，避免和瀏覽器的平滑捲動搶位置）
    window.addEventListener('wheel', takeControl, { passive: true }); // 滑鼠滾輪；passive: true 表示我們不會阻止預設捲動，瀏覽器可以捲得更順
    window.addEventListener('touchstart', takeControl, { passive: true }); // 手機、平板用手指滑
    window.addEventListener('keydown', (event) => { // 鍵盤
        const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']; // 會讓網頁捲動的按鍵（' ' 是空白鍵）
        if (keys.includes(event.key)) { // 按下的是會捲動的鍵
            takeControl(); // 讓自動捲動讓位
        }
    });

    // 捲動事件：程式捲的和使用者捲的都會觸發，所以要分辨
    window.addEventListener('scroll', () => {
        if (Math.abs(window.scrollY - lastSetTop) > 1) { // 目前位置和「程式最後設定的位置」差超過 1px，代表是使用者捲的（例如拖右側捲軸）
            position = window.scrollY; // 同步小數位置
            lastSetTop = window.scrollY; // 同步比對基準
            takeControl(); // 讓自動捲動讓位
        }
    });

    // 在內容區按住滑鼠上下拖曳來捲動整個網頁（只處理滑鼠；手機用手指滑時瀏覽器本來就會捲）
    content.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) { // 不是滑鼠，或不是按左鍵
            return; // 不處理
        }
        drag = { // 記錄拖曳開始時的資訊
            id: event.pointerId, // 這次按下的指標編號（用來確認之後的移動是同一個滑鼠）
            startY: event.clientY, // 按下時滑鼠的 Y 座標
            startTop: window.scrollY, // 按下時網頁的捲動位置
            moved: false // 還沒移動超過門檻，先不算拖曳
        };
    });

    content.addEventListener('pointermove', (event) => {
        if (!drag || event.pointerId !== drag.id) { // 沒有在拖曳，或不是同一個指標
            return; // 不處理
        }
        const dy = event.clientY - drag.startY; // 滑鼠上下移動了多少 px（往下為正）
        if (!drag.moved) { // 還沒正式開始拖曳
            if (Math.abs(dy) < DRAG_THRESHOLD) { // 移動距離還不到門檻
                return; // 可能只是想點連結，先不動
            }
            drag.moved = true; // 超過門檻，正式算拖曳
            content.setPointerCapture(drag.id); // 「捕捉」滑鼠：就算拖到內容區外面，也會繼續收到移動事件
            content.classList.add('is-dragging'); // 加上 class：游標變成握緊的手、禁止反白文字
            window.getSelection().removeAllRanges(); // 清掉按下時可能已經開始的文字反白
        }
        takeControl(); // 讓自動捲動讓位（每次移動都重新計算 1 秒）
        scrollToPosition(Math.max(0, Math.min(getMaxScroll(), drag.startTop - dy))); // 滑鼠往下拖，內容就往下移，所以捲動位置是「起點 − 移動量」；限制在 0～最底之間
    });

    // 放開滑鼠（或拖曳被系統中斷）時結束拖曳
    function endDrag(event) {
        if (!drag || event.pointerId !== drag.id) { // 沒有在拖曳，或不是同一個指標
            return; // 不處理
        }
        if (drag.moved) { // 剛剛真的有拖曳
            justDragged = true; // 記下來，等一下的 click 要擋掉
            content.classList.remove('is-dragging'); // 恢復游標與文字反白
            drag = null; // 先清掉拖曳資訊，下一行的計時結束時才不會以為還在拖
            takeControl(); // 從放開的這一刻重新計算 1 秒
            return; // 結束
        }
        drag = null; // 只是單純點一下，清掉拖曳資訊就好
    }
    content.addEventListener('pointerup', endDrag); // 放開滑鼠
    content.addEventListener('pointercancel', endDrag); // 拖曳被系統中斷（例如切換視窗）

    // 拖曳放開後瀏覽器會補一個 click：如果剛好放在連結上，會不小心打開連結，所以在「捕捉階段」先攔下來
    content.addEventListener('click', (event) => {
        if (justDragged) { // 剛剛是拖曳，不是真的想點
            event.preventDefault(); // 取消預設動作（不打開連結）
            event.stopPropagation(); // 不再往下傳
            justDragged = false; // 重設
        }
    }, true); // 第三個參數 true 表示在「捕捉階段」處理，比連結本身更早收到事件

    // =========================================================
    // 8. 網頁載入完成後初始化
    // =========================================================
    // 使用者在系統設定裡開了「減少動態效果」（有些人看到畫面一直動會頭暈），就不要自動捲動，讓使用者自己捲
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { // 系統要求減少動畫
        autoScroll = false; // 關掉自動捲動
    }

    if ('scrollRestoration' in history) { // 瀏覽器支援「重新整理時要不要記住捲動位置」的設定
        history.scrollRestoration = 'manual'; // 改成不要記住，每次打開都從最上面開始
    }
    scrollToPosition(0); // 從網頁最上面開始
    resumeTimerId = setTimeout(releaseControl, START_DELAY); // 等 1.5 秒後才開始自動捲動
    requestAnimationFrame(frame); // 啟動自動捲動迴圈
});