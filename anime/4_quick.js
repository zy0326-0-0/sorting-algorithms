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
    //      init    = 剛產生資料（第 0 步），準備呼叫 quick_sort(arr, 0, n - 1)
    //      left    = 遞迴呼叫，處理 pivot 左半部
    //      right   = 遞迴呼叫，處理 pivot 右半部
    //      range   = 檢查 low < high 成立：區間至少有 2 個元素，需要分割
    //      base    = 檢查 low < high 不成立：區間只有 1 個或 0 個元素，直接返回（遞迴的終止條件）
    //      pivot   = 選區間最後一個元素當基準值 pivot，並設定 i = low - 1
    //      compare = 拿 arr[j] 和 pivot 比較
    //      swap    = arr[j] ≤ pivot：i 往右一格，交換 arr[i] 和 arr[j]，把小的換到左邊
    //      place   = 掃描結束：把 pivot 換到 i + 1，pivot 歸位
    //      done    = 排序全部完成
    //    用名稱取代寫死的行號，之後增減程式碼行數時，只要改 marks 即可，不會錯位
    // =========================================================
    const codeTemplates = { // 三種語言的程式碼與高亮對照表，key 是語言名稱（python / java / c）
        // 快速排序（Lomuto 分割法）：選最後一個元素當 pivot，把 ≤ pivot 的換到左邊，最後 pivot 放中間，再遞迴處理左右兩半
        python: { // Python 版本
            lines: [ // 每個字串是畫面上的一行程式碼（前面的空格就是縮排，會原樣顯示）
                'def quick_sort(arr, low, high):',             // 0：定義快速排序函式，low、high 是這次要排序的區間（頭尾索引）
                '    if low < high:',                          // 1：區間至少有 2 個元素才需要排序（遞迴的終止條件）
                '        pivot = arr[high]',                   // 2：選區間最後一個元素當基準值 pivot
                '        i = low - 1',                         // 3：i 指向「≤ pivot 區」的最後一個位置，一開始區域是空的，所以從 low - 1 開始
                '        for j in range(low, high):',          // 4：j 從 low 掃到 high - 1（pivot 自己不用比）
                '            if arr[j] <= pivot:',             // 5：arr[j] 小於等於 pivot，就要把它放到左邊
                '                i += 1',                      // 6：「≤ pivot 區」往右擴大一格
                '                arr[i], arr[j] = arr[j], arr[i]', // 7：把 arr[j] 換進「≤ pivot 區」
                '        arr[i + 1], arr[high] = arr[high], arr[i + 1]', // 8：掃完後，把 pivot 換到「≤ pivot 區」的右邊
                '        p = i + 1',                           // 9：p 是 pivot 最後的位置（已經是最終位置）
                '        quick_sort(arr, low, p - 1)',         // 10：遞迴排序 pivot 左半部
                '        quick_sort(arr, p + 1, high)',        // 11：遞迴排序 pivot 右半部
                '    return arr'                               // 12：回傳排好的串列
            ],
            // range 和 base 都高亮 if low < high 那一行（一個是條件成立、一個是不成立）；pivot 同時高亮「選 pivot」和「設定 i」兩行
            marks: { init: [0], left: [10], right: [11], range: [1], base: [1], pivot: [2, 3], compare: [5], swap: [6, 7], place: [8, 9], done: [12] } // 步驟名稱 → 要高亮的行索引
        },
        java: { // Java 版本
            lines: [ // 每個字串是畫面上的一行程式碼
                'void quickSort(int[] arr, int low, int high) {', // 0：定義快速排序方法，low、high 是這次要排序的區間
                '    if (low < high) {',                       // 1：區間至少有 2 個元素才需要排序
                '        int pivot = arr[high];',              // 2：選區間最後一個元素當基準值 pivot
                '        int i = low - 1;',                    // 3：i 指向「≤ pivot 區」的最後一個位置
                '        for (int j = low; j < high; j++) {',  // 4：j 從 low 掃到 high - 1
                '            if (arr[j] <= pivot) {',          // 5：arr[j] 小於等於 pivot
                '                i++;',                        // 6：「≤ pivot 區」往右擴大一格
                '                int temp = arr[i];',          // 7：用 temp 暫存 arr[i]
                '                arr[i] = arr[j];',            // 8：把 arr[j] 搬到 arr[i]
                '                arr[j] = temp;',              // 9：把暫存的值放到 arr[j]，完成交換
                '            }',                               // 10：if 結束
                '        }',                                   // 11：for 迴圈結束
                '        int temp = arr[i + 1];',              // 12：開始把 pivot 換到 i + 1：先暫存 arr[i + 1]（上面那個 temp 只活在 if 區塊裡，所以這裡可以再宣告一次）
                '        arr[i + 1] = arr[high];',             // 13：把 pivot 放到 i + 1
                '        arr[high] = temp;',                   // 14：把原本 i + 1 的值放到最後面
                '        int p = i + 1;',                      // 15：p 是 pivot 最後的位置
                '        quickSort(arr, low, p - 1);',         // 16：遞迴排序左半部
                '        quickSort(arr, p + 1, high);',        // 17：遞迴排序右半部
                '    }',                                       // 18：if 結束
                '}'                                            // 19：方法結束
            ],
            // Java 的交換要用 temp 寫三行，所以 swap 高亮 6～9、place 高亮 12～15；done 高亮方法最後的大括號
            marks: { init: [0], left: [16], right: [17], range: [1], base: [1], pivot: [2, 3], compare: [5], swap: [6, 7, 8, 9], place: [12, 13, 14, 15], done: [19] } // 步驟名稱 → 要高亮的行索引
        },
        c: { // C 版本
            lines: [ // 每個字串是畫面上的一行程式碼
                'void quickSort(int arr[], int low, int high) {', // 0：定義快速排序函式，用 low、high 指定區間，所以不需要另外傳陣列長度
                '    if (low < high) {',                       // 1：區間至少有 2 個元素才需要排序
                '        int pivot = arr[high];',              // 2：選區間最後一個元素當基準值 pivot
                '        int i = low - 1;',                    // 3：i 指向「≤ pivot 區」的最後一個位置
                '        for (int j = low; j < high; j++) {',  // 4：j 從 low 掃到 high - 1
                '            if (arr[j] <= pivot) {',          // 5：arr[j] 小於等於 pivot
                '                i++;',                        // 6：「≤ pivot 區」往右擴大一格
                '                int temp = arr[i];',          // 7：用 temp 暫存 arr[i]
                '                arr[i] = arr[j];',            // 8：把 arr[j] 搬到 arr[i]
                '                arr[j] = temp;',              // 9：把暫存的值放到 arr[j]，完成交換
                '            }',                               // 10：if 結束
                '        }',                                   // 11：for 迴圈結束
                '        int temp = arr[i + 1];',              // 12：開始把 pivot 換到 i + 1：先暫存 arr[i + 1]
                '        arr[i + 1] = arr[high];',             // 13：把 pivot 放到 i + 1
                '        arr[high] = temp;',                   // 14：把原本 i + 1 的值放到最後面
                '        int p = i + 1;',                      // 15：p 是 pivot 最後的位置
                '        quickSort(arr, low, p - 1);',         // 16：遞迴排序左半部
                '        quickSort(arr, p + 1, high);',        // 17：遞迴排序右半部
                '    }',                                       // 18：if 結束
                '}'                                            // 19：函式結束
            ],
            // C 的程式碼和 Java 一樣都是 20 行，所以每個步驟的行號完全相同
            marks: { init: [0], left: [16], right: [17], range: [1], base: [1], pivot: [2, 3], compare: [5], swap: [6, 7, 8, 9], place: [12, 13, 14, 15], done: [19] } // 步驟名稱 → 要高亮的行索引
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
    // 4. 產生隨機陣列與快速排序完整步驟快照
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

    // 依照快速排序的流程跑一遍，把每一步的畫面狀態（長條顏色、程式碼高亮、解說文字）記錄下來
    // 回傳的步驟陣列會給「上一步、下一步、開始」使用，播放時只要照順序把每一步畫出來
    function recordQuickSortSteps(initialArr) { // initialArr：剛產生的隨機陣列
        const recorded = []; // 用來存放每一步的快照
        const arr = [...initialArr]; // 展開運算子複製一份陣列，排序時才不會改到原本的資料（重播時還要用）
        const n = arr.length; // 資料筆數
        let compares = 0; // 累計比較次數
        let swaps = 0; // 累計交換次數（程式碼每執行一次交換就 +1，包含 i 和 j 相同時「自己換自己」的情況，和真正的程式一致）
        const sorted = new Array(n).fill(false); // 記錄每個位置是否已在最終位置（快速排序的已排序位置是跳著出現的，不是連續一段，所以要每個位置分開記）

        // 記錄一步快照
        // sorted：每個位置是否已排序完成（每一步都複製一份，因為之後會一直被修改）
        // pivot：基準值所在的索引，用來畫成「基準值」的顏色
        // low、high：目前正在處理的區間，區間外的長條會變淡
        // mark：這一步對應的步驟名稱，用來去 codeTemplates 查要高亮哪幾行
        const addStep = (mark, comparing, pivot, swapping, low, high, desc) => { // 箭頭函式：把目前狀態包成一個物件存進 recorded
            recorded.push({ // 新增一筆快照
                array: [...arr], // 複製「這一刻」的陣列（不複製的話，之後排序會改到同一個陣列，每一步都會變成最後的結果）
                comparing, // 比較中的長條索引（藍色）
                pivot, // 基準值的長條索引（黃色）
                swapping, // 正在交換的長條索引（紅色）
                sorted: [...sorted], // 複製「這一刻」哪些位置已排序完成（綠色）
                low, // 目前區間的開頭索引
                high, // 目前區間的結尾索引
                compares, // 到這一步為止的比較次數
                swaps, // 到這一步為止的交換次數
                mark, // 步驟名稱，用來查要高亮的程式碼行
                desc // 右下角的白話解說文字
            });
        };

        // 初始狀態（第 0 步）：區間是整個陣列 [0 ~ n-1]，還沒有任何長條完成
        addStep('init', [], [], [], 0, n - 1, `已產生 ${n} 筆隨機資料，點擊「開始」或「下一步」呼叫 quick_sort(arr, 0, ${n - 1}) 執行快速排序！`); // 第 0 步：只顯示提示文字

        // 遞迴函式：對應程式碼裡的 quick_sort(arr, low, high)
        // side：這次呼叫是從哪裡來的（'root' = 第一次呼叫、'left' = 處理左半部、'right' = 處理右半部），只用來產生解說文字
        const quickSort = (low, high, side) => {
            // 步驟 A：遞迴呼叫（第一次呼叫不用記，第 0 步已經說明過了）
            if (side !== 'root') { // 從左半部或右半部遞迴進來
                const sideName = side === 'left' ? '左半部' : '右半部'; // 轉成中文，給解說文字用
                addStep(side, [], [], [], low, high, low <= high // 記錄「遞迴呼叫」這一步：高亮對應的那一行；用三元運算子分辨區間是否為空
                    ? `遞迴處理${sideName}：quick_sort(arr, ${low}, ${high})，區間是索引 [${low} ~ ${high}]。` // 區間有元素
                    : `遞迴處理${sideName}：quick_sort(arr, ${low}, ${high})，這個區間是空的。`); // low > high：區間沒有元素
            }

            // 步驟 B：檢查 low < high（遞迴的終止條件）
            if (low >= high) { // 對應 if low < high 不成立
                if (low === high) sorted[low] = true; // 只有 1 個元素：它一定已經在最終位置，標成綠色
                addStep('base', [], [], [], low, high, low === high // 記錄「直接返回」這一步；用三元運算子選擇解說文字
                    ? `low = high = ${low}，區間只有 1 個元素，不用排序，它已在最終位置，直接返回。` // 1 個元素
                    : `low（${low}）> high（${high}），區間是空的，直接返回。`); // 0 個元素
                return; // 結束這次遞迴，回到上一層
            }
            addStep('range', [], [], [], low, high, // 記錄「需要分割」這一步
                `low（${low}）< high（${high}），區間 [${low} ~ ${high}] 有 ${high - low + 1} 個元素，需要分割。`); // 解說文字

            // 步驟 C：選最後一個元素當 pivot，i 從 low - 1 開始
            const pivotValue = arr[high]; // 對應 pivot = arr[high]
            let i = low - 1; // 對應 i = low - 1：「≤ pivot 區」一開始是空的
            addStep('pivot', [], [high], [], low, high, // 記錄「選 pivot」這一步：最後一個元素塗成黃色
                `選最後一個元素 ${pivotValue}（索引 [${high}]）當基準值 pivot，i = ${i}。接下來要把 ≤ ${pivotValue} 的元素都換到左邊。`); // 解說文字

            for (let j = low; j < high; j++) { // 對應 for j in range(low, high)：pivot 自己不用比，所以只到 high - 1
                // 步驟 D：拿 arr[j] 和 pivot 比較
                compares++; // 比較次數 +1
                const isSmall = arr[j] <= pivotValue; // 對應 if arr[j] <= pivot 的判斷結果
                addStep('compare', [j], [high], [], low, high, // 記錄「比較」這一步：arr[j] 藍色、pivot 黃色
                    `比較索引 [${j}]（數值 ${arr[j]}）與 pivot ${pivotValue}：` // 解說文字前半段
                    + (isSmall ? `${arr[j]} ≤ ${pivotValue}，要換到左邊。` : `${arr[j]} > ${pivotValue}，留在原地不動。`)); // 解說文字後半段：依比較結果說明

                if (isSmall) { // arr[j] ≤ pivot
                    // 步驟 E：i 往右一格，交換 arr[i] 和 arr[j]
                    i++; // 對應 i += 1
                    [arr[i], arr[j]] = [arr[j], arr[i]]; // 對應 arr[i], arr[j] = arr[j], arr[i]：解構賦值完成交換
                    swaps++; // 交換次數 +1
                    addStep('swap', [], [high], i === j ? [i] : [i, j], low, high, i === j // 記錄「交換」這一步：被交換的長條塗成紅色；i 和 j 相同時只有一根
                        ? `i 前進到 ${i}，i 和 j 指向同一個位置，自己和自己交換（位置不變）。` // i === j：其實沒有移動
                        : `i 前進到 ${i}，交換索引 [${i}] 和 [${j}]，把 ${arr[i]} 換到左邊的「≤ pivot 區」。`); // i !== j：真的交換
                }
            }

            // 步驟 F：掃描結束，把 pivot 換到 i + 1，pivot 歸位
            const p = i + 1; // 對應 p = i + 1：pivot 的最終位置
            [arr[p], arr[high]] = [arr[high], arr[p]]; // 對應 arr[i + 1], arr[high] = arr[high], arr[i + 1]
            swaps++; // 交換次數 +1
            sorted[p] = true; // pivot 已經在最終位置，標成綠色
            addStep('place', [], [], p === high ? [] : [p, high], low, high, // 記錄「pivot 歸位」這一步：交換的兩根塗成紅色（p === high 代表 pivot 本來就在對的位置，不用畫紅色）
                `掃描結束，把 pivot ${pivotValue} 換到索引 [${p}]：左邊都 ≤ ${pivotValue}、右邊都 > ${pivotValue}，pivot 已在最終位置！`); // 解說文字

            // 步驟 G：遞迴處理左右兩半（對應最後兩行 quick_sort）
            quickSort(low, p - 1, 'left'); // 對應 quick_sort(arr, low, p - 1)
            quickSort(p + 1, high, 'right'); // 對應 quick_sort(arr, p + 1, high)
        };

        quickSort(0, n - 1, 'root'); // 第一次呼叫：排序整個陣列

        // 最後一步：所有長條都完成
        sorted.fill(true); // 全部標成已排序（保險起見，正常情況下此時每個位置都已經是 true）
        addStep('done', [], [], [], 0, n - 1, `排序全部完成！共進行 ${compares} 次比較、${swaps} 次交換。`); // 全部塗成綠色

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

            // 狀態優先順序：交換 > 基準值 > 比較 > 已排序 > 非目前區間 > 等待排序（無額外 class）
            if (step.swapping.includes(idx)) { // 這根正在交換
                bar.className = 'bar swapping'; // 紅色
            } else if (step.pivot.includes(idx)) { // 這根是基準值 pivot（快速排序新增的狀態）
                bar.className = 'bar pivot'; // 黃色
            } else if (step.comparing.includes(idx)) { // 這根正在和 pivot 比較
                bar.className = 'bar comparing'; // 藍色
            } else if (step.sorted[idx]) { // 這個位置已經是最終位置（快速排序的已排序位置不連續，所以直接查 sorted 陣列）
                bar.className = 'bar sorted'; // 綠色
            } else if (idx < step.low || idx > step.high) { // 不在目前處理的區間 [low ~ high] 裡（快速排序新增的狀態）
                bar.className = 'bar outside'; // 變淡，讓人看出現在在處理哪一段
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
        steps = recordQuickSortSteps(randomArr); // 產生快速排序的所有動畫步驟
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