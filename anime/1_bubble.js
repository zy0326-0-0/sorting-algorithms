document.addEventListener('DOMContentLoaded', () => { // 等 HTML 全部載入、DOM 建立完成後，才執行裡面的程式（避免抓不到元素）
    // =========================================================
    // 1. 取得 DOM 元素
    // =========================================================
    const countSlider = document.getElementById('animation-count'); // 「資料筆數」滑桿
    const countValue = document.getElementById('count-value'); // 滑桿旁邊顯示目前筆數的 <output>
    const speedSlider = document.getElementById('animation-speed'); // 「播放速度」滑桿
    const speedValue = document.getElementById('speed-value'); // 滑桿旁邊顯示目前速度的 <output>

    const btnReset = document.getElementById('button-reset'); // 愛心刷新按鈕：重新產生隨機資料
    const btnRestart = document.getElementById('button-restart'); // 「重播」按鈕：同一組資料從頭播放
    const btnPrev = document.getElementById('button-prev'); // 「上一步」按鈕
    const btnPlay = document.getElementById('button-play'); // 「開始／暫停」按鈕
    const btnNext = document.getElementById('button-next'); // 「下一步」按鈕

    const compareCountEl = document.getElementById('compare-count'); // 顯示「比較」次數的 <strong>
    const changeCountEl = document.getElementById('change-count'); // 顯示「交換」次數的 <strong>
    const barsContainer = document.getElementById('bars'); // 放所有長條的畫布容器

    const btnPython = document.getElementById('python-button'); // 切換成 Python 程式碼的按鈕
    const btnJava = document.getElementById('java-button'); // 切換成 Java 程式碼的按鈕
    const btnC = document.getElementById('c-button'); // 切換成 C 程式碼的按鈕
    const codeDisplay = document.getElementById('code-display'); // 顯示程式碼的 <code>
    const codeSayText = document.getElementById('code-say-text'); // 右下角顯示白話解說的 <p>

    // =========================================================
    // 2. 三種語言程式碼範本
    //    lines：程式碼的每一行（索引從 0 開始，每種語言行數可以不同）
    //    marks：「步驟名稱」對應「要高亮的行索引」（可以同時高亮多行）
    //      init    = 剛產生資料（第 0 步）
    //      compare = 比較相鄰兩個元素
    //      swap    = 交換並標記 swapped
    //      check   = 一輪結束後檢查 swapped
    //      exit    = 整輪都沒交換，提前結束（break）
    //      done    = 排序全部完成
    //    用名稱取代寫死的行號，之後增減程式碼行數時，只要改 marks 即可，不會錯位
    // =========================================================
    const codeTemplates = { // 三種語言的程式碼與高亮對照表，key 是語言名稱（python / java / c）
        python: { // Python 版本
            lines: [ // 每個字串是畫面上的一行程式碼（前面的空格就是縮排，會原樣顯示）
                'def bubble_sort(arr):',                       // 0：定義氣泡排序函式，參數 arr 是要排序的串列
                '    n = len(arr)',                            // 1：取得資料筆數 n
                '    for i in range(n - 1):',                  // 2：外層迴圈，最多跑 n-1 輪，每輪把一個最大值推到最右邊
                '        swapped = False',                     // 3：每一輪開始前，先記錄「這輪還沒交換過」
                '        for j in range(n - i - 1):',          // 4：內層迴圈，右邊 i 個已經歸位，所以只比到 n-i-1
                '            if arr[j] > arr[j + 1]:',         // 5：比較相鄰兩個元素，左邊比較大代表順序錯了
                '                arr[j], arr[j + 1] = arr[j + 1], arr[j]', // 6：Python 可以一行交換兩個元素
                '                swapped = True',              // 7：記下這一輪有發生交換
                '        if not swapped:',                     // 8：一輪結束後，檢查有沒有交換過
                '            break',                           // 9：整輪都沒交換，代表已經排好，提前結束
                '    return arr'                               // 10：回傳排好的串列
            ],
            // swap 同時高亮「交換」與「swapped = True」兩行；exit 同時高亮「if not swapped」與「break」兩行
            marks: { init: [1], compare: [5], swap: [6, 7], check: [8], exit: [8, 9], done: [10] } // 步驟名稱 → 要高亮的行索引
        },
        java: { // Java 版本
            lines: [ // 每個字串是畫面上的一行程式碼
                'void bubbleSort(int[] arr) {',                // 0：定義氣泡排序方法，直接修改傳進來的陣列，不回傳值
                '    int n = arr.length;',                     // 1：取得陣列長度 n
                '    for (int i = 0; i < n - 1; i++) {',       // 2：外層迴圈，最多跑 n-1 輪
                '        boolean swapped = false;',            // 3：每一輪開始前，先記錄「這輪還沒交換過」
                '        for (int j = 0; j < n - i - 1; j++) {', // 4：內層迴圈，只比到還沒歸位的範圍
                '            if (arr[j] > arr[j + 1]) {',      // 5：比較相鄰兩個元素
                '                int temp = arr[j];',          // 6：Java 沒有一行交換的寫法，先用 temp 暫存 arr[j]
                '                arr[j] = arr[j + 1];',        // 7：把右邊的值搬到左邊
                '                arr[j + 1] = temp;',          // 8：把暫存的值放到右邊，完成交換
                '                swapped = true;',             // 9：記下這一輪有發生交換
                '            }',                               // 10：if 結束
                '        }',                                   // 11：內層 for 迴圈結束
                '        if (!swapped) {',                     // 12：一輪結束後，檢查有沒有交換過
                '            break;',                          // 13：整輪都沒交換，提前結束
                '        }',                                   // 14：if 結束
                '    }',                                       // 15：外層 for 迴圈結束
                '}'                                            // 16：方法結束
            ],
            // Java 的交換要用 temp 寫三行，所以 swap 要高亮 6～9 四行；done 高亮方法最後的大括號
            marks: { init: [1], compare: [5], swap: [6, 7, 8, 9], check: [12], exit: [12, 13], done: [16] } // 步驟名稱 → 要高亮的行索引
        },
        c: { // C 版本
            lines: [ // 每個字串是畫面上的一行程式碼
                'void bubbleSort(int arr[], int n) {',         // 0：定義氣泡排序函式，C 的陣列不知道自己的長度，所以要另外傳 n
                '    // n 為陣列元素總數',                       // 1：畫面上顯示的註解，說明 n 的意思
                '    for (int i = 0; i < n - 1; i++) {',       // 2：外層迴圈，最多跑 n-1 輪
                '        int swapped = 0;',                    // 3：C 沒有 bool 型別，用 0 代表「還沒交換過」
                '        for (int j = 0; j < n - i - 1; j++) {', // 4：內層迴圈，只比到還沒歸位的範圍
                '            if (arr[j] > arr[j + 1]) {',      // 5：比較相鄰兩個元素
                '                int temp = arr[j];',          // 6：先用 temp 暫存 arr[j]
                '                arr[j] = arr[j + 1];',        // 7：把右邊的值搬到左邊
                '                arr[j + 1] = temp;',          // 8：把暫存的值放到右邊，完成交換
                '                swapped = 1;',                // 9：用 1 代表「這輪有交換過」
                '            }',                               // 10：if 結束
                '        }',                                   // 11：內層 for 迴圈結束
                '        if (!swapped) {',                     // 12：一輪結束後，檢查有沒有交換過
                '            break;',                          // 13：整輪都沒交換，提前結束
                '        }',                                   // 14：if 結束
                '    }',                                       // 15：外層 for 迴圈結束
                '}'                                            // 16：函式結束
            ],
            // C 沒有 n = len(arr) 這種行，init 改高亮函式宣告那一行，而不是註解
            marks: { init: [0], compare: [5], swap: [6, 7, 8, 9], check: [12], exit: [12, 13], done: [16] } // 步驟名稱 → 要高亮的行索引（除了 init，其他和 Java 相同）
        }
    };

    // =========================================================
    // 3. 狀態變數
    // =========================================================
    let currentLang = 'python'; // 目前顯示的程式語言，預設是 Python
    let steps = []; // 儲存每一步動畫快照（steps[0] 即為當前初始排序）
    let currentStep = 0; // 目前所在的步驟索引
    let isPlaying = false; // 是否正在自動播放（true = 播放中、false = 暫停）
    let timerId = null; // setTimeout 回傳的計時器編號，暫停時要用它取消下一步
    let codeLineEls = []; // 目前語言每一行程式碼的 <span> 元素（建立一次，之後只切換高亮）

    // =========================================================
    // 4. 產生隨機陣列與氣泡排序完整步驟快照
    // =========================================================
    function generateRandomArray(size) { // 產生 size 筆「互不相同」的隨機數字，當作長條的高度（單位是 %）
        // 高度介於 10% ~ 98% 之間（共 89 種整數），視覺落差明顯；資料筆數最多 80 筆，所以一定挑得出互不相同的數字
        const pool = []; // 候選數字清單：10、11、12……98
        for (let v = 10; v <= 98; v++) { // v 從 10 跑到 98
            pool.push(v); // 每個整數放一個進候選清單
        }
        for (let i = 0; i < size; i++) { // 只洗前 size 格就好（Fisher–Yates 洗牌法）
            const j = i + Math.floor(Math.random() * (pool.length - i)); // 從還沒被選過的範圍 [i ~ 最後一格] 隨機挑一格
            [pool[i], pool[j]] = [pool[j], pool[i]]; // 解構賦值：把挑中的數字換到第 i 格，之後就不會再被挑到
        }
        return pool.slice(0, size); // 取前 size 個數字：每個都不一樣，所以不會有一樣高的長條
    }

    // 依照氣泡排序的流程跑一遍，把每一步的畫面狀態（長條顏色、程式碼高亮、解說文字）記錄下來
    // 回傳的步驟陣列會給「上一步、下一步、開始」使用，播放時只要照順序把每一步畫出來
    function recordBubbleSortSteps(initialArr) { // initialArr：剛產生的隨機陣列
        const recorded = []; // 用來存放每一步的快照
        const arr = [...initialArr]; // 展開運算子複製一份陣列，排序時才不會改到原本的資料（重播時還要用）
        const n = arr.length; // 資料筆數
        let compares = 0; // 累計比較次數
        let swaps = 0; // 累計交換次數

        // 記錄一步快照
        // sortedFrom：索引 >= sortedFrom 的長條都已排序完成（已排序區一定是右側連續的一段，
        //             所以只要記一個數字，不用每一步都複製一整個陣列，省下大量記憶體）
        // mark：這一步對應的步驟名稱，用來去 codeTemplates 查要高亮哪幾行
        const addStep = (mark, comparing, swapping, sortedFrom, desc) => { // 箭頭函式：把目前狀態包成一個物件存進 recorded
            recorded.push({ // 新增一筆快照
                array: [...arr], // 複製「這一刻」的陣列（不複製的話，之後排序會改到同一個陣列，每一步都會變成最後的結果）
                comparing, // 比較中的長條索引（藍色）
                swapping, // 正在交換的長條索引（紅色）
                sortedFrom, // 已排序完成的起點（綠色，從這個索引到最右邊）
                compares, // 到這一步為止的比較次數
                swaps, // 到這一步為止的交換次數
                mark, // 步驟名稱，用來查要高亮的程式碼行
                desc // 右下角的白話解說文字
            });
        };

        // 初始狀態（第 0 步），n 代表「還沒有任何長條完成」
        addStep('init', [], [], n, `已產生 ${n} 筆隨機資料，點擊「開始」或「下一步」執行氣泡排序！`); // 第 0 步：sortedFrom = n，沒有任何長條是綠色

        for (let i = 0; i < n - 1; i++) { // 對應程式碼的 for i in range(n - 1)：最多跑 n-1 輪
            let swapped = false; // 本輪是否發生過交換（對應程式碼裡的 swapped）

            for (let j = 0; j < n - i - 1; j++) { // 對應 for j in range(n - i - 1)：只比到還沒歸位的範圍
                // 步驟 A：比較相鄰兩個元素（本輪開始時，右側 i 個長條已歸位，所以 sortedFrom = n - i）
                compares++; // 比較次數 +1
                addStep('compare', [j, j + 1], [], n - i, // 記錄「比較」這一步：相鄰兩根塗成藍色
                    `第 ${i + 1} 輪：比較索引 [${j}] 與 [${j + 1}]（數值 ${arr[j]} 與 ${arr[j + 1]}）`); // 解說文字（i 從 0 開始，顯示時 +1 變成第 1 輪）

                // 步驟 B：若左邊大於右邊則交換
                if (arr[j] > arr[j + 1]) { // 對應 if arr[j] > arr[j + 1]：左邊比較大，順序錯了
                    [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]; // 解構賦值：一行完成兩個元素的交換
                    swaps++; // 交換次數 +1
                    swapped = true; // 對應 swapped = True：記下這一輪有交換
                    addStep('swap', [], [j, j + 1], n - i, // 記錄「交換」這一步：兩根塗成紅色
                        `因為 ${arr[j + 1]} > ${arr[j]}，將兩者交換位置，並記下本輪有發生交換（swapped）！`); // 解說文字（交換後 arr[j + 1] 是比較大的那個）
                }
            }

            // 步驟 C：一輪結束，檢查 swapped
            if (!swapped) { // 對應 if not swapped
                // 整輪都沒交換：代表資料已經排好，提前結束，剩下的長條全部標成完成（sortedFrom = 0）
                addStep('exit', [], [], 0, // 記錄「提前結束」這一步：全部塗成綠色
                    `第 ${i + 1} 輪沒有發生任何交換（swapped 仍為假），代表已排序完成，提前結束！`); // 解說文字
                break; // 對應 break：跳出外層迴圈，不再跑下一輪
            }

            // 有交換過：本輪最右側的最大值確定歸位（sortedFrom = n - i - 1）
            const isLastRound = i === n - 2; // 是不是最後一輪（i 最大到 n-2），用來決定解說文字
            addStep('check', [], [], n - i - 1, isLastRound // 記錄「一輪結束」這一步：綠色範圍往左多一根；用三元運算子選擇解說文字
                ? `第 ${i + 1} 輪結束：最大值已歸位，所有輪次都已跑完。` // 最後一輪的說法
                : `第 ${i + 1} 輪結束：本輪有發生交換（swapped 為真），最大值已歸位，繼續下一輪。`); // 一般輪次的說法
        }

        // 最後一步：所有長條都完成（第 0 個元素也自然完成排序）
        addStep('done', [], [], 0, `排序全部完成！共進行 ${compares} 次比較、${swaps} 次交換。`); // sortedFrom = 0：全部塗成綠色

        return recorded; // 回傳所有步驟
    }

    // =========================================================
    // 5. 畫面渲染函式（長條圖 + 程式碼行高亮 + 數據統計）
    //    長條與程式碼行都「只建立一次」，之後每一步只更新高度與 class。
    //    如果每一步都清空重建，新元素沒有「上一個狀態」，CSS 的 transition 永遠不會播放；
    //    重複使用同一批元素，長條高度與顏色變化才會有平滑過渡
    //    （過渡時間由 updateStepTime() 依播放速度調整：1 倍速 120ms，5 倍速約 26ms）。
    // =========================================================

    // 產生新資料時呼叫一次：建立指定數量的長條
    function buildBars(count) { // count：要建立幾根長條
        barsContainer.innerHTML = ''; // 先清空畫布裡舊的長條
        const fragment = document.createDocumentFragment(); // 建立一個「暫存容器」，先把長條放這裡，最後一次放進畫面，比一根一根放更省效能
        for (let i = 0; i < count; i++) { // 重複 count 次
            const bar = document.createElement('div'); // 建立一個 <div> 當作長條
            bar.className = 'bar'; // 加上 bar 這個 class，套用 CSS 的長條樣式
            fragment.appendChild(bar); // 放進暫存容器
        }
        barsContainer.appendChild(fragment); // 一次把所有長條放進畫布
    }

    // 每一步呼叫：只更新每根長條的高度與狀態 class
    function renderBars(step) { // step：要畫的那一步快照
        const bars = barsContainer.children; // 取得畫布裡所有長條
        step.array.forEach((val, idx) => { // 依序處理每一個數值，val 是數值、idx 是索引
            const bar = bars[idx]; // 找到對應的那根長條
            bar.style.height = `${val}%`; // 依數值設定長條高度（%）

            // 狀態優先順序：交換 > 比較 > 已排序 > 等待排序（無額外 class）
            if (step.swapping.includes(idx)) { // 這根正在交換
                bar.className = 'bar swapping'; // 紅色
            } else if (step.comparing.includes(idx)) { // 這根正在比較
                bar.className = 'bar comparing'; // 藍色
            } else if (idx >= step.sortedFrom) { // 在右側已排序區裡（氣泡排序的已排序區在右邊，所以用「大於等於」）
                bar.className = 'bar sorted'; // 綠色
            } else { // 以上都不是
                bar.className = 'bar'; // 等待排序：只留 bar，顯示預設的薰衣草紫
            }
        });
    }

    // 切換語言（或第一次載入）時呼叫一次：建立目前語言的每一行程式碼
    function buildCode() {
        codeDisplay.innerHTML = ''; // 清空 <code> 裡原本的程式碼（包含 HTML 裡寫的預設程式碼）
        codeLineEls = codeTemplates[currentLang].lines.map(lineText => { // 把目前語言的每一行文字，轉換成一個 <span>
            const span = document.createElement('span'); // 每一行建立一個 <span>
            span.className = 'code-line'; // 加上 code-line，套用 CSS 的行樣式（每行獨佔一列、可以高亮）
            span.textContent = lineText; // 用 textContent 會自動當成純文字，不需要自己跳脫 < > &
            codeDisplay.appendChild(span); // 放進 <code> 裡
            return span; // 回傳這個 <span>，map 會把它收集成陣列存進 codeLineEls
        });
    }

    // 每一步呼叫：依步驟名稱切換高亮（可同時高亮多行）
    function highlightCode(markName) { // markName：步驟名稱，例如 'compare'
        const marked = codeTemplates[currentLang].marks[markName] || []; // 查出要高亮的行索引；找不到就用空陣列，避免出錯
        codeLineEls.forEach((el, idx) => { // 逐行檢查
            el.classList.toggle('highlight', marked.includes(idx)); // 第二個參數為 true 就加上 highlight，false 就移除
        });
    }

    function renderStep(stepIndex) { // 把第 stepIndex 步畫到畫面上
        const step = steps[stepIndex]; // 取出這一步的快照
        if (!step) return; // 防呆：索引超出範圍就什麼都不做

        // 更新統計次數與白話說明
        compareCountEl.textContent = step.compares; // 顯示比較次數
        changeCountEl.textContent = step.swaps; // 顯示交換次數
        codeSayText.textContent = step.desc; // 顯示白話解說

        // 更新程式碼高亮
        highlightCode(step.mark); // 依步驟名稱高亮對應的程式碼行

        // 更新長條圖
        renderBars(step); // 更新每根長條的高度與顏色

        // 更新按鈕可用狀態
        btnPrev.disabled = stepIndex === 0; // 在第 0 步時，「上一步」不能按
        btnNext.disabled = stepIndex === steps.length - 1; // 在最後一步時，「下一步」不能按
    }

    // =========================================================
    // 6. 播放控制與事件監聽
    // =========================================================

    // 根據播放速度計算每一步的延遲毫秒數（基準 220ms）
    function getDelay() {
        const speed = parseFloat(speedSlider.value); // 滑桿的值是字串，用 parseFloat 轉成小數
        return Math.max(15, Math.round(220 / speed)); // 速度越快延遲越短；最短不低於 15ms，避免瀏覽器來不及畫
    }

    // 讓 CSS 的過渡時間跟著播放速度縮短（最多 120ms，最少是延遲的 60%），快轉時顏色才跟得上
    function updateStepTime() {
        const transition = Math.min(120, Math.round(getDelay() * 0.6)); // 取「120ms」和「延遲的 60%」中比較小的那個
        document.documentElement.style.setProperty('--step-time', `${transition}ms`); // 寫到 <html> 上，覆蓋 CSS :root 裡的 --step-time
    }

    function pauseAnimation() { // 暫停播放
        isPlaying = false; // 標記成「沒有在播放」
        btnPlay.textContent = '開始'; // 按鈕文字改回「開始」
        if (timerId) { // 如果還有排定好的下一步
            clearTimeout(timerId); // 取消它
            timerId = null; // 清空計時器編號
        }
    }

    function playLoop() { // 自動播放：畫一步，再排定下一步
        if (!isPlaying) return; // 已經被暫停就停止

        currentStep++; // 前進一步
        renderStep(currentStep); // 畫出這一步

        // 已經走到最後一步：立刻停止，按鈕文字馬上變回「開始」（不用再多等一個延遲）
        if (currentStep >= steps.length - 1) {
            pauseAnimation(); // 停止播放
            return; // 結束，不再排定下一步
        }

        // 根據播放速度計算延遲毫秒數
        timerId = setTimeout(playLoop, getDelay()); // 等一段時間後再呼叫自己，形成自動播放的迴圈
    }

    function startAnimation() { // 開始播放
        if (currentStep >= steps.length - 1) { // 如果已經播到最後一步
            currentStep = 0; // 若已播完再按開始，自動從頭播放
            renderStep(currentStep); // 先把畫面畫回第 0 步，不會直接跳到第 1 步
        }
        isPlaying = true; // 標記成「播放中」
        btnPlay.textContent = '暫停'; // 按鈕文字改成「暫停」
        playLoop(); // 開始播放迴圈
    }

    // 刷新：產生新的初始排序
    function initSimulation() {
        pauseAnimation(); // 先停止正在播放的動畫
        const size = parseInt(countSlider.value, 10); // 讀取資料筆數（字串轉成 10 進位整數）
        const randomArr = generateRandomArray(size); // 產生新的隨機資料
        steps = recordBubbleSortSteps(randomArr); // 產生氣泡排序的所有動畫步驟
        currentStep = 0; // 回到第 0 步
        buildBars(size); // 資料筆數可能改變，所以重新建立長條
        renderStep(currentStep); // 畫出第 0 步
    }

    // 重播：保留當前初始排序，回到第 0 步重新播放
    function restartSimulation() {
        if (!steps.length) return; // 防呆：還沒有任何步驟就不做事
        pauseAnimation(); // 先停止目前的播放
        currentStep = 0; // 回到第 0 步
        renderStep(currentStep); // 畫出第 0 步
        startAnimation(); // 從頭開始播放
    }

    // 播放速度顯示格式：整數補一位小數（1 → 1.0），其餘維持原樣（0.5 → 0.5、0.25 → 0.25）
    function formatSpeed(value) {
        const n = Number(value); // 字串轉成數字
        return Number.isInteger(n) ? n.toFixed(1) : String(n); // 整數就補「.0」，不是整數就直接轉回字串
    }

    // 拉桿事件
    countSlider.addEventListener('input', () => { // 拖動「資料筆數」滑桿時（拖動過程中會連續觸發）
        countValue.textContent = countSlider.value; // 更新旁邊顯示的筆數
        initSimulation(); // 用新的筆數重新產生資料
    });

    speedSlider.addEventListener('input', () => { // 拖動「播放速度」滑桿時
        speedValue.textContent = formatSpeed(speedSlider.value); // 更新旁邊顯示的速度
        updateStepTime(); // 同步調整長條和程式碼高亮的過渡時間
    });

    // 控制按鈕事件
    btnReset.addEventListener('click', initSimulation); // 按愛心：重新產生隨機資料
    btnRestart.addEventListener('click', restartSimulation); // 按「重播」：同一組資料從頭播放

    btnPlay.addEventListener('click', () => { // 按「開始／暫停」
        if (isPlaying) { // 正在播放
            pauseAnimation(); // 就暫停
        } else { // 沒在播放
            startAnimation(); // 就開始
        }
    });

    btnPrev.addEventListener('click', () => { // 按「上一步」
        pauseAnimation(); // 手動操作時先停止自動播放
        if (currentStep > 0) { // 還沒到第 0 步才能往回
            currentStep--; // 退回一步
            renderStep(currentStep); // 畫出那一步
        }
    });

    btnNext.addEventListener('click', () => { // 按「下一步」
        pauseAnimation(); // 手動操作時先停止自動播放
        if (currentStep < steps.length - 1) { // 還沒到最後一步才能往前
            currentStep++; // 前進一步
            renderStep(currentStep); // 畫出那一步
        }
    });

    // 語言切換事件
    function switchLanguage(lang, activeBtn) { // lang：語言名稱；activeBtn：被按下的那顆按鈕
        currentLang = lang; // 記住目前的語言
        [btnPython, btnJava, btnC].forEach(btn => btn.classList.remove('active')); // 三顆按鈕都先拿掉 active
        activeBtn.classList.add('active'); // 只幫被按下的那顆加上 active（CSS 會把它變成紫色）
        buildCode(); // 換語言要重新建立程式碼行
        highlightCode(steps[currentStep] ? steps[currentStep].mark : 'init'); // 維持目前步驟的高亮
    }

    btnPython.addEventListener('click', () => switchLanguage('python', btnPython)); // 按 Python 按鈕
    btnJava.addEventListener('click', () => switchLanguage('java', btnJava)); // 按 Java 按鈕
    btnC.addEventListener('click', () => switchLanguage('c', btnC)); // 按 C 按鈕

    // =========================================================
    // 7. 網頁載入完成後初始化（預設 30 筆資料）
    // =========================================================
    // 重新整理網頁時，部分瀏覽器（如 Firefox）會保留滑桿位置，
    // 所以先把畫面上的數值同步成滑桿目前的值，避免滑桿與顯示數字不一致
    countValue.textContent = countSlider.value; // 同步顯示資料筆數
    speedValue.textContent = formatSpeed(speedSlider.value); // 同步顯示播放速度
    updateStepTime(); // 依目前速度設定過渡時間

    buildCode(); // 建立預設語言（Python）的程式碼行
    initSimulation(); // 產生第一組隨機資料並畫出第 0 步
});