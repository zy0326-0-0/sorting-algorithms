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
    const changeCountEl = document.getElementById('change-count'); // 顯示「寫入」次數的 <strong>（id 和其他頁一樣叫 change-count）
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
    //      init    = 剛產生資料（第 0 步），準備呼叫 merge_sort(arr, 0, n - 1)
    //      left    = 遞迴呼叫，處理左半部
    //      right   = 遞迴呼叫，處理右半部
    //      base    = 檢查 left < right 不成立：區間只剩 1 個元素，直接返回（遞迴的終止條件）
    //      split   = 檢查 left < right 成立：算出中間點 mid，把區間切成左右兩半
    //      copy    = 左右兩半都排好了：複製成暫存陣列 L、R，設定 i、j、k，準備合併
    //      compare = 合併迴圈：拿 L[i] 和 R[j] 比較
    //      takeL   = L[i] 比較小（或相等）：把 L[i] 寫入 arr[k]
    //      takeR   = R[j] 比較小：把 R[j] 寫入 arr[k]
    //      restL   = R 已經用完：把 L 剩下的元素依序寫入 arr
    //      restR   = L 已經用完：把 R 剩下的元素依序寫入 arr
    //      done    = 排序全部完成
    //    用名稱取代寫死的行號，之後增減程式碼行數時，只要改 marks 即可，不會錯位
    // =========================================================
    const codeTemplates = { // 三種語言的程式碼與高亮對照表，key 是語言名稱（python / java / c）
        // 合併排序（由上而下的遞迴版本）：先把區間從中間切成兩半，各自遞迴排好，再把兩個排好的半部合併成一個
        python: { // Python 版本
            lines: [ // 每個字串是畫面上的一行程式碼（前面的空格就是縮排，會原樣顯示）
                'def merge_sort(arr, left, right):',           // 0：定義合併排序函式，left、right 是這次要排序的區間（頭尾索引）
                '    if left < right:',                        // 1：區間至少有 2 個元素才需要排序（遞迴的終止條件）
                '        mid = (left + right) // 2',           // 2：算出中間點，// 是整數除法（無條件捨去）
                '        merge_sort(arr, left, mid)',          // 3：遞迴排序左半部 [left ~ mid]
                '        merge_sort(arr, mid + 1, right)',     // 4：遞迴排序右半部 [mid+1 ~ right]
                '        L = arr[left:mid + 1]',               // 5：把排好的左半部複製到暫存串列 L（切片不包含結尾，所以要 +1）
                '        R = arr[mid + 1:right + 1]',          // 6：把排好的右半部複製到暫存串列 R
                '        i, j, k = 0, 0, left',                // 7：i 指向 L、j 指向 R、k 指向 arr 要寫入的位置
                '        while i < len(L) and j < len(R):',    // 8：L 和 R 都還有元素時，繼續比較
                '            if L[i] <= R[j]:',                // 9：比較兩邊目前最前面的元素（用 <= 讓相等時先取左邊，保持穩定性）
                '                arr[k] = L[i]',               // 10：L[i] 比較小，寫入 arr[k]
                '                i += 1',                      // 11：L 往右一格
                '            else:',                           // 12：否則 R[j] 比較小
                '                arr[k] = R[j]',               // 13：R[j] 寫入 arr[k]
                '                j += 1',                      // 14：R 往右一格
                '            k += 1',                          // 15：不管寫入哪一邊，arr 的寫入位置都往右一格
                '        arr[k:right + 1] = L[i:] + R[j:]',    // 16：其中一邊用完後，把另一邊剩下的元素一次接到後面（Python 切片一行就能寫完）
                '    return arr'                               // 17：回傳排好的串列
            ],
            // base 和 split 都包含 if left < right 那一行（一個是條件不成立、一個是成立）；restL、restR 在 Python 都是第 16 行那一句
            marks: { init: [0], left: [3], right: [4], base: [1], split: [1, 2], copy: [5, 6, 7], compare: [8, 9], takeL: [10, 11, 15], takeR: [13, 14, 15], restL: [16], restR: [16], done: [17] } // 步驟名稱 → 要高亮的行索引
        },
        java: { // Java 版本
            lines: [ // 每個字串是畫面上的一行程式碼
                'void mergeSort(int[] arr, int left, int right) {', // 0：定義合併排序方法，left、right 是這次要排序的區間
                '    if (left < right) {',                     // 1：區間至少有 2 個元素才需要排序
                '        int mid = (left + right) / 2;',       // 2：算出中間點，int 除法會自動無條件捨去
                '        mergeSort(arr, left, mid);',          // 3：遞迴排序左半部
                '        mergeSort(arr, mid + 1, right);',     // 4：遞迴排序右半部
                '        int[] L = Arrays.copyOfRange(arr, left, mid + 1);', // 5：複製左半部到暫存陣列 L（需要 import java.util.Arrays，範圍不包含結尾所以要 +1）
                '        int[] R = Arrays.copyOfRange(arr, mid + 1, right + 1);', // 6：複製右半部到暫存陣列 R
                '        int i = 0, j = 0, k = left;',         // 7：i 指向 L、j 指向 R、k 指向 arr 要寫入的位置
                '        while (i < L.length && j < R.length) {', // 8：L 和 R 都還有元素時，繼續比較
                '            if (L[i] <= R[j]) {',             // 9：比較兩邊目前最前面的元素
                '                arr[k++] = L[i++];',          // 10：L[i] 寫入 arr[k]，寫完 k 和 i 各加 1（後置 ++ 是先用再加）
                '            } else {',                        // 11：否則 R[j] 比較小
                '                arr[k++] = R[j++];',          // 12：R[j] 寫入 arr[k]，寫完 k 和 j 各加 1
                '            }',                               // 13：if-else 結束
                '        }',                                   // 14：while 迴圈結束
                '        while (i < L.length) arr[k++] = L[i++];', // 15：R 用完了，把 L 剩下的依序寫入
                '        while (j < R.length) arr[k++] = R[j++];', // 16：L 用完了，把 R 剩下的依序寫入
                '    }',                                       // 17：if 結束
                '}'                                            // 18：方法結束
            ],
            // Java 用 arr[k++] = L[i++] 把「寫入、i 加 1、k 加 1」寫在同一行，所以 takeL、takeR 各只高亮一行
            marks: { init: [0], left: [3], right: [4], base: [1], split: [1, 2], copy: [5, 6, 7], compare: [8, 9], takeL: [10], takeR: [12], restL: [15], restR: [16], done: [18] } // 步驟名稱 → 要高亮的行索引
        },
        c: { // C 版本
            lines: [ // 每個字串是畫面上的一行程式碼
                'void mergeSort(int arr[], int left, int right) {', // 0：定義合併排序函式，用 left、right 指定區間
                '    if (left < right) {',                     // 1：區間至少有 2 個元素才需要排序
                '        int mid = (left + right) / 2;',       // 2：算出中間點
                '        mergeSort(arr, left, mid);',          // 3：遞迴排序左半部
                '        mergeSort(arr, mid + 1, right);',     // 4：遞迴排序右半部
                '        int n1 = mid - left + 1, n2 = right - mid;', // 5：算出左半部、右半部各有幾個元素
                '        int L[n1], R[n2];',                   // 6：宣告暫存陣列（C99 允許用變數當陣列長度）
                '        for (int x = 0; x < n1; x++) L[x] = arr[left + x];', // 7：複製左半部到 L
                '        for (int x = 0; x < n2; x++) R[x] = arr[mid + 1 + x];', // 8：複製右半部到 R
                '        int i = 0, j = 0, k = left;',         // 9：i 指向 L、j 指向 R、k 指向 arr 要寫入的位置
                '        while (i < n1 && j < n2) {',          // 10：L 和 R 都還有元素時，繼續比較
                '            if (L[i] <= R[j]) {',             // 11：比較兩邊目前最前面的元素
                '                arr[k++] = L[i++];',          // 12：L[i] 寫入 arr[k]，寫完 k 和 i 各加 1
                '            } else {',                        // 13：否則 R[j] 比較小
                '                arr[k++] = R[j++];',          // 14：R[j] 寫入 arr[k]，寫完 k 和 j 各加 1
                '            }',                               // 15：if-else 結束
                '        }',                                   // 16：while 迴圈結束
                '        while (i < n1) arr[k++] = L[i++];',   // 17：R 用完了，把 L 剩下的依序寫入
                '        while (j < n2) arr[k++] = R[j++];',   // 18：L 用完了，把 R 剩下的依序寫入
                '    }',                                       // 19：if 結束
                '}'                                            // 20：函式結束
            ],
            // C 沒有 copyOfRange，複製要自己寫兩個 for 迴圈，所以 copy 高亮 5～9，後面的行號都比 Java 多 2
            marks: { init: [0], left: [3], right: [4], base: [1], split: [1, 2], copy: [5, 6, 7, 8, 9], compare: [10, 11], takeL: [12], takeR: [14], restL: [17], restR: [18], done: [20] } // 步驟名稱 → 要高亮的行索引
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
    // 4. 產生隨機陣列與合併排序完整步驟快照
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

    // 依照合併排序的流程跑一遍，把每一步的畫面狀態（長條顏色、程式碼高亮、解說文字）記錄下來
    // 回傳的步驟陣列會給「上一步、下一步、開始」使用，播放時只要照順序把每一步畫出來
    function recordMergeSortSteps(initialArr) { // initialArr：剛產生的隨機陣列
        const recorded = []; // 用來存放每一步的快照
        const arr = [...initialArr]; // 展開運算子複製一份陣列，排序時才不會改到原本的資料（重播時還要用）
        const n = arr.length; // 資料筆數
        let compares = 0; // 累計比較次數
        let swaps = 0; // 合併排序裡代表「寫入」次數（每寫一次 arr[k] 就 +1）；欄位名稱和其他排序法一樣叫 swaps，顯示次數的程式才能共用
        const sorted = new Array(n).fill(false); // 記錄每個位置是否已在最終位置（只有最後一次、合併整個陣列時寫入的位置才是最終位置）

        // 記錄一步快照
        // sorted：每個位置是否已排序完成（每一步都複製一份，因為之後會一直被修改）
        // mergedFrom、mergedTo：這次合併已經寫好的範圍 [mergedFrom ~ mergedTo - 1]，用來畫成「已合併」的顏色（兩個相等代表沒有）
        // low、high：目前正在處理的區間，區間外的長條會變淡
        // mark：這一步對應的步驟名稱，用來去 codeTemplates 查要高亮哪幾行
        const addStep = (mark, comparing, swapping, mergedFrom, mergedTo, low, high, desc) => { // 箭頭函式：把目前狀態包成一個物件存進 recorded
            recorded.push({ // 新增一筆快照
                array: [...arr], // 複製「這一刻」的陣列（不複製的話，之後排序會改到同一個陣列，每一步都會變成最後的結果）
                comparing, // 比較中的長條索引（藍色）
                swapping, // 剛寫入的長條索引（紅色，存在 swapping 這個欄位）
                mergedFrom, // 已合併範圍的開頭
                mergedTo, // 已合併範圍的結尾（不包含）
                sorted: [...sorted], // 複製「這一刻」哪些位置已排序完成（綠色）
                low, // 目前區間的開頭索引
                high, // 目前區間的結尾索引
                compares, // 到這一步為止的比較次數
                swaps, // 到這一步為止的寫入次數
                mark, // 步驟名稱，用來查要高亮的程式碼行
                desc // 右下角的白話解說文字
            });
        };

        // 解說文字用的小工具：陣列太長時只顯示前 8 個，後面用「…」代替，避免解說框被撐得很高
        const brief = (list) => list.length <= 8 ? list.join(', ') : `${list.slice(0, 8).join(', ')}, …`;

        // 初始狀態（第 0 步）：區間是整個陣列 [0 ~ n-1]，還沒有任何長條完成
        addStep('init', [], [], 0, 0, 0, n - 1, `已產生 ${n} 筆隨機資料，點擊「開始」或「下一步」呼叫 merge_sort(arr, 0, ${n - 1}) 執行合併排序！`); // 第 0 步：只顯示提示文字

        // 遞迴函式：對應程式碼裡的 merge_sort(arr, left, right)
        // side：這次呼叫是從哪裡來的（'root' = 第一次呼叫、'left' = 處理左半部、'right' = 處理右半部），只用來產生解說文字
        const mergeSort = (left, right, side) => {
            // 步驟 A：遞迴呼叫（第一次呼叫不用記，第 0 步已經說明過了）
            if (side !== 'root') { // 從左半部或右半部遞迴進來
                const sideName = side === 'left' ? '左半部' : '右半部'; // 轉成中文，給解說文字用
                addStep(side, [], [], 0, 0, left, right, // 記錄「遞迴呼叫」這一步：高亮對應的那一行，區間外的長條變淡
                    `遞迴處理${sideName}：merge_sort(arr, ${left}, ${right})，區間是索引 [${left} ~ ${right}]。`); // 解說文字
            }

            // 步驟 B：檢查 left < right（遞迴的終止條件）
            if (left >= right) { // 對應 if left < right 不成立（合併排序每次都切成兩半，區間不會是空的，所以這裡一定是 left === right）
                addStep('base', [], [], 0, 0, left, right, // 記錄「直接返回」這一步
                    `left = right = ${left}，區間只剩 1 個元素，一個元素本身就算排好了，直接返回。`); // 解說文字
                return; // 結束這次遞迴，回到上一層
            }

            // 步驟 C：從中間切成兩半
            const mid = Math.floor((left + right) / 2); // 對應 mid = (left + right) // 2：Math.floor 無條件捨去，效果和整數除法一樣
            addStep('split', [], [], 0, 0, left, right, // 記錄「切成兩半」這一步
                `left（${left}）< right（${right}），從中間 mid = ${mid} 切開，分成左半部 [${left} ~ ${mid}] 和右半部 [${mid + 1} ~ ${right}]。`); // 解說文字

            // 步驟 D：遞迴把左右兩半各自排好
            mergeSort(left, mid, 'left'); // 對應 merge_sort(arr, left, mid)
            mergeSort(mid + 1, right, 'right'); // 對應 merge_sort(arr, mid + 1, right)

            // 步驟 E：複製到暫存陣列 L、R，準備合併
            const L = arr.slice(left, mid + 1); // 對應 L = arr[left:mid + 1]：slice 也不包含結尾，所以要 +1
            const R = arr.slice(mid + 1, right + 1); // 對應 R = arr[mid + 1:right + 1]
            let i = 0; // L 目前要比的位置
            let j = 0; // R 目前要比的位置
            let k = left; // arr 目前要寫入的位置
            const isRoot = left === 0 && right === n - 1; // 是不是最後一次合併（合併整個陣列）：這次寫入的位置就是最終位置，要標成綠色
            addStep('copy', [], [], left, left, left, right, // 記錄「複製 L、R」這一步
                `左右兩半都排好了，複製成 L = [${brief(L)}]、R = [${brief(R)}]，i = 0、j = 0、k = ${left}，開始合併。`); // 解說文字

            // 畫面呈現方式說明：
            //   真正的程式會直接覆蓋 arr[k]，畫面上 arr 會暫時出現重複的值，不容易看懂。
            //   所以畫面上把區間排成「已合併的部分 + L 剩下的 + R 剩下的」：
            //   L[i] 永遠畫在索引 k、R[j] 永遠畫在索引 k + (L 剩下的個數)。
            //   取 L[i] 時位置不用動；取 R[j] 時把它「抽出來插到 k」，L 剩下的整段往右挪一格。
            //   每次合併結束時，畫面上的結果和真正的程式完全相同。
            const writeSuffix = () => k > right ? `區間 [${left} ~ ${right}] 合併完成！` : ''; // 寫完最後一個時，在解說文字後面補一句「合併完成」

            while (i < L.length && j < R.length) { // 對應 while i < len(L) and j < len(R)
                // 步驟 F：比較 L[i] 和 R[j]
                compares++; // 比較次數 +1
                const posL = k; // L[i] 在畫面上的位置
                const posR = k + (L.length - i); // R[j] 在畫面上的位置（前面隔著 L 剩下的元素）
                const takeLeft = L[i] <= R[j]; // 對應 if L[i] <= R[j] 的判斷結果
                addStep('compare', [posL, posR], [], left, k, left, right, // 記錄「比較」這一步：兩根塗成藍色，已合併的部分塗成黃色
                    `比較 L[${i}] = ${L[i]} 和 R[${j}] = ${R[j]}：` // 解說文字前半段
                    + (takeLeft ? `${L[i]} ≤ ${R[j]}，取左邊的 ${L[i]}。` : `${L[i]} > ${R[j]}，取右邊的 ${R[j]}。`)); // 解說文字後半段：依比較結果說明

                if (takeLeft) { // 取 L[i]
                    i++; // 對應 i += 1（L[i] 本來就畫在 k，畫面上不用移動）
                } else { // 取 R[j]
                    const [value] = arr.splice(posR, 1); // 把 R[j] 從畫面上的位置抽出來（splice 會回傳被刪掉的元素陣列，用解構取出第一個）
                    arr.splice(k, 0, value); // 插到位置 k，L 剩下的元素自動往右挪一格
                    j++; // 對應 j += 1
                }
                swaps++; // 寫入次數 +1（對應 arr[k] = ...）
                if (isRoot) sorted[k] = true; // 最後一次合併寫入的位置就是最終位置
                k++; // 對應 k += 1
                addStep(takeLeft ? 'takeL' : 'takeR', [], [k - 1], left, k, left, right, // 記錄「寫入」這一步：剛寫入的長條塗成紅色（k 已經加 1，所以剛寫入的是 k - 1）
                    `把 ${arr[k - 1]} 寫入 arr[${k - 1}]，${takeLeft ? 'i' : 'j'} 和 k 各往右一格。${writeSuffix()}`); // 解說文字
            }

            // 步驟 G：其中一邊用完了，把另一邊剩下的元素依序寫入（Python 是一行切片，這裡拆成一個一個寫，比較看得清楚）
            while (i < L.length) { // 對應 while i < len(L)：R 用完了，L 還有剩
                swaps++; // 寫入次數 +1
                if (isRoot) sorted[k] = true; // 最後一次合併寫入的位置就是最終位置
                i++; // L 往右一格（L 剩下的元素本來就依序畫在 k 之後，畫面上不用移動）
                k++; // 寫入位置往右一格
                addStep('restL', [], [k - 1], left, k, left, right, // 記錄「寫入 L 剩下的」這一步
                    `R 已經用完了，把 L 剩下的 ${arr[k - 1]} 直接寫入 arr[${k - 1}]。${writeSuffix()}`); // 解說文字
            }
            while (j < R.length) { // 對應 while j < len(R)：L 用完了，R 還有剩
                swaps++; // 寫入次數 +1
                if (isRoot) sorted[k] = true; // 最後一次合併寫入的位置就是最終位置
                j++; // R 往右一格（R 剩下的元素本來就在正確位置，畫面上不用移動）
                k++; // 寫入位置往右一格
                addStep('restR', [], [k - 1], left, k, left, right, // 記錄「寫入 R 剩下的」這一步
                    `L 已經用完了，把 R 剩下的 ${arr[k - 1]} 直接寫入 arr[${k - 1}]。${writeSuffix()}`); // 解說文字
            }
        };

        mergeSort(0, n - 1, 'root'); // 第一次呼叫：排序整個陣列

        // 最後一步：所有長條都完成
        sorted.fill(true); // 全部標成已排序（保險起見，正常情況下此時每個位置都已經是 true）
        addStep('done', [], [], 0, 0, 0, n - 1, `排序全部完成！共進行 ${compares} 次比較、${swaps} 次寫入。`); // 全部塗成綠色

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

            // 狀態優先順序：寫入 > 比較 > 已排序 > 已合併 > 非目前區間 > 等待排序（無額外 class）
            if (step.swapping.includes(idx)) { // 這根剛被寫入 arr[k]
                bar.className = 'bar swapping'; // 紅色（用 swapping 這個 class 表示「寫入」，和其他頁的「交換」共用紅色樣式）
            } else if (step.comparing.includes(idx)) { // 這根是正在比較的 L[i] 或 R[j]
                bar.className = 'bar comparing'; // 藍色
            } else if (step.sorted[idx]) { // 這個位置已經是最終位置（只有最後一次合併寫入的位置才會是）
                bar.className = 'bar sorted'; // 綠色
            } else if (idx >= step.mergedFrom && idx < step.mergedTo) { // 在這次合併已經寫好的範圍裡（合併排序新增的狀態）
                bar.className = 'bar merged'; // 黃色
            } else if (idx < step.low || idx > step.high) { // 不在目前處理的區間 [left ~ right] 裡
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
        changeCountEl.textContent = step.swaps; // 顯示寫入次數（合併排序的 swaps 代表寫入次數）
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
        steps = recordMergeSortSteps(randomArr); // 產生合併排序的所有動畫步驟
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