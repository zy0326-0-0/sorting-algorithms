document.addEventListener('DOMContentLoaded', () => { // 等 HTML 全部載入、DOM 建立完成後，才執行裡面的程式（避免抓不到元素）
    // =========================================================
    // 1. 取得 DOM 元素
    // =========================================================
    const countSlider = document.getElementById('animation-count'); // 「資料筆數」滑桿
    const countValue = document.getElementById('count-value'); // 滑桿旁邊顯示目前筆數的 <output>
    const speedSlider = document.getElementById('animation-speed'); // 「播放速度」滑桿
    const speedValue = document.getElementById('speed-value'); // 滑桿旁邊顯示目前速度的 <output>

    const btnReset = document.getElementById('button-reset'); // 愛心刷新按鈕：重新產生資料
    const btnRestart = document.getElementById('button-restart'); // 「重播」按鈕：同一組資料從頭播放
    const btnPrev = document.getElementById('button-prev'); // 「上一步」按鈕
    const btnPlay = document.getElementById('button-play'); // 「開始／暫停」按鈕
    const btnNext = document.getElementById('button-next'); // 「下一步」按鈕
    const btnEnd = document.getElementById('button-end'); // 「跳到結束」按鈕（比較頁新增：資料多的時候不用等，直接看結果）

    const algoOptions = document.getElementById('algo-options'); // 「選擇排序法」的勾選區
    const dataOptions = document.getElementById('data-options'); // 「資料分佈」的選擇區
    const raceStatus = document.getElementById('race-status'); // 賽跑狀態說明列
    const raceGrid = document.getElementById('race-grid'); // 放所有小視窗的網格
    const resultBody = document.getElementById('result-body'); // 結果表格的 <tbody>

    // =========================================================
    // 2. 五種排序法的「產生動畫步驟」函式
    //    和各排序法單頁 JS 裡的函式完全相同，
    //    所以比較頁裡每個排序法的每一步，都和單頁看到的完全相同。
    //    每個函式都會回傳一個步驟陣列，每一步裡有 array（長條高度）、compares、swaps 等資料。
    // =========================================================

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

    // 依照選擇排序的流程跑一遍，把每一步的畫面狀態（長條顏色、程式碼高亮、解說文字）記錄下來
    // 回傳的步驟陣列會給「上一步、下一步、開始」使用，播放時只要照順序把每一步畫出來
    function recordSelectionSortSteps(initialArr) { // initialArr：剛產生的隨機陣列
        const recorded = []; // 用來存放每一步的快照
        const arr = [...initialArr]; // 展開運算子複製一份陣列，排序時才不會改到原本的資料（重播時還要用）
        const n = arr.length; // 資料筆數
        let compares = 0; // 累計比較次數
        let swaps = 0; // 累計交換次數（只有最小值不在 i、真的交換時才 +1）

        // 記錄一步快照
        // sortedTo：索引 < sortedTo 的長條都已排序完成（選擇排序的已排序區一定是「左側」連續的一段，
        //           所以只要記一個數字，不用每一步都複製一整個陣列，省下大量記憶體）
        // minimum：目前最小值所在的索引（對應程式碼裡的 min_idx），用來畫成「目前最小值」的顏色
        // mark：這一步對應的步驟名稱，用來去 codeTemplates 查要高亮哪幾行
        const addStep = (mark, comparing, minimum, swapping, sortedTo, desc) => { // 箭頭函式：把目前狀態包成一個物件存進 recorded
            recorded.push({ // 新增一筆快照
                array: [...arr], // 複製「這一刻」的陣列（不複製的話，之後排序會改到同一個陣列，每一步都會變成最後的結果）
                comparing, // 比較中的長條索引（藍色）
                minimum, // 目前最小值的長條索引（黃色）
                swapping, // 正在交換的長條索引（紅色）
                sortedTo, // 已排序完成的範圍（綠色）
                compares, // 到這一步為止的比較次數
                swaps, // 到這一步為止的交換次數
                mark, // 步驟名稱，用來查要高亮的程式碼行
                desc // 右下角的白話解說文字
            });
        };

        // 初始狀態（第 0 步），0 代表「還沒有任何長條完成」
        addStep('init', [], [], [], 0, `已產生 ${n} 筆隨機資料，點擊「開始」或「下一步」執行選擇排序！`); // 第 0 步：沒有任何顏色，只顯示提示文字

        for (let i = 0; i < n - 1; i++) { // 對應程式碼的 for i in range(n - 1)：只要跑 n-1 輪，最後一個自然就是最大值
            // 步驟 A：新一輪開始，先假設未排序區的第一個元素 arr[i] 就是最小值（左側 i 個長條已歸位，所以 sortedTo = i）
            let minIdx = i; // 對應 min_idx = i
            addStep('start', [], [minIdx], [], i, // 記錄「新一輪開始」這一步：arr[i] 塗成黃色（暫定的最小值）
                `第 ${i + 1} 輪開始：先假設索引 [${i}]（數值 ${arr[i]}）是目前最小值。`); // 解說文字（i 從 0 開始，顯示時 +1 變成第 1 輪）

            for (let j = i + 1; j < n; j++) { // 對應 for j in range(i + 1, n)：掃描未排序區剩下的元素
                // 步驟 B：拿掃描中的 arr[j] 和目前最小值 arr[minIdx] 比較
                compares++; // 比較次數 +1
                addStep('compare', [j], [minIdx], [], i, // 記錄「比較」這一步：arr[j] 藍色、目前最小值黃色
                    `第 ${i + 1} 輪：比較索引 [${j}]（數值 ${arr[j]}）與目前最小值 [${minIdx}]（數值 ${arr[minIdx]}）`); // 解說文字

                // 步驟 C：找到更小的值就更新 minIdx
                if (arr[j] < arr[minIdx]) { // 對應 if arr[j] < arr[min_idx]
                    const oldMin = minIdx; // 先記住舊的最小值位置，解說文字要用
                    minIdx = j; // 對應 min_idx = j：最小值換成 arr[j]
                    addStep('newmin', [], [minIdx], [], i, // 記錄「更新最小值」這一步：黃色移到新的位置
                        `因為 ${arr[j]} < ${arr[oldMin]}，目前最小值更新為索引 [${j}]（數值 ${arr[j]}）！`); // 解說文字
                }
            }

            // 步驟 D：一輪掃完，把最小值放到未排序區最前面
            const isLastRound = i === n - 2; // 是不是最後一輪（i 最大到 n-2），用來決定解說文字
            if (minIdx !== i) { // 對應 if min_idx != i：最小值不在 i 才交換
                // 最小值不在 i：和 arr[i] 交換
                [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]]; // 解構賦值：一行完成兩個元素的交換
                swaps++; // 交換次數 +1
                addStep('swap', [], [], [i, minIdx], i, // 記錄「交換」這一步：兩根長條都塗成紅色
                    `第 ${i + 1} 輪結束：將最小值 ${arr[i]} 與索引 [${i}] 的 ${arr[minIdx]} 交換，最小值歸位到最前面！`); // 解說文字（交換後 arr[i] 是最小值、arr[minIdx] 是原本的值）
            } else { // 最小值剛好就在 i
                // 最小值本來就在 i：不需要交換（對應程式碼裡的 if min_idx != i 不成立）
                addStep('check', [], [], [], i + 1, isLastRound // 記錄「不用交換」這一步：sortedTo = i + 1，arr[i] 直接變綠色；用三元運算子選擇解說文字
                    ? `第 ${i + 1} 輪結束：最小值 ${arr[i]} 本來就在索引 [${i}]，不需要交換，所有輪次都已跑完。` // 最後一輪的說法
                    : `第 ${i + 1} 輪結束：最小值 ${arr[i]} 本來就在索引 [${i}]，不需要交換，繼續下一輪。`); // 一般輪次的說法
            }
        }

        // 最後一步：所有長條都完成（前 n - 1 個都歸位後，最後一個自然是最大值）
        addStep('done', [], [], [], n, `排序全部完成！共進行 ${compares} 次比較、${swaps} 次交換。`); // sortedTo = n：全部塗成綠色

        return recorded; // 回傳所有步驟
    }

    // 依照插入排序的流程跑一遍，把每一步的畫面狀態（長條顏色、程式碼高亮、解說文字）記錄下來
    // 回傳的步驟陣列會給「上一步、下一步、開始」使用，播放時只要照順序把每一步畫出來
    function recordInsertionSortSteps(initialArr) { // initialArr：剛產生的隨機陣列
        const recorded = []; // 用來存放每一步的快照
        const arr = [...initialArr]; // 展開運算子複製一份陣列，排序時才不會改到原本的資料（重播時還要用）
        const n = arr.length; // 資料筆數
        let compares = 0; // 累計比較次數
        let swaps = 0; // 插入排序裡代表「移動」次數（arr[j] 往右移一格就 +1）；欄位名稱和其他排序法一樣叫 swaps，顯示次數的程式才能共用

        // 記錄一步快照
        // sortedTo：索引 < sortedTo 的長條屬於「已排序區」（插入排序的已排序區一定是左側連續的一段，
        //           所以只要記一個數字，不用每一步都複製一整個陣列，省下大量記憶體）
        //           注意：已排序區只是「彼此之間排好」，要等全部完成才是最終位置
        // key：待插入值目前所在的索引，用來畫成「待插入值」的顏色
        // swapping：剛被往右移一格的元素索引，用來畫成「移動」的顏色
        // mark：這一步對應的步驟名稱，用來去 codeTemplates 查要高亮哪幾行
        const addStep = (mark, comparing, key, swapping, sortedTo, desc) => { // 箭頭函式：把目前狀態包成一個物件存進 recorded
            recorded.push({ // 新增一筆快照
                array: [...arr], // 複製「這一刻」的陣列（不複製的話，之後排序會改到同一個陣列，每一步都會變成最後的結果）
                comparing, // 比較中的長條索引（藍色）
                key, // 待插入值的長條索引（黃色）
                swapping, // 剛被移動的長條索引（紅色）
                sortedTo, // 已排序區的範圍（綠色）
                compares, // 到這一步為止的比較次數
                swaps, // 到這一步為止的移動次數
                mark, // 步驟名稱，用來查要高亮的程式碼行
                desc // 右下角的白話解說文字
            });
        };

        // 初始狀態（第 0 步），0 代表「還沒有開始建立已排序區」
        addStep('init', [], [], [], 0, `已產生 ${n} 筆隨機資料，點擊「開始」或「下一步」執行插入排序！`); // 第 0 步：沒有任何顏色，只顯示提示文字

        // i 從 1 開始：索引 0 只有一個元素，本身就算排好了，所以第一個要插入的是索引 1
        for (let i = 1; i < n; i++) { // 對應程式碼的 for i in range(1, n)
            // 步驟 A：取出 arr[i] 當作待插入值 key，j 從 key 左邊第一個開始往左找
            //         sortedTo = i + 1：左側 [0 ~ i-1] 是已排序區，key 所在的 [i] 也算進這一輪要處理的範圍
            const key = arr[i]; // 對應 key = arr[i]：記住待插入值
            let j = i - 1; // 對應 j = i - 1：從 key 左邊第一個開始比
            let pos = i; // key 目前在畫面上的位置（每往右移一個元素，key 就往左一格）
            addStep('pick', [], [pos], [], i + 1, // 記錄「取出 key」這一步：key 塗成黃色
                `第 ${i} 輪：取出索引 [${i}] 的數值 ${key} 當作待插入值（key），準備插入左邊的已排序區。`); // 解說文字

            // 對應程式碼的 while j >= 0 and arr[j] > key：
            // 這裡先檢查 j >= 0（左邊還有元素），arr[j] > key 的部分放到迴圈裡判斷，才能把「比較」這一步單獨記錄下來
            while (j >= 0) { // 左邊還有元素就繼續
                // 步驟 B：while 條件，拿 arr[j] 和 key 比較
                compares++; // 比較次數 +1
                addStep('compare', [j], [pos], [], i + 1, // 記錄「比較」這一步：arr[j] 藍色、key 黃色
                    `第 ${i} 輪：比較索引 [${j}]（數值 ${arr[j]}）與待插入值 ${key}`); // 解說文字

                if (arr[j] <= key) break; // arr[j] 不比 key 大：key 的位置找到了，跳出 while

                // 步驟 C：arr[j] 比 key 大，把 arr[j] 往右移一格
                //         畫面上用「arr[j] 和 key 互換位置」來呈現：arr[j] 右移一格、key 左移一格，
                //         和真正的程式（先右移、最後才放 key）每一輪結束後的結果完全相同，
                //         好處是畫面上不會出現兩根一樣高的長條，比較容易看懂
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]; // 解構賦值：arr[j] 和 arr[j + 1]（目前是 key）互換位置
                swaps++; // 移動次數 +1
                pos = j; // key 現在來到索引 j
                addStep('shift', [], [pos], [j + 1], i + 1, // 記錄「移動」這一步：被移動的元素紅色、key 黃色
                    `因為 ${arr[j + 1]} > ${key}，把 ${arr[j + 1]} 往右移一格，待插入值暫時來到索引 [${pos}]。`); // 解說文字（arr[j + 1] 現在是剛被移過去的元素）
                j--; // 對應 j -= 1：往左一格，繼續比下一個
            }

            // 步驟 D：停止移動，把 key 放進 arr[j + 1]（也就是 pos）
            //         分兩種情況說明：比到最左邊（j < 0），或遇到不比 key 大的元素
            addStep('insert', [], [pos], [], i + 1, j < 0 // 記錄「插入」這一步：key 停在最後的位置；用三元運算子依 j 是否小於 0 選擇解說文字
                ? `已經比到最左邊（j < 0），把 ${key} 插入索引 [0]，左側 ${i + 1} 個元素已排序。` // j < 0：key 比左邊全部都小，插到最前面
                : `因為 ${arr[j]} ≤ ${key}，停止移動，把 ${key} 插入索引 [${pos}]，左側 ${i + 1} 個元素已排序。`); // j >= 0：遇到不比 key 大的元素而停下
        }

        // 最後一步：所有長條都完成，已排序區擴大到整個陣列
        addStep('done', [], [], [], n, `排序全部完成！共進行 ${compares} 次比較、${swaps} 次移動。`); // sortedTo = n：全部塗成綠色

        return recorded; // 回傳所有步驟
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
    // 3. 五種排序法的基本資料
    //    record：上面對應的「產生動畫步驟」函式
    //    changeWord：這個排序法改變陣列的動作叫什麼（交換／移動／寫入），統計和表格會用到
    //    complexity：理論時間複雜度（平均、最佳、最差），顯示在小視窗和結果表格
    //    classOf：根據某一步的資料，決定第 idx 根長條要加上哪個 class（顏色），
    //             各單頁的 renderBars() 判斷邏輯不同，這裡把它們統一換成比較頁的 6 種顏色
    // =========================================================
    const ALGORITHMS = { // key 是勾選框的 value（bubble、selection、insertion、quick、merge）
        bubble: { // 氣泡排序法
            name: '氣泡排序法', // 中文名稱
            en: 'Bubble', // 英文名稱
            changeWord: '交換', // 氣泡排序改變陣列的方式是「交換」
            complexity: { avg: 'O(n²)', best: 'O(n)', worst: 'O(n²)' }, // 理論複雜度（和單頁介紹區一致）
            record: recordBubbleSortSteps, // 產生動畫步驟的函式
            classOf: (step, idx) => { // 對應 1_bubble.js 的 renderBars() 判斷順序
                if (step.swapping.includes(idx)) return 'swapping'; // 正在交換：紅色
                if (step.comparing.includes(idx)) return 'comparing'; // 正在比較：藍色
                if (idx >= step.sortedFrom) return 'sorted'; // 右側已排序區：綠色
                return ''; // 等待排序：預設紫色
            }
        },
        selection: { // 選擇排序法
            name: '選擇排序法', // 中文名稱
            en: 'Selection', // 英文名稱
            changeWord: '交換', // 選擇排序改變陣列的方式是「交換」
            complexity: { avg: 'O(n²)', best: 'O(n²)', worst: 'O(n²)' }, // 理論複雜度
            record: recordSelectionSortSteps, // 產生動畫步驟的函式
            classOf: (step, idx) => { // 對應 2_selection.js 的 renderBars() 判斷順序
                if (step.swapping.includes(idx)) return 'swapping'; // 正在交換：紅色
                if (step.minimum.includes(idx)) return 'special'; // 目前最小值：黃色（特殊標記）
                if (step.comparing.includes(idx)) return 'comparing'; // 正在比較：藍色
                if (idx < step.sortedTo) return 'sorted'; // 左側已排序區：綠色
                return ''; // 等待排序：預設紫色
            }
        },
        insertion: { // 插入排序法
            name: '插入排序法', // 中文名稱
            en: 'Insertion', // 英文名稱
            changeWord: '移動', // 插入排序改變陣列的方式是「移動」
            complexity: { avg: 'O(n²)', best: 'O(n)', worst: 'O(n²)' }, // 理論複雜度
            record: recordInsertionSortSteps, // 產生動畫步驟的函式
            classOf: (step, idx) => { // 對應 3_insertion.js 的 renderBars() 判斷順序
                if (step.swapping.includes(idx)) return 'swapping'; // 剛被移動：紅色
                if (step.key.includes(idx)) return 'special'; // 待插入值：黃色（特殊標記）
                if (step.comparing.includes(idx)) return 'comparing'; // 正在比較：藍色
                if (idx < step.sortedTo) return 'sorted'; // 左側已排序區：綠色
                return ''; // 等待排序：預設紫色
            }
        },
        quick: { // 快速排序法
            name: '快速排序法', // 中文名稱
            en: 'Quick', // 英文名稱
            changeWord: '交換', // 快速排序改變陣列的方式是「交換」
            complexity: { avg: 'O(n log n)', best: 'O(n log n)', worst: 'O(n²)' }, // 理論複雜度
            record: recordQuickSortSteps, // 產生動畫步驟的函式
            classOf: (step, idx) => { // 對應 4_quick.js 的 renderBars() 判斷順序
                if (step.swapping.includes(idx)) return 'swapping'; // 正在交換：紅色
                if (step.pivot.includes(idx)) return 'special'; // 基準值：黃色（特殊標記）
                if (step.comparing.includes(idx)) return 'comparing'; // 正在和 pivot 比較：藍色
                if (step.sorted[idx]) return 'sorted'; // 已在最終位置：綠色
                if (idx < step.low || idx > step.high) return 'outside'; // 不在目前區間：變淡
                return ''; // 等待排序：預設紫色
            }
        },
        merge: { // 合併排序法
            name: '合併排序法', // 中文名稱
            en: 'Merge', // 英文名稱
            changeWord: '寫入', // 合併排序改變陣列的方式是「寫入」
            complexity: { avg: 'O(n log n)', best: 'O(n log n)', worst: 'O(n log n)' }, // 理論複雜度
            record: recordMergeSortSteps, // 產生動畫步驟的函式
            classOf: (step, idx) => { // 對應 5_merge.js 的 renderBars() 判斷順序
                if (step.swapping.includes(idx)) return 'swapping'; // 剛被寫入：紅色
                if (step.comparing.includes(idx)) return 'comparing'; // 正在比較 L[i]、R[j]：藍色
                if (step.sorted[idx]) return 'sorted'; // 已在最終位置：綠色
                if (idx >= step.mergedFrom && idx < step.mergedTo) return 'special'; // 這次合併已寫好的部分：黃色（特殊標記）
                if (idx < step.low || idx > step.high) return 'outside'; // 不在目前區間：變淡
                return ''; // 等待排序：預設紫色
            }
        }
    };

    // 資料分佈的中文名稱（顯示在狀態說明列）
    const DATA_NAMES = { random: '隨機', sorted: '已排序', reversed: '完全反向', nearly: '幾乎排好' };

    // 「這組資料屬於」欄位：每種資料分佈下，每個排序法落在理論上的哪一種情況
    // （例如資料已排序時，氣泡、插入排序是最佳情況，但 Lomuto 快速排序反而是最差情況）
    const CASE_LABELS = {
        random:   { bubble: '平均 O(n²)', selection: '固定 O(n²)', insertion: '平均 O(n²)', quick: '平均 O(n log n)', merge: '固定 O(n log n)' }, // 隨機資料
        sorted:   { bubble: '最佳 O(n)', selection: '固定 O(n²)', insertion: '最佳 O(n)', quick: '最差 O(n²)', merge: '固定 O(n log n)' }, // 已排序：快速排序每次選到最大值當 pivot
        reversed: { bubble: '最差 O(n²)', selection: '固定 O(n²)', insertion: '最差 O(n²)', quick: '最差 O(n²)', merge: '固定 O(n log n)' }, // 完全反向：快速排序每次選到最小或最大值當 pivot
        nearly:   { bubble: '介於 O(n) 與 O(n²) 之間', selection: '固定 O(n²)', insertion: '接近最佳 O(n)', quick: '接近最差 O(n²)', merge: '固定 O(n log n)' } // 幾乎排好：插入排序幾乎不用移動
    };

    // =========================================================
    // 4. 狀態變數
    // =========================================================
    let baseData = []; // 這次比賽用的資料（所有排序法都用同一份，才公平）
    let racers = []; // 參賽的排序法，每個元素是一個物件：{ key, algo, steps, rank, lastIdx, 畫面元素… }
    let tick = 0; // 目前是第幾格動畫（每一格，每個排序法都前進一步）
    let maxTick = 0; // 最慢的排序法需要幾格才跑完（播到這裡就全部結束）
    let isPlaying = false; // 是否正在自動播放
    let timerId = null; // setTimeout 回傳的計時器編號，暫停時要用它取消下一格

    // =========================================================
    // 5. 產生資料
    // =========================================================
    function generateRandomArray(size) { // 產生 size 筆「互不相同」的隨機數字，當作長條的高度（單位是 %）（和單頁完全相同）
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

    // 依照選擇的資料分佈產生資料（比較頁新增）
    function generateData(size, type) { // size：資料筆數；type：資料分佈（random / sorted / reversed / nearly）
        const arr = generateRandomArray(size); // 先產生一組隨機資料
        if (type === 'random') return arr; // 隨機：直接用
        arr.sort((a, b) => a - b); // 其他三種都先由小到大排好（sort 要傳比較函式，不然會被當成字串排序）
        if (type === 'reversed') arr.reverse(); // 完全反向：整個倒過來，變成由大到小
        if (type === 'nearly') { // 幾乎排好：在排好的資料裡，隨機挑幾組位置互換，讓少數元素亂掉
            // 隨機挑兩個不同的位置互換（資料的數值都不重複，所以位置不同，數值就一定不同，換完一定看得出來）
            const swapRandomPair = () => { // 箭頭函式：下面會呼叫好幾次，所以寫成一個小工具
                const a = Math.floor(Math.random() * size); // 隨機挑第一個位置
                let b = Math.floor(Math.random() * size); // 隨機挑第二個位置
                while (b === a) { // 挑到同一個位置的話，互換等於沒換，所以重挑（資料筆數最少 2 筆，一定挑得到不同的位置）
                    b = Math.floor(Math.random() * size); // 重新隨機挑第二個位置
                }
                [arr[a], arr[b]] = [arr[b], arr[a]]; // 解構賦值：兩個位置互換
            };
            const swapTimes = Math.max(1, Math.round(size * 0.05)); // 互換的組數：資料量的 5%，至少 1 組
            for (let t = 0; t < swapTimes; t++) { // 重複 swapTimes 次
                swapRandomPair(); // 互換一組數值不同的位置
            }
            // 極少數情況：後面的互換剛好把前面換亂的位置又換回來，資料變回完全排好
            const stillSorted = arr.every((v, i) => i === 0 || arr[i - 1] <= v); // every：每個元素都不比前一個小，代表還是由小到大排好
            if (stillSorted) { // 還是完全排好
                swapRandomPair(); // 再換一組：從排好的狀態換掉兩個不同的位置（數值也一定不同），一定會變亂
            }
        }
        return arr; // 回傳處理好的資料
    }

    // 讀取目前選的資料分佈（被選中的 radio 的 value）
    function getDataType() {
        return dataOptions.querySelector('input[name="data-type"]:checked').value; // :checked 只會抓到被選中的那一個
    }

    // 讀取目前勾選的排序法（依照 HTML 裡的順序）
    function getSelectedAlgos() {
        return [...algoOptions.querySelectorAll('input[name="algo"]:checked')].map(input => input.value); // 把勾選的 checkbox 轉成陣列，再取出 value
    }

    // =========================================================
    // 6. 建立比賽：產生每個排序法的步驟、小視窗、結果表格
    // =========================================================

    // 換一組新資料再建立比賽（改資料筆數、資料分佈、按愛心時呼叫）
    function newData() {
        baseData = generateData(parseInt(countSlider.value, 10), getDataType()); // 依目前的筆數和分佈產生資料
        buildRace(); // 用新資料建立比賽
    }

    // 用目前的 baseData 建立比賽（改勾選的排序法時，資料不變，只重建比賽）
    function buildRace() {
        pauseAnimation(); // 先停止正在播放的動畫
        raceGrid.innerHTML = ''; // 清空舊的小視窗
        resultBody.innerHTML = ''; // 清空舊的表格內容

        racers = getSelectedAlgos().map(key => { // 每個勾選的排序法建立一個參賽者
            const algo = ALGORITHMS[key]; // 取出這個排序法的基本資料
            const steps = algo.record(baseData); // 用同一份資料產生動畫步驟（record 函式內部會自己複製一份，不會改到 baseData）
            const panel = buildPanel(algo, baseData.length); // 建立小視窗
            const row = buildResultRow(key, algo); // 建立結果表格的一列
            return { key, algo, steps, rank: 0, lastIdx: -1, ...panel, ...row }; // 展開運算子把小視窗和表格的元素一起放進這個物件
        });

        // 計算名次：步數越少名次越前面，步數相同名次相同
        racers.forEach(r => { // 每個參賽者
            r.rank = 1 + racers.filter(other => other.steps.length < r.steps.length).length; // 名次 = 1 + 比自己步數少的人數
        });
        maxTick = Math.max(...racers.map(r => r.steps.length - 1)); // 最慢的那個需要幾格（步驟從第 0 步開始，所以要減 1）
        tick = 0; // 回到第 0 格
        renderAll(); // 畫出第 0 格
    }

    // 建立一個排序法的小視窗，回傳之後要更新的元素
    function buildPanel(algo, count) { // algo：排序法基本資料；count：長條數量
        const panel = document.createElement('article'); // 每個小視窗用 <article>（獨立的一塊內容）
        panel.className = 'race-panel'; // 套用 CSS 的小視窗樣式
        panel.innerHTML = `
            <header class="panel-head">
                <span class="panel-name">${algo.name}</span>
                <span class="panel-en">${algo.en}</span>
                <span class="panel-rank">進行中</span>
            </header>
            <div class="panel-complexity">
                <span>平均 ${algo.complexity.avg}</span>
                <span>最佳 ${algo.complexity.best}</span>
                <span>最差 ${algo.complexity.worst}</span>
            </div>
            <div class="panel-stats">
                <span>比較<strong class="stat-compare">0</strong></span>
                <span>${algo.changeWord}<strong class="stat-change">0</strong></span>
                <span>步數<strong class="stat-step">0</strong></span>
            </div>
            <div class="panel-chart" role="img" aria-label="${algo.name}長條圖動畫"></div>
            <div class="panel-progress"><div class="panel-progress-bar"></div></div>`; // 用樣板字串一次寫好小視窗的結構（內容都是程式裡固定的文字，不是使用者輸入，所以可以安全使用 innerHTML）

        const chart = panel.querySelector('.panel-chart'); // 取得長條圖畫布
        const fragment = document.createDocumentFragment(); // 暫存容器，所有長條建好再一次放進畫面
        for (let i = 0; i < count; i++) { // 建立 count 根長條
            const bar = document.createElement('div'); // 每根長條是一個 <div>
            bar.className = 'bar'; // 套用 CSS 的長條樣式
            fragment.appendChild(bar); // 先放進暫存容器
        }
        chart.appendChild(fragment); // 一次把長條放進畫布
        raceGrid.appendChild(panel); // 把小視窗放進網格

        return { // 回傳之後每一格要更新的元素，存起來就不用每次都重新查找
            panel, // 小視窗本身（要切換 is-finished、is-first）
            bars: chart.children, // 所有長條
            rankEl: panel.querySelector('.panel-rank'), // 名次徽章
            compareEl: panel.querySelector('.stat-compare'), // 比較次數
            changeEl: panel.querySelector('.stat-change'), // 交換／移動／寫入次數
            stepEl: panel.querySelector('.stat-step'), // 步數
            progressEl: panel.querySelector('.panel-progress-bar') // 進度條
        };
    }

    // 建立結果表格的一列，回傳之後要更新的儲存格
    function buildResultRow(key, algo) { // key：排序法代號（查「這組資料屬於」要用）；algo：排序法基本資料
        const row = document.createElement('tr'); // 表格的一列
        row.innerHTML = `
            <td class="cell-rank">進行中</td>
            <td class="algo-name">${algo.name}</td>
            <td class="cell-step">—</td>
            <td class="cell-compare">—</td>
            <td class="cell-change">—</td>
            <td>${CASE_LABELS[getDataType()][key]}</td>
            <td>${algo.complexity.avg}</td>
            <td>${algo.complexity.best}</td>
            <td>${algo.complexity.worst}</td>`; // 名次和三個統計數字先顯示「進行中／—」，跑完才填入；後面四欄是固定的理論值
        resultBody.appendChild(row); // 放進表格
        return { // 回傳之後要更新的儲存格
            rowEl: row, // 整列（第 1 名要加上 is-first）
            rankCell: row.querySelector('.cell-rank'), // 名次
            stepCell: row.querySelector('.cell-step'), // 動畫步數
            compareCell: row.querySelector('.cell-compare'), // 比較次數
            changeCell: row.querySelector('.cell-change') // 交換／移動／寫入次數
        };
    }

    // =========================================================
    // 7. 畫面更新
    // =========================================================

    // 更新一個參賽者的小視窗和表格
    function renderRacer(r) { // r：參賽者物件
        const lastStep = r.steps.length - 1; // 這個排序法最後一步的索引
        const idx = Math.min(tick, lastStep); // 這一格要顯示第幾步：已經跑完的就一直停在最後一步
        if (idx === r.lastIdx) return; // 和上次畫的是同一步（已經跑完）就不用重畫，省效能
        r.lastIdx = idx; // 記住這次畫的是第幾步

        const step = r.steps[idx]; // 取出這一步的快照
        step.array.forEach((val, i) => { // 更新每一根長條
            const bar = r.bars[i]; // 找到對應的長條
            bar.style.height = `${val}%`; // 依數值設定高度
            const state = r.algo.classOf(step, i); // 依這個排序法的規則決定顏色
            bar.className = state ? `bar ${state}` : 'bar'; // 有狀態就加上對應的 class，沒有就只留 bar
        });

        r.compareEl.textContent = step.compares; // 更新比較次數
        r.changeEl.textContent = step.swaps; // 更新交換／移動／寫入次數（五個步驟函式都把這個數字存在 swaps）
        r.stepEl.textContent = `${idx} / ${lastStep}`; // 更新步數（目前 / 總共）
        r.progressEl.style.width = `${lastStep === 0 ? 100 : (idx / lastStep) * 100}%`; // 更新進度條（只有 1 步時直接算 100%，避免除以 0）

        const finished = idx === lastStep; // 是否已經跑完
        r.panel.classList.toggle('is-finished', finished); // 跑完就加上 is-finished（陰影變綠）
        r.panel.classList.toggle('is-first', finished && r.rank === 1); // 第 1 名再加上 is-first（陰影變金）
        r.rankEl.textContent = finished ? `第 ${r.rank} 名` : '進行中'; // 名次徽章

        r.rowEl.classList.toggle('is-first', finished && r.rank === 1); // 表格第 1 名那列變成淡金黃
        r.rankCell.textContent = finished ? `第 ${r.rank} 名` : '進行中'; // 表格的名次
        r.stepCell.textContent = finished ? lastStep : '—'; // 表格的動畫步數（跑完才填）
        r.compareCell.textContent = finished ? step.compares : '—'; // 表格的比較次數
        r.changeCell.textContent = finished ? `${step.swaps}（${r.algo.changeWord}）` : '—'; // 表格的交換／移動／寫入次數，後面註明是哪一種
        [r.rankCell, r.stepCell, r.compareCell, r.changeCell].forEach(cell => cell.classList.toggle('is-pending', !finished)); // 還沒跑完的欄位用灰色
    }

    // 更新整個畫面：所有小視窗、狀態說明列、按鈕
    function renderAll() {
        racers.forEach(renderRacer); // 每個參賽者各自更新

        // 結果表格依名次排列：已經跑完的照名次排在上面，還沒跑完的照勾選順序留在下面（按「上一步」倒回去時，列也會跟著回到原位）
        const ordered = [...racers].sort((a, b) => { // 複製一份再排序，不會改到 racers 本身的順序
            const aDone = tick >= a.steps.length - 1; // a 是否已經跑完
            const bDone = tick >= b.steps.length - 1; // b 是否已經跑完
            if (aDone !== bDone) return aDone ? -1 : 1; // 一個跑完、一個沒跑完：跑完的排前面（回傳負數代表 a 在前）
            return aDone ? a.rank - b.rank : 0; // 都跑完：名次小的排前面；都沒跑完：回傳 0 維持原本的勾選順序（名次相同時也一樣）
        });
        ordered.forEach(r => resultBody.appendChild(r.rowEl)); // appendChild 會把已經在表格裡的列「搬」到最後面，照順序搬一遍就排好了

        const done = racers.filter(r => tick >= r.steps.length - 1); // 已經跑完的參賽者
        const justDone = racers.filter(r => tick > 0 && tick === r.steps.length - 1); // 剛好在這一格跑完的參賽者
        if (tick === 0) { // 還沒開始
            raceStatus.textContent = `已產生 ${baseData.length} 筆「${DATA_NAMES[getDataType()]}」資料，${racers.length} 個排序法準備就緒，點擊「開始」同時起跑！`; // 開始前的提示
        } else if (tick >= maxTick) { // 全部跑完
            const winners = racers.filter(r => r.rank === 1).map(r => r.algo.name).join('、'); // 所有第 1 名的名字（可能有並列）
            raceStatus.textContent = `全部跑完！第 1 名是 ${winners}，只用了 ${Math.min(...racers.map(r => r.steps.length - 1))} 步。下方表格可以看完整比較。`; // 結束時的總結
        } else if (justDone.length > 0) { // 這一格有人剛跑完
            raceStatus.textContent = `第 ${tick} 步：${justDone.map(r => `${r.algo.name}跑完，拿下第 ${r.rank} 名`).join('；')}！（${done.length} / ${racers.length} 完成）`; // 宣布剛跑完的排序法
        } else { // 一般進行中
            raceStatus.textContent = `第 ${tick} 步：${done.length} / ${racers.length} 個排序法已經跑完。`; // 進度說明
        }

        btnPrev.disabled = tick === 0; // 在第 0 格時，「上一步」不能按
        btnNext.disabled = tick >= maxTick; // 全部跑完時，「下一步」不能按
        btnEnd.disabled = tick >= maxTick; // 全部跑完時，「跳到結束」也不能按
    }

    // =========================================================
    // 8. 播放控制（和單頁相同，只是把 currentStep 換成 tick、renderStep 換成 renderAll）
    // =========================================================

    // 根據播放速度計算每一格的延遲毫秒數（基準 220ms）
    function getDelay() {
        const speed = parseFloat(speedSlider.value); // 滑桿的值是字串，用 parseFloat 轉成小數
        return Math.max(15, Math.round(220 / speed)); // 速度越快延遲越短；最短不低於 15ms
    }

    // 讓 CSS 的過渡時間跟著播放速度縮短（最多 120ms，最少是延遲的 60%），快轉時顏色才跟得上
    function updateStepTime() {
        const transition = Math.min(120, Math.round(getDelay() * 0.6)); // 取「120ms」和「延遲的 60%」中比較小的那個
        document.documentElement.style.setProperty('--step-time', `${transition}ms`); // 寫到 <html> 上，覆蓋 CSS :root 裡的 --step-time
    }

    function pauseAnimation() { // 暫停播放
        isPlaying = false; // 標記成「沒有在播放」
        btnPlay.textContent = '開始'; // 按鈕文字改回「開始」
        if (timerId) { // 如果還有排定好的下一格
            clearTimeout(timerId); // 取消它
            timerId = null; // 清空計時器編號
        }
    }

    function playLoop() { // 自動播放：所有排序法前進一步，再排定下一格
        if (!isPlaying) return; // 已經被暫停就停止

        tick++; // 前進一格（每個排序法都走一步）
        renderAll(); // 畫出這一格

        if (tick >= maxTick) { // 最慢的也跑完了
            pauseAnimation(); // 停止播放
            return; // 不再排定下一格
        }

        timerId = setTimeout(playLoop, getDelay()); // 等一段時間後再呼叫自己，形成自動播放的迴圈
    }

    function startAnimation() { // 開始播放
        if (tick >= maxTick) { // 如果已經播完
            tick = 0; // 自動從頭播放
            renderAll(); // 先把畫面畫回第 0 格
        }
        isPlaying = true; // 標記成「播放中」
        btnPlay.textContent = '暫停'; // 按鈕文字改成「暫停」
        playLoop(); // 開始播放迴圈
    }

    // 播放速度顯示格式：整數補一位小數（1 → 1.0），其餘維持原樣（0.5 → 0.5、0.25 → 0.25）
    function formatSpeed(value) {
        const n = Number(value); // 字串轉成數字
        return Number.isInteger(n) ? n.toFixed(1) : String(n); // 整數就補「.0」，不是整數就直接轉回字串
    }

    // =========================================================
    // 9. 事件監聽
    // =========================================================

    // 拉桿事件
    countSlider.addEventListener('input', () => { // 拖動「資料筆數」滑桿時
        countValue.textContent = countSlider.value; // 更新旁邊顯示的筆數
        newData(); // 用新的筆數重新產生資料
    });

    speedSlider.addEventListener('input', () => { // 拖動「播放速度」滑桿時
        speedValue.textContent = formatSpeed(speedSlider.value); // 更新旁邊顯示的速度
        updateStepTime(); // 同步調整長條的過渡時間
    });

    // 勾選排序法（事件委派：只在外層容器監聽一次，裡面任何一個 checkbox 改變都會觸發）
    algoOptions.addEventListener('change', (e) => { // e.target 是被點的那個 checkbox
        if (getSelectedAlgos().length === 0) { // 把最後一個也取消勾選了
            e.target.checked = true; // 幫使用者勾回去，至少要留一個參賽者
            raceStatus.textContent = '至少要選一個排序法喔！'; // 提示原因
            return; // 不重建比賽
        }
        buildRace(); // 用同一份資料重建比賽（只改參賽者，資料不變，才能公平比較）
    });

    // 選擇資料分佈
    dataOptions.addEventListener('change', newData); // 換一種分佈就要重新產生資料

    // 控制按鈕事件
    btnReset.addEventListener('click', newData); // 按愛心：依目前分佈重新產生資料
    btnRestart.addEventListener('click', () => { // 按「重播」：同一組資料從頭播放
        pauseAnimation(); // 先停止目前的播放
        tick = 0; // 回到第 0 格
        renderAll(); // 畫出第 0 格
        startAnimation(); // 從頭開始播放
    });

    btnPlay.addEventListener('click', () => { // 按「開始／暫停」
        if (isPlaying) { // 正在播放
            pauseAnimation(); // 就暫停
        } else { // 沒在播放
            startAnimation(); // 就開始
        }
    });

    btnPrev.addEventListener('click', () => { // 按「上一步」
        pauseAnimation(); // 手動操作時先停止自動播放
        if (tick > 0) { // 還沒到第 0 格才能往回
            tick--; // 退回一格
            renderAll(); // 畫出那一格
        }
    });

    btnNext.addEventListener('click', () => { // 按「下一步」
        pauseAnimation(); // 手動操作時先停止自動播放
        if (tick < maxTick) { // 還沒全部跑完才能往前
            tick++; // 前進一格
            renderAll(); // 畫出那一格
        }
    });

    btnEnd.addEventListener('click', () => { // 按「跳到結束」（比較頁新增）
        pauseAnimation(); // 先停止自動播放
        tick = maxTick; // 直接跳到最慢的那個也跑完的那一格
        renderAll(); // 畫出最後結果
    });

    // =========================================================
    // 10. 網頁載入完成後初始化（預設 30 筆隨機資料、五個排序法全選）
    // =========================================================
    // 重新整理網頁時，部分瀏覽器（如 Firefox）會保留滑桿和勾選的狀態，
    // 所以先把畫面上的數值同步成滑桿目前的值，避免滑桿與顯示數字不一致
    countValue.textContent = countSlider.value; // 同步顯示資料筆數
    speedValue.textContent = formatSpeed(speedSlider.value); // 同步顯示播放速度
    updateStepTime(); // 依目前速度設定過渡時間

    newData(); // 產生第一組資料並建立比賽
});