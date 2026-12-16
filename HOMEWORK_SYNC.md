# 家庭作業｜裝置核准與每日英檢單字

## 本版內容
- 家長「家庭作業」裝置通行證：孩子在瀏覽器初次取得代碼，家長 Google 登入核准。核准後，同一瀏覽器繼續沿用。家長可停用或重新啟用；清除網站資料、換瀏覽器或使用無痕視窗可能需要重新核准。
- 家長登入使用獨立 Firebase Auth 命名 App，不會登出或取代同一台裝置的孩子身分。暱稱只存在專用 Firestore，核准時請只接受你認得的裝置代碼。
- LTTC 初級字表對照 200 個獨立字頭，40 組、每天 5 字，中文和短例句自編；讀音用裝置英文語音。家長設定共同起始日，日期固定為台灣時間；可回補已開放的日期。40 組出完不自動洗牌重複，仍可練習和查看以往進度。擴充只能接在字庫末尾，每次增添 5 字一組。
- 每次答一題後即在同一家庭的 iPad 和 iPhone 同步，紀錄第一次作答日期、首次答對與否、總次數及最近答對與否。答錯進待複習，答對進已學會；全部練過的字獨立保留。已有的手寫紀錄與其他課程仍沿用原本儲存，這次不會搬移或清空，也不會宣稱已同步所有手寫資料。

## 明確界線
`gateAllPages` 是網站通行體驗，不是私密靜態檔案存取控制。公開的 GitHub Pages 原始課材仍可由網路取得；Firebase 規則則會拒絕未登錄、停用的裝置讀寫私人雲端進度。未啟用時保留舊首頁的通行畫面及原有課程行為。不把現有首頁的前端通行字串當成資料保護；確認整站通行後可在下一次改版移除舊程式。若將來老師講義或私人筆跡也要禁止外部存取，請放在需要伺服器授權的儲存或網站，不能放公開 repo。不要把任何個資、配置外的憑證或家長 UID 提交到 GitHub。

## 啟用清單（專用測試或家庭課業專案，不是 KTV）
1. 確認 Firebase 專案的歸屬與專案 ID；**不要把規則部署到 KTV 或含無關資料庫的專案**。此範例為一個家庭、一份孩子進度、Firestore 原生標準模式。使用空白專案或先由所有者檢視並整合既有規則；不覆蓋共用專案。在 Firebase Authentication 啟用 Anonymous 與 Google，將 `jessieyueh.github.io` 加入 Authorized domains，若需要預覽另加入預覽網域。建立 Web App 取得瀏覽器用 Firebase config。請勿提供私密金鑰、服務帳戶或密碼。
2. 先執行下方驗收。以已核准的擁有者權限，部署到明確指定的專用專案（`firebase deploy --project <HOMEWORK_PROJECT_ID> --only firestore:rules`），核對部署結果；保留 `gateAllPages:false`。確認這組規則沒有讓任何陌生裝置或 Google 帳戶取得資料。
3. 在測試入口加入該專案的公開 Web App config，切到 `enabled:true`，由家長開 `devices/` 使用自己的 Google 帳號。畫面列出未取得權限狀態及自己的 UID。Firebase 所有者先在 Authentication 核對實際帳戶，才在 Firestore 建立 `homeworkAdmins/{該 Google UID}`，欄位 `enabled` 設為布林 `true`。無「第一個登入就是管理員」的路徑，所有瀏覽器都不能建立管理員文件。
4. 在實際 iPad、iPhone 都開 `units/gept-daily/`，由家長比對並核准兩個裝置代碼，設定單字日曆起始日。在第一台答對、答錯各一題；確認第二台看到相同紀錄，重開瀏覽器仍可用。由家長停用一台，確認該台開不了進度、另一台繼續可用，再重新核准。確認 Safari 英文發音在點擊按鈕後能播放。
5. 只有在上述驗收完成且家長同意切換後，才切換 `gateAllPages:true` 取代舊首頁通行流程。再次開首頁、英文單元及直接書籤的國語單元核對。需要回復時可先把 `gateAllPages` 設回 `false`，不會刪除進度；Firebase 規則仍保護私人資料。若要暫停新同步入口則再設 `enabled:false`。

## 自動驗收（不連正式專案）
```sh
node --test tests/gept.test.mjs
# Java 和 Firebase CLI 完成安裝後；所有套件只用於測試。
npm install --no-save --package-lock=false firebase @firebase/rules-unit-testing
firebase emulators:exec --only firestore --project demo-homework-qa 'node --test tests/homework-rules.cjs'
```
測試規則為專用家庭專案的原型，需在實際專案審閱並驗證才上線。Firebase test-only
套件及 CLI 記錄不提交；不要把模擬器設定用在正式網頁。

已在 Chromium 的獨立 iPad／iPhone 尺寸視窗，對本機 Auth + Firestore 模擬器驗證：
兩個新裝置各有不同代碼、核准後同樣收到第一組、第一台答題後另一台即時看到、
重新載入後資料仍在、重練保留首次結果、停用台立即失去權限而另一台仍可用，
且停用台不能再由國語入口使用網站通行畫面。這並非實體 iPad／iPhone Safari
或正式環境驗收。

## 英文手寫同步與家長審核

- 每日英檢在「書寫背單字」底部按「同步筆跡」送出當天有筆跡的題目。相同裝置、日期、單字及相同筆跡重送會沿用同一筆審核，重寫後再次同步才送出新版。家長批改會顯示在該題下方，與選擇題成績分開。
- 英文第三、四課在確認手寫答案後可同步單題。在「成績、家長批改與錯題」按「同步筆跡」可補傳這個瀏覽器保留的最近八輪手寫作答。請在原作答裝置操作。家長判錯會納入錯題重練。
- 家長到 `devices/#english-review` 用授權的 Google 帳號登入，選擇課程後重新整理。每日英檢顯示最近 30 筆；第三、四課從最近 100 筆結果中顯示最多 30 筆書寫題。只有原裝置與授權家長可讀原稿，只有家長可寫入雲端批改。
- Firebase 專案 `family-homework-133bb` 的 Firestore Rules 要包含 `englishDailyInk` 和 `schoolEnglish` 兩段規則以及共用的 `approvedDevice()`、`parent()`、`dateFormat()`。發布前比對線上版本並保留其他課程規則。僅部署 GitHub Pages 無法更新 Firestore 權限。
