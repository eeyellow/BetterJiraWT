# BetterJiraWT Chrome Web Store 上架表單文案清單

> 以下內容已依 Chrome Web Store 開發者後台欄位格式整理完成，可直接複製貼上使用。

---

## 1. 商店資訊 (Store Listing)

### 語言 (Language)
- 繁體中文（台灣）`zh_TW`

### 擴充功能名稱 (Title)
`BetterJiraWT`

### 簡短說明 (Summary，上限 132 字元，目前 57 字)
```
將 Jira Cloud 待辦事項改為雙欄衝刺版面，提供置中卡片檢視編輯、跨衝刺篩選、歷史衝刺查詢與快速操作，全面提升看板效率。
```

### 詳細說明 (Description)
```
BetterJiraWT 是一款專為 Jira Cloud (*.atlassian.net) 待辦事項（Backlog）頁面設計的介面增強與效率工具。它將原本單欄冗長的 Backlog 頁面改造為直覺的左右雙欄衝刺看板，並大幅優化卡片檢視、編輯與篩選體驗，讓敏捷開發團隊管理衝刺更輕鬆流暢。

✨ 核心功能亮點

1. 左右雙欄衝刺版面（20% 衝刺清單 + 80% 卡片檢視區）
• 左側固定衝刺清單：清楚列出進行中、未開始衝刺與待辦事項，即時顯示卡片數量與 Story Points 完成統計。
• 右側寬敞卡片區：頂部衝刺工具列固定置頂，向下捲動卡片清單時工具列不捲走，操作更順手。
• 支援自訂「預設 Sprint」：每次重新整理自動切換至您最常關注的衝刺。

2. 置中大型卡片檢視與所見即所得編輯 Modal
• 告別原本狹窄的右側面板，點擊卡片即以置中大視窗清楚閱讀完整資訊（支援 ESC 鍵快速關閉）。
• 內建所見即所得／Markdown 編輯器，完整支援 Jira Wiki 圖片渲染與格式化編輯。
• 詳細資訊區全欄位支援快速編輯浮窗（狀態、經辦人、類型、優先權、Story Points、Epic 等），修改即刻同步至 Jira。
• 支援附件清單檢視與下載、新增／編輯／刪除留言，以及自製快速新增卡片視窗。

3. 跨衝刺即時篩選與右鍵快捷選單
• 純前端跨 Sprint 多條件篩選（關鍵字、類型、狀態、經辦人、Epic），左側衝刺清單同步顯示各衝刺命中筆數。
• 卡片右鍵快捷選單：免開卡片即可快速變更狀態、指派經辦人、調整 Story Points、移動至其他衝刺或安全刪除卡片（含二次確認）。

4. 歷史衝刺查詢與一鍵開關
• 左側欄內建「歷史衝刺」查詢功能，隨時回顧已結束衝刺的卡片明細與達成點數。
• 點擊瀏覽器工具列圖示即可快速啟用或停用 BetterJiraWT，隨時一鍵恢復 Jira 原生版面。
• 工具列圖示依目前分頁是否符合設定網址自動切換藍／灰狀態，清楚掌握啟用情況。

🔒 隱私與安全承諾
• 僅於 Jira Cloud (*.atlassian.net) 頁面運作，不存取其他任何網站。
• 所有設定皆僅儲存於您的本機瀏覽器（chrome.storage.local 與 IndexedDB）。
• 所有資料讀取與修改皆直接透過您既有的 Jira Cloud 登入工作階段呼叫同源官方 API，絕不傳送任何資料至第三方伺服器。

---
BetterJiraWT enhances the Jira Cloud Backlog with a dual-column sprint layout, centered issue view/edit modal with WYSIWYG & Markdown support, cross-sprint client-side filtering, right-click quick actions, and closed sprint history browsing—all running 100% locally in your browser.
```

### 類別 (Category)
- `Workflow & Planning`（工作流程與規劃）

### 圖片素材檔案路徑
- **商店圖示 (128×128 PNG)**: `store-assets/store-icon-128.png`
- **宣傳截圖 (1280×800 24-bit PNG 無透明)**:
  1. `store-assets/screenshots/01-dual-column-backlog.png`
  2. `store-assets/screenshots/02-centered-issue-modal.png`
  3. `store-assets/screenshots/03-quick-actions-and-filters.png`
  4. `store-assets/screenshots/04-history-sprint-and-popup.png`
- **小型宣傳圖塊 (440×280 24-bit PNG 無透明)**: `store-assets/promo-tile-440x280.png`

### 網址 (URLs)
- **首頁網址 (Homepage URL)**: `https://github.com/eeyellow/BetterJiraWT`
- **支援網址 (Support URL)**: `https://github.com/eeyellow/BetterJiraWT/issues`

---

## 2. 隱私權做法 (Privacy Practices)

### 單一用途說明 (Single purpose description)
```
Transforms the Jira Cloud (*.atlassian.net) Backlog page into a dual-column sprint workspace with centered issue viewing/editing, cross-sprint filtering, quick-edit controls, and closed sprint history viewing to improve agile board productivity.
```

### 權限使用理由 (Permission Justifications)

#### `storage`
```
Used to persist user-configured preferences locally in chrome.storage.local (target Jira Cloud backlog URL, default sprint keyword, custom assignee filter list, and extension enabled/disabled toggle) across browser sessions and synchronize state between the popup, content scripts, and background service worker.
```

#### `activeTab`
```
Used only when the user explicitly clicks the "Use Current Tab URL" button inside the extension popup to autofill the Jira Cloud backlog URL from the currently active browser tab.
```

#### `scripting`
```
Used on extension install or update (chrome.runtime.onInstalled) to inject the extension's local content scripts and CSS stylesheet into already-open *.atlassian.net tabs so users can immediately see the enhanced layout without manually reloading open Jira tabs.
```

#### Host Permission (`*://*.atlassian.net/*`)
```
Strictly scoped to Jira Cloud (*.atlassian.net) so the extension can enhance the Jira Backlog DOM into a two-column sprint layout, dynamically update the toolbar icon state for matching Jira board tabs, and make same-origin Jira Cloud REST/Agile API requests using the user's existing authenticated Jira session for viewing and editing issues.
```

### 遠端程式碼 (Are you using remote code?)
- 選擇：**No, I am not using remote code**（所有 JavaScript 與 CSS 皆打包於擴充套件本機檔案中）

### 資料使用揭露 (Data Usage)
- 本擴充功能**不向開發者或任何第三方收集或傳送使用者資料**（所有資料存取皆為本機瀏覽器內即時處理）。
- 勾選全部 3 項開發者認證聲明（不出售資料、僅用於核心功能、不用於信用評估或放貸）。

### 隱私權政策網址 (Privacy policy URL)
```
https://github.com/eeyellow/BetterJiraWT/blob/main/PRIVACY.md
```
> 提醒：送審前請將 `PRIVACY.md` commit 並 `git push` 至 GitHub（並確認該 repo 或對應的 GitHub Pages 為公開可存取，否則 Google 審核人員無法開啟隱私權政策連結）。

---

## 3. 發行設定 (Distribution)

- **能見度 (Visibility)**: **Unlisted（不公開）** — 僅限持有商店連結的使用者檢視與安裝，不會出現在 Chrome 商店搜尋結果中。
- **發行地區 (Regions)**: 所有地區（All regions）或依團隊所在地區勾選。
