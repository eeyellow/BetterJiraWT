# BetterJiraWT 隱私權政策 / Privacy Policy

**最後更新日期 / Last Updated:** 2026-12-07

## 繁體中文

BetterJiraWT（以下簡稱「本擴充功能」）非常重視您的隱私權。本政策說明本擴充功能如何存取、使用與儲存資料。

### 1. 資料收集與儲存
本擴充功能**不會**收集、上傳、追蹤或分享任何個人識別資訊（PII）至開發者或任何第三方伺服器。

本擴充功能僅會將您主動輸入的個人化設定儲存於您本機瀏覽器的 `chrome.storage.local` 與 `IndexedDB` 中，包含：
- 您設定的 Jira Cloud 待辦事項（Backlog）頁面網址
- 預設自動切換的 Sprint 名稱或關鍵字
- 您手動新增的常用經辦人名單（名稱與 Email，僅供看板前端快速篩選比對使用）
- 擴充功能啟用／停用開關狀態

### 2. 網頁內容與 Jira API 存取
本擴充功能僅在您開啟符合設定的 Jira Cloud（`*.atlassian.net`）頁面時運作：
- 讀取並重組頁面 DOM，將待辦事項改為雙欄衝刺版面與置中卡片檢視／編輯視窗。
- 直接透過您瀏覽器既有的 Jira Cloud 登入工作階段，僅向**目前所處的同一網域**（`*.atlassian.net`）之 Jira REST / Agile API 進行讀取與編輯操作（例如查詢衝刺卡片、檢視歷史衝刺、更新狀態／經辦人／Story Points、留言、建立或刪除卡片）。
- 所有資料處理皆在您的瀏覽器本機端即時完成，絕不會傳送至任何第三方伺服器。

### 3. 權限使用說明
- `storage`：於本機保存您的擴充功能設定。
- `activeTab`：當您在擴充功能選單點擊「帶入目前分頁網址」時，讀取當前分頁網址以利快速設定。
- `scripting`：於安裝或更新擴充功能時，將樣式與腳本注入已開啟的 Jira Cloud 分頁，不需手動重新載入即可使用。
- 主機權限（`*://*.atlassian.net/*`）：僅於 Jira Cloud 頁面套用雙欄介面增強、同步工具列圖示狀態及呼叫同源 Jira API。

### 4. 資料保存與刪除
所有設定資料均僅保留於您的本機瀏覽器中。您隨時可以透過擴充功能選單清除設定，或直接移除本擴充功能，所有本機資料將隨即清除。

### 5. 聯絡方式
如對本隱私權政策有任何疑問，請透過 GitHub 專案頁面聯繫開發者：
https://github.com/eeyellow/BetterJiraWT/issues

---

## English

BetterJiraWT ("the Extension") respects your privacy. This Privacy Policy explains how the Extension accesses, uses, and stores data.

### 1. Data Collection and Local Storage
The Extension does **not** collect, transmit, track, sell, or share any personal data with the developer or any third-party servers.

Only user-configured preferences are stored **locally** in your browser (`chrome.storage.local` and `IndexedDB`):
- Your configured Jira Cloud Backlog URL
- Your preferred default Sprint name or keyword
- Custom assignee list entries (name and optional email) that you manually enter for local client-side filtering
- Extension enabled/disabled toggle state

### 2. Website Content and Jira API Access
The Extension operates exclusively on Jira Cloud (`*.atlassian.net`) pages:
- Reads and enhances the Jira Backlog DOM to provide a two-column sprint layout, cross-sprint filtering, quick-edit controls, and a centered issue detail/edit modal.
- Communicates **strictly with the same-origin Jira Cloud REST/Agile API** (`window.location.origin` on `*.atlassian.net`) using your existing authenticated browser session to load sprint/issue details and perform user-initiated edits (status, assignee, story points, comments, sprint moves, issue creation/deletion).
- All processing happens entirely client-side inside your browser. No data is ever sent to any external or third-party endpoint.

### 3. Permissions Justification
- `storage`: Persists user settings locally across browser sessions.
- `activeTab`: Reads the current tab URL only when the user clicks "Use Current Tab URL" in the extension popup.
- `scripting`: Injects the extension's scripts and styles into already-open `*.atlassian.net` tabs upon installation or update.
- Host permissions (`*://*.atlassian.net/*`): Scoped strictly to Jira Cloud to render UI enhancements, update the toolbar icon state for matched Jira boards, and call same-origin Jira APIs.

### 4. Data Retention and Deletion
All preferences remain solely on your device. You can clear settings at any time via the extension popup or uninstall the Extension to permanently remove all locally stored data.

### 5. Contact
For questions regarding this Privacy Policy, please open an issue on GitHub:
https://github.com/eeyellow/BetterJiraWT/issues
