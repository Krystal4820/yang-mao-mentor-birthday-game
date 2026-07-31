/* =====================================================================
   順順羊生日網站  設定檔 CONFIG
   ---------------------------------------------------------------------
   這個檔案是「所有你要自訂的內容」都放在這裡，
   改完存檔、重新整理網頁就會生效，不用動其他程式碼。
   （TODO 標記的地方是最需要你填入正確資料的）
   ===================================================================== */

const CONFIG = {

  /* -------------------------------------------------------------------
     第一頁：LOGIN 登入密碼
     提示會顯示：密碼是「費用申請系統測試機密碼 (YYYYMMDD)」
     密碼會自動抓「系統當日日期」，格式為 YYYYMMDD（例如 20260710）
  ------------------------------------------------------------------- */
  loginPassword: (() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}${m}${day}`;
  })(), // 自動抓系統當日日期 YYYYMMDD

  /* -------------------------------------------------------------------
     第二頁：12 塊拼圖（每塊點進去先看連結資料夾，再回答問題）
     - link         : 資料夾連結（裡面放這題相關的東西、提示；要先點進去看才解得出來）
     - image        : 「還沒解開」時正方形上的圖片路徑（留空 "" 會依季節顯示主題色）
     - pieceImage   : 「答對解開後」正方形要顯示的拼圖片圖片
                      （把圖片放進 images 資料夾，檔名照下面 4 欄 × 3 列：
                       第1排 R1_C1 R1_C2 R1_C3 R1_C4／第2排 R2_C1…／第3排 R3_C1…）
     - title        : 正方形上顯示的小標題（可留空）
     - question     : 點進去要問的問題
     - options      : 4 個選項（Kahoot 4 選 1）。顯示順序＝
                      ①紅色▲　②藍色◆　③黃色●　④綠色■
     - correctIndex : 正確答案是第幾個選項（0=①紅 1=②藍 2=③黃 3=④綠）
     - locationHint : 答對後告訴 MENTOR「實體拼圖藏在公司哪裡」
     - locationImage: 「禮物盒/拼圖擺放位置的真實照片」（放進 images 資料夾，
                      例如 "images/禮物盒位置_01.png"；留空 "" 則不顯示照片）

     一開始 12 格底色依季節主題（春/夏/秋/冬）：
       第 2,3,4 塊 → 春　第 5,6,7 塊 → 夏　第 8,9,10 塊 → 秋　第 11,12,1 塊 → 冬
  ------------------------------------------------------------------- */
  page2Puzzles: [
    { link: "https://drive.google.com/file/d/11pfEuiJwYaRmPUrA_WI22Bzv_9Fru7xz/view?usp=sharing", image: "images/季節_01.svg", pieceImage: "images/拼圖片_R1_C1.png", title: "01", question: "問題一：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 2, locationHint: "拼圖藏在：___", locationImage: "images/藏在第10題的紙條裡.jpg" },
    { link: "https://drive.google.com/file/d/1DwxhYnXP126ditH7hsZc5aTl8HFEhzvX/view?usp=drive_link", image: "images/季節_02.svg", pieceImage: "images/拼圖片_R1_C2.png", title: "02", question: "問題二：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 3, locationHint: "拼圖藏在：___", locationImage: "images/禮物盒位置_02.jpg" },
    { link: "https://drive.google.com/file/d/14jX952HsyMKqtRW9p7_ETLCPTte3I-Ur/view?usp=drive_link", image: "images/季節_03.svg", pieceImage: "images/拼圖片_R1_C3.png", title: "03", question: "問題三：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 0, locationHint: "拼圖藏在：___", locationImage: "images/禮物盒位置_03.jpg" },
    { link: "https://drive.google.com/file/d/1f8HjdrydcVFcYIo6p_G_1N99iRwqZI-u/view?usp=drive_link", image: "images/季節_04.svg", pieceImage: "images/拼圖片_R1_C4.png", title: "04", question: "問題四：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 1, locationHint: "拼圖藏在：___", locationImage: "images/藏在第3題的紙條裡.jpg" },
    { link: "https://drive.google.com/file/d/1LP6J1rzqCKU8sEUdVISAIhw7bXhVCyox/view?usp=drive_link", image: "images/季節_05.svg", pieceImage: "images/拼圖片_R2_C1.png", title: "05", question: "問題五：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 1, locationHint: "拼圖藏在：___", locationImage: "images/禮物盒位置_05.jpg" },
    { link: "https://drive.google.com/file/d/1U1rvu6AR78PXNAgVy2SYeoKUtmmnnyJy/view?usp=drive_link", image: "images/季節_06.svg", pieceImage: "images/拼圖片_R2_C2.png", title: "06", question: "問題六：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 2, locationHint: "拼圖藏在：___", locationImage: "images/禮物盒位置_06.jpg" },
    { link: "https://drive.google.com/file/d/1PuLVzj8Rd2ZyFH1gKTIZ1BXrgsRoghjE/view?usp=drive_link", image: "images/季節_07.svg", pieceImage: "images/拼圖片_R2_C3.png", title: "07", question: "問題七：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 0, locationHint: "拼圖藏在：___", locationImage: "images/禮物盒位置_07.jpg" },
    { link: "https://drive.google.com/file/d/1NiUVltznEHvx6lZRvueEK3pgMA3oFVMZ/view?usp=drive_link", image: "images/季節_08.svg", pieceImage: "images/拼圖片_R2_C4.png", title: "08", question: "問題八：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 3, locationHint: "拼圖藏在：___", locationImage: "images/禮物盒位置_08.jpg" },
    { link: "https://drive.google.com/file/d/1iSVqBZlfLvwNlYZ9CD2i9o1s1msvOb3k/view?usp=drive_link", image: "images/季節_09.svg", pieceImage: "images/拼圖片_R3_C1.png", title: "09", question: "問題九：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 3, locationHint: "拼圖藏在：___", locationImage: "images/藏在第8題的紙條裡.jpg" },
    { link: "https://drive.google.com/file/d/1COpMzbYnSDDglL8WKw8ewiT97WHfUISz/view?usp=drive_link", image: "images/季節_10.svg", pieceImage: "images/拼圖片_R3_C2.png", title: "10", question: "問題十：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 1, locationHint: "拼圖藏在：___", locationImage: "images/禮物盒位置_10.jpg" },
    { link: "https://drive.google.com/file/d/1Y1DllbxWlzK8xzyAyLiRjF3U0DOmFkkW/view?usp=drive_link", image: "images/季節_11.svg", pieceImage: "images/拼圖片_R3_C3.png", title: "11", question: "問題十一：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 0, locationHint: "拼圖藏在：___", locationImage: "images/藏在第2題的紙條裡.jpg" },
    { link: "https://drive.google.com/file/d/1LvlBRhq7QZFShCwYEurNdqvlsULjebgp/view?usp=drive_link", image: "images/季節_12.svg", pieceImage: "images/拼圖片_R3_C4.png", title: "12", question: "問題十二：___？", options: ["選項A", "選項B", "選項C", "選項D"], correctIndex: 2, locationHint: "拼圖藏在：___", locationImage: "images/禮物盒位置_12.jpg" },
  ],

  /* -------------------------------------------------------------------
     第三頁（彈跳視窗）：實體拼圖 QR CODE 動畫最後跳出的密碼
  ------------------------------------------------------------------- */
  qrCodePassword: "1983", // TODO 改成動畫最後跳出的密碼

  /* -------------------------------------------------------------------
     第四頁（＝導覽第 3 頁）：12 塊正方形
     - image         : 「還沒解開」時正方形顯示的「實體拼圖 🧩 照片」
                       （放進 images 資料夾，例如 "images/實體拼圖_01.jpg"）
     - correctNumber : 這一格要輸入的「實體拼圖對應編號」
     - numberImage   : 「輸入正確編號後」正方形改顯示的「數字圖片」
                       （放進 images 資料夾，例如 "images/數字_01.png"）
     ※ 此頁不產生任何連結
     （預設編號 20,83,8,17,19,16,6,13,0,5,2,3 對應第五頁的數學題）
  ------------------------------------------------------------------- */
  page4Puzzles: [
    { image: "images/實體拼圖_01.jpg", correctNumber: "20", numberImage: "images/01_數字20.png" },
    { image: "images/實體拼圖_02.jpg", correctNumber: "43", numberImage: "images/04_數字43.png" },
    { image: "images/實體拼圖_03.jpg", correctNumber: "12",  numberImage: "images/07_數字12.png" },
    { image: "images/實體拼圖_04.jpg", correctNumber: "85", numberImage: "images/10_數字85.png" },
    { image: "images/實體拼圖_05.jpg", correctNumber: "19", numberImage: "images/02_數字19.png" },
    { image: "images/實體拼圖_06.jpg", correctNumber: "8", numberImage: "images/05_數字8.png" },
    { image: "images/實體拼圖_07.jpg", correctNumber: "7",  numberImage: "images/08_數字7.png" },
    { image: "images/實體拼圖_08.jpg", correctNumber: "6", numberImage: "images/11_數字6.png" },
    { image: "images/實體拼圖_09.jpg", correctNumber: "0",  numberImage: "images/03_數字0.png" },
    { image: "images/實體拼圖_10.jpg", correctNumber: "17",  numberImage: "images/06_數字17.png" },
    { image: "images/實體拼圖_11.jpg", correctNumber: "83",  numberImage: "images/09_數字83.png" },
    { image: "images/實體拼圖_12.jpg", correctNumber: "13",  numberImage: "images/12_數字13.png" },
  ],

  /* -------------------------------------------------------------------
     第三頁：解開全部 12 個數字後，會在數字之間的空白處出現「加減乘除符號」
     直式讀（每一「直行」＝第五頁的一個提示算式）：
       第1行：20 − 19 + 0
       第2行：43 + 8 ÷ 17
       第3行：12 × 7 − 83
       第4行：85 + 6 ÷ 13
     rowAB = 第1排與第2排之間的 4 個符號（左→右）
     rowBC = 第2排與第3排之間的 4 個符號（左→右）
  ------------------------------------------------------------------- */
  page4Operators: {
    rowAB: ["−", "+", "×", "+"],
    rowBC: ["+", "÷", "−", "÷"],
  },

  /* -------------------------------------------------------------------
     第三頁（新增環節）：彩券接龍
     解開全部 12 個數字後，先「不出現」加減乘除符號，
     要先把上面的 12 個數字，用「拖曳」的方式由小到大排進下面的接龍區。
     - 正確位置：格子變綠框　- 錯誤位置：輕微搖動
     - 全部排好：播放成功動畫，接著才出現加減乘除符號
     （下面兩行是接龍區的標題與說明文字，可自行修改）
  ------------------------------------------------------------------- */
  page4Chain: {
    title: "🎟️ 彩券接龍 ・ 由小到大排列",
    desc: "把上面解開的 12 個數字，用拖曳的方式「由小到大」排進下面的彩券接龍區！",
  },

  /* -------------------------------------------------------------------
     第五頁（彈跳視窗）：4 位數密碼題（因為以前是數學家教）   + - × ÷ 符號皆有
     每個按鈕會跳出提示畫面，最後把 4 位數字組合起來 = finalPassword
     答案：20-19+0=1 / (43+8)÷17=3 / 12×7-83=1 / (85+6)÷13=7  → 1317
  ------------------------------------------------------------------- */
  page5MathHints: [
    { buttonLabel: "第一位數字提示", question: "20 - 19 + 0 = ？" },
    { buttonLabel: "第二位數字提示", question: "(43 + 8) ÷ 17 = ？" },
    { buttonLabel: "第三位數字提示", question: "12 × 7 - 83 = ？" },
    { buttonLabel: "第四位數字提示", question: "(85 + 6) ÷ 13 = ？" },
  ],
  page5Password: "1317", // TODO 4 位數密碼（對應上面 4 題答案）

  /* -------------------------------------------------------------------
     第六頁：通關密語提示
  ------------------------------------------------------------------- */
  finalRiddle: {
    buttonLabel: "通關密語",
    hintLines: [
      "2017",
      "是你來到這間公司的那一年",
      "1983 / 08 / 06　2000 / 08 / 19",
      "兩個生日相差：",
      "13 天　17 年",
      "將「天」放前面、「年」放後面",
      "組成最後的四位數密語 1317（一聲一起）",
      "看到這組數字，有沒有想到一句話呢？",
      "平常邀 mentor 一起做些什麼",
      "偶爾可能要多問幾聲才會成功🤣",
      "但今天壽星最大",
      "只要回答一聲「一起」就好！",
      "請把通關密語唸出來",
      "一起解鎖最後的生日驚喜吧！🎂✨",
      "也謝謝 mentor 願意陪我完成",
      "今年生日的一個小小願望：",
      "和 mentor 一起過生日！🎂",
      "我們的生日剛好只差 13 天",
      "所以這次不只是你的生日驚喜",
      "也是屬於兩位八月壽星的特別回憶✨",
      "希望今天的開心",
      "可以像周華健《朋友》裡「一起走」的感覺一樣",
      "不要隨著遊戲結束就消失",
      "而是留在回憶裡久一點、再久一點",
      "以後偶爾想起今天🎂✨",
      "還是會忍不住笑一下🤣🎉",
      "羊(楊)毛 MENTOR",
      "✨🎂！生日快樂！🎂✨",
      "✨🎂！HAPPY BIRTHDAY！🎂✨",
      "✨🎂！月(天)月(天)幸(開)福(心)！🎂✨",
      "(也有暗藏在接龍題牌卡下面的文字祝福彩蛋唷~)"
    ],
  },
};
