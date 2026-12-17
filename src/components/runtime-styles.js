/**
 * @fileoverview 執行期關鍵 CSS 樣式動態注入模組
 * 確保擴充功能關鍵圖示、收合按鈕、歷史衝刺與雙欄樣式即時生效，避免瀏覽器 CSS 快取延遲。
 * @module components/runtime-styles
 */

(() => {
  const BetterJira = (typeof window !== 'undefined' ? window : global).BetterJira =
    (typeof window !== 'undefined' ? window : global).BetterJira || {};

  /**
   * 確保關鍵圖示與歷史衝刺樣式即時注入頁面 (即使瀏覽器快取舊版 styles.css 也能立即呈現收合圖示與歷史 Sprint 介面)
   */
  function ensureRuntimeCriticalStyles() {
    const { RUNTIME_STYLE_ID } = BetterJira.Constants;
    if (document.getElementById(RUNTIME_STYLE_ID)) return;
    const styleEl = document.createElement('style');
    styleEl.id = RUNTIME_STYLE_ID;
    styleEl.textContent = `
      :root {
        --bjwt-sidebar-font: 'JetBrains Mono', 'Cascadia Mono', 'SF Mono', 'SFMono-Regular', ui-monospace, Menlo, Monaco, Consolas, 'Liberation Mono', 'Noto Sans Mono CJK TC', 'PingFang TC', 'Microsoft JhengHei', 'Noto Sans TC', monospace;
      }
      html[data-betterjira-layout="two-column"] #bjwt-sprint-sidebar,
      html[data-betterjira-layout="two-column"] #bjwt-sprint-sidebar *,
      html[data-betterjira-layout="two-column"] [data-bjwt-sprint-branch="true"][data-bjwt-sprint-active="true"],
      .bjwt-history-sprint-container,
      .bjwt-history-sprint-container *,
      .bjwt-active-sprint-custom-view,
      .bjwt-active-sprint-custom-view * {
        font-family: var(--bjwt-sidebar-font) !important;
        font-variant-numeric: tabular-nums !important;
      }
      .bjwt-icon-svg {
        display: inline-block !important;
        vertical-align: middle !important;
        flex-shrink: 0 !important;
        overflow: visible !important;
      }
      .bjwt-sidebar-collapse-btn {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 4px !important;
        height: 26px !important;
        padding: 0 8px !important;
        border: 1px solid var(--ds-border-bold, #738496) !important;
        border-radius: 5px !important;
        background: var(--ds-surface-raised, #22272b) !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        visibility: visible !important;
        opacity: 1 !important;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.16) !important;
      }
      .bjwt-sidebar-collapse-btn:hover {
        background: var(--ds-background-selected, rgba(12, 102, 228, 0.2)) !important;
        color: var(--ds-text-selected, #579dff) !important;
        border-color: var(--ds-border-selected, #579dff) !important;
      }
      .bjwt-sidebar-expand-btn {
        display: none !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 8px !important;
        width: 38px !important;
        padding: 12px 4px !important;
        border: 1px solid var(--ds-border-selected, #579dff) !important;
        border-radius: 8px !important;
        background: var(--ds-surface-raised, #22272b) !important;
        color: var(--ds-text-selected, #579dff) !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        cursor: pointer !important;
        box-shadow: 0 2px 8px rgba(12, 102, 228, 0.25) !important;
      }
      html[data-betterjira-layout="two-column"] #bjwt-sprint-sidebar[data-bjwt-collapsed="true"] {
        flex: 0 0 38px !important;
        width: 38px !important;
        max-width: 38px !important;
        min-width: 38px !important;
        height: auto !important;
        max-height: none !important;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        overflow: visible !important;
      }
      html[data-betterjira-layout="two-column"] #bjwt-sprint-sidebar[data-bjwt-collapsed="true"] .bjwt-sidebar-header,
      html[data-betterjira-layout="two-column"] #bjwt-sprint-sidebar[data-bjwt-collapsed="true"] .bjwt-sprint-list {
        display: none !important;
      }
      html[data-betterjira-layout="two-column"] #bjwt-sprint-sidebar[data-bjwt-collapsed="true"] .bjwt-sidebar-expand-btn {
        display: flex !important;
      }
      html[data-betterjira-layout="two-column"] [data-bjwt-layout-host="true"][data-bjwt-sidebar-collapsed="true"] [data-bjwt-sprint-branch="true"][data-bjwt-sprint-active="true"],
      html[data-betterjira-layout="two-column"] [data-bjwt-layout-host="true"][data-bjwt-sidebar-collapsed="true"] [data-bjwt-sprint-header-partner="true"][data-bjwt-sprint-active="true"] {
        flex: 1 1 calc(100% - 54px) !important;
        width: calc(100% - 54px) !important;
        max-width: calc(100% - 54px) !important;
      }
      .bjwt-sidebar-header-actions {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        flex: 0 0 auto !important;
      }
      .bjwt-history-trigger-btn {
        flex: 0 0 auto !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 26px !important;
        height: 26px !important;
        padding: 0 !important;
        border: 1px solid var(--ds-border-warning, #f59e0b) !important;
        border-radius: 5px !important;
        background: var(--ds-background-warning-subtle, rgba(245, 158, 11, 0.12)) !important;
        color: var(--ds-text-warning, #f59e0b) !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        cursor: pointer !important;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.16) !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-history-trigger-btn:hover {
        background: var(--ds-background-warning-hovered, rgba(245, 158, 11, 0.25)) !important;
        border-color: var(--ds-border-warning-hovered, #fbbf24) !important;
        color: var(--ds-text-warning-hovered, #fbbf24) !important;
      }
      html[data-betterjira-layout="two-column"] [data-bjwt-sprint-branch="true"][data-bjwt-sprint-active="true"]:has(.bjwt-history-sprint-container) {
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        padding-right: 0 !important;
      }
      .bjwt-active-sprint-custom-view {
        width: 100% !important;
        height: 100% !important;
        max-height: 100% !important;
        min-height: 0 !important;
        flex: 1 1 auto !important;
        display: flex !important;
        flex-direction: column !important;
        box-sizing: border-box !important;
      }
      .bjwt-history-sprint-container {
        display: flex !important;
        flex-direction: column !important;
        flex: 0 1 auto !important;
        max-height: 100% !important;
        min-height: 0 !important;
        width: 100% !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
        border: 1px solid var(--ds-border, #dfe1e6) !important;
        border-top: 1px solid var(--ds-border, #dfe1e6) !important;
        border-radius: 6px !important;
      }
      .bjwt-history-sprint-banner {
        flex: 0 0 auto !important;
        position: sticky !important;
        top: 0 !important;
        z-index: 20 !important;
        border: 1px solid var(--ds-border, #dfe1e6) !important;
        border-radius: 6px !important;
      }
      .bjwt-sprint-scroll-body {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        overscroll-behavior: contain !important;
        padding-right: 4px !important;
        box-sizing: border-box !important;
      }
      .bjwt-sprint-scroll-body::-webkit-scrollbar {
        width: 8px;
      }
      .bjwt-sprint-scroll-body::-webkit-scrollbar-track {
        background: transparent;
      }
      .bjwt-sprint-scroll-body::-webkit-scrollbar-thumb {
        background: rgba(9, 30, 66, 0.24);
        border-radius: 999px;
      }
      .bjwt-sprint-scroll-body::-webkit-scrollbar-thumb:hover {
        background: rgba(9, 30, 66, 0.42);
      }
      .bjwt-sprint-section-header {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
        padding: 9px 12px !important;
        font-size: 13.5px !important;
        font-weight: 700 !important;
        letter-spacing: 0.2px !important;
        line-height: 1.4 !important;
        border-bottom: 1px solid var(--ds-border, #dfe1e6) !important;
        cursor: pointer !important;
        user-select: none !important;
        transition: background 0.15s ease, filter 0.15s ease, border-color 0.15s ease !important;
      }
      .bjwt-sprint-section-header:hover {
        filter: brightness(0.96) !important;
      }
      .bjwt-sprint-section-header:focus-visible {
        outline: 2px solid var(--ds-border-focused, #2684ff) !important;
        outline-offset: -2px !important;
      }
      .bjwt-section-header-left {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        min-width: 0 !important;
      }
      .bjwt-section-title-text {
        font-size: 13.5px !important;
        font-weight: 700 !important;
        letter-spacing: 0.2px !important;
        white-space: nowrap !important;
      }
      .bjwt-section-count-badge {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        min-width: 19px !important;
        height: 19px !important;
        padding: 0 6px !important;
        border-radius: 999px !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        line-height: 1 !important;
        flex-shrink: 0 !important;
      }
      .bjwt-section-toggle-icon {
        width: 14px !important;
        height: 14px !important;
        flex-shrink: 0 !important;
        transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
        transform: rotate(0deg) !important;
        color: inherit !important;
        opacity: 0.75 !important;
      }
      .bjwt-sprint-section-header:hover .bjwt-section-toggle-icon {
        opacity: 1 !important;
      }
      .bjwt-sprint-section-header.is-collapsed .bjwt-section-toggle-icon {
        transform: rotate(-90deg) !important;
      }
      .bjwt-sprint-section-body {
        display: flex !important;
        flex-direction: column !important;
      }
      .bjwt-sprint-section-body.is-collapsed {
        display: none !important;
      }
      .bjwt-sprint-section-header.live-section {
        background: rgba(22, 163, 74, 0.08) !important;
        color: var(--ds-text, #14532d) !important;
        border-top: 1px solid rgba(22, 163, 74, 0.25) !important;
        border-bottom: 1px solid rgba(22, 163, 74, 0.25) !important;
      }
      .bjwt-sprint-section-header.live-section .bjwt-section-count-badge {
        background: rgba(22, 163, 74, 0.18) !important;
        color: #15803d !important;
      }
      .bjwt-sprint-section-header.future-section {
        background: rgba(37, 99, 235, 0.08) !important;
        color: var(--ds-text-accent-blue, #1d4ed8) !important;
        border-top: 1px solid rgba(37, 99, 235, 0.25) !important;
        border-bottom: 1px solid rgba(37, 99, 235, 0.25) !important;
      }
      .bjwt-sprint-section-header.future-section .bjwt-section-count-badge {
        background: rgba(37, 99, 235, 0.16) !important;
        color: #1d4ed8 !important;
      }
      .bjwt-sprint-section-header.history-section {
        background: rgba(245, 158, 11, 0.14) !important;
        color: var(--ds-text-warning, #92400e) !important;
        border-top: 2px solid rgba(245, 158, 11, 0.35) !important;
        border-bottom: 1px solid rgba(245, 158, 11, 0.35) !important;
      }
      .bjwt-sprint-section-header.history-section .bjwt-section-count-badge {
        background: rgba(245, 158, 11, 0.2) !important;
        color: #92400e !important;
      }
      .bjwt-status-dot {
        width: 8px !important;
        height: 8px !important;
        border-radius: 50% !important;
        flex-shrink: 0 !important;
        display: inline-block !important;
      }
      .bjwt-status-dot.live-dot,
      .bjwt-status-dot.live-item-dot,
      .bjwt-status-dot.active-dot,
      .bjwt-status-dot.active-item-dot {
        background: #16a34a !important;
        box-shadow: 0 0 0 2.5px rgba(22, 163, 74, 0.22) !important;
      }
      .bjwt-status-dot.future-dot,
      .bjwt-status-dot.future-item-dot {
        background: #2563eb !important;
        box-shadow: 0 0 0 2.5px rgba(37, 99, 235, 0.2) !important;
      }
      .bjwt-sprint-tab-left {
        display: flex !important;
        align-items: center !important;
        gap: 7px !important;
        min-width: 0 !important;
        flex: 1 1 auto !important;
      }
      .bjwt-sprint-tab-right {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        flex-shrink: 0 !important;
      }
      .bjwt-sprint-tab-badge,
      .bjwt-sprint-tab.active .bjwt-sprint-tab-badge {
        flex-shrink: 0 !important;
        padding: 2px 7px !important;
        border-radius: 999px !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        background: var(--ds-background-neutral, #ebecf0) !important;
        color: var(--ds-text-subtle, #42526e) !important;
      }
      .bjwt-sprint-tab.bjwt-sprint-tab-history {
        background: rgba(245, 158, 11, 0.07) !important;
        border-left: 3px dashed #f59e0b !important;
        border-bottom: 1px solid var(--ds-border, rgba(245, 158, 11, 0.2)) !important;
        color: var(--ds-text, #f59e0b) !important;
      }
      .bjwt-sprint-tab.bjwt-sprint-tab-history:hover {
        background: rgba(245, 158, 11, 0.16) !important;
      }
      .bjwt-sprint-tab.bjwt-sprint-tab-history.active {
        background: rgba(245, 158, 11, 0.24) !important;
        color: #f59e0b !important;
        border-left: 4px solid #f59e0b !important;
        font-weight: 700 !important;
      }
      .bjwt-closed-pill {
        padding: 1px 6px !important;
        border-radius: 4px !important;
        font-size: 10px !important;
        font-weight: 700 !important;
        background: rgba(245, 158, 11, 0.2) !important;
        color: #f59e0b !important;
        border: 1px solid rgba(245, 158, 11, 0.45) !important;
      }
      .bjwt-sprint-tab.bjwt-sprint-tab-history.active .bjwt-closed-pill {
        background: #d97706 !important;
        color: #ffffff !important;
        border-color: #d97706 !important;
      }
      .bjwt-history-remove-btn {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 18px !important;
        height: 18px !important;
        border-radius: 50% !important;
        font-size: 11px !important;
        color: var(--ds-text-subtle, #f59e0b) !important;
        opacity: 0.75 !important;
      }
      .bjwt-history-remove-btn:hover {
        opacity: 1 !important;
        background: rgba(245, 158, 11, 0.28) !important;
      }
      .bjwt-active-create-btn {
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        height: 28px !important;
        padding: 0 12px !important;
        border: 1px solid #0c66e4 !important;
        border-radius: 5px !important;
        background: #0c66e4 !important;
        color: #ffffff !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-active-create-btn:hover {
        background: #0052cc !important;
        border-color: #0052cc !important;
        box-shadow: 0 1px 3px rgba(12, 102, 228, 0.4) !important;
      }
      .bjwt-active-start-btn {
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        height: 28px !important;
        padding: 0 12px !important;
        border: 1px solid #2563eb !important;
        border-radius: 5px !important;
        background: #2563eb !important;
        color: #ffffff !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-active-start-btn:hover {
        background: #1d4ed8 !important;
        border-color: #1d4ed8 !important;
        box-shadow: 0 1px 3px rgba(37, 99, 235, 0.4) !important;
      }
      .bjwt-active-create-card-row {
        margin-top: 10px !important;
        padding: 4px 0 !important;
      }
      .bjwt-active-inline-create-btn {
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 8px !important;
        width: 100% !important;
        padding: 10px 14px !important;
        border: 1px dashed var(--ds-border, #38414a) !important;
        border-radius: 6px !important;
        background: transparent !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
        box-sizing: border-box !important;
      }
      .bjwt-active-inline-create-btn:hover {
        background: var(--ds-surface-hovered, rgba(255, 255, 255, 0.05)) !important;
        border-color: #579dff !important;
        color: #579dff !important;
      }
      .bjwt-active-inline-create-form {
        background: var(--ds-surface-overlay, #22272b) !important;
        border: 1px solid var(--ds-border-focused, #579dff) !important;
        border-radius: 6px !important;
        padding: 8px 10px !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2) !important;
      }
      .bjwt-inline-create-input-wrap {
        width: 100% !important;
      }
      .bjwt-inline-create-input {
        width: 100% !important;
        box-sizing: border-box !important;
        background: transparent !important;
        border: none !important;
        outline: none !important;
        color: var(--ds-text, #ffffff) !important;
        font-size: 13px !important;
        padding: 4px 2px !important;
      }
      .bjwt-inline-create-actions {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        margin-top: 8px !important;
      }
      .bjwt-inline-create-submit-btn {
        background: #0052cc !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 4px !important;
        padding: 4px 12px !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: background 0.15s ease !important;
      }
      .bjwt-inline-create-submit-btn:hover {
        background: #0065ff !important;
      }
      .bjwt-inline-create-modal-btn {
        background: transparent !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        border-radius: 4px !important;
        padding: 4px 10px !important;
        font-size: 12px !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-inline-create-modal-btn:hover {
        color: var(--ds-text, #ffffff) !important;
        border-color: #579dff !important;
      }
      .bjwt-inline-create-cancel-btn {
        background: transparent !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        border: none !important;
        padding: 4px 8px !important;
        font-size: 12px !important;
        cursor: pointer !important;
        transition: color 0.15s ease !important;
      }
      .bjwt-inline-create-cancel-btn:hover {
        color: var(--ds-text, #ffffff) !important;
      }
      .bjwt-sprint-create-toast {
        position: fixed !important;
        bottom: 24px !important;
        right: 24px !important;
        z-index: 100000 !important;
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
        padding: 12px 18px !important;
        background: #059669 !important;
        color: #ffffff !important;
        font-size: 13px !important;
        font-weight: 500 !important;
        border-radius: 8px !important;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25) !important;
        animation: bjwt-toast-in 0.25s ease-out !important;
      }
      .bjwt-sprint-create-toast.bjwt-toast-fade-out {
        opacity: 0 !important;
        transform: translateY(10px) !important;
        transition: all 0.3s ease-in !important;
      }
      @keyframes bjwt-toast-in {
        from {
          opacity: 0;
          transform: translateY(12px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .bjwt-history-priority-icon.bjwt-svg-wrap {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 16px !important;
        height: 16px !important;
        line-height: 1 !important;
      }
      .bjwt-history-priority-icon.bjwt-svg-wrap svg {
        width: 16px !important;
        height: 16px !important;
        max-width: 16px !important;
        max-height: 16px !important;
      }
      .bjwt-card-row-bottom {
        width: 100% !important;
        max-width: 100% !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 12px !important;
        flex: 0 0 auto !important;
        margin-top: 4px !important;
        box-sizing: border-box !important;
      }
      .bjwt-card-col {
        display: flex !important;
        align-items: center !important;
        box-sizing: border-box !important;
        min-width: 0 !important;
        flex-shrink: 0 !important;
      }
      .bjwt-card-col-epic {
        flex: 0 0 160px !important;
        width: 160px !important;
        max-width: 160px !important;
        justify-content: flex-start !important;
      }
      .bjwt-card-col-status {
        flex: 0 0 140px !important;
        width: 140px !important;
        max-width: 140px !important;
        justify-content: flex-start !important;
      }
      .bjwt-card-col-duedate {
        flex: 0 0 130px !important;
        width: 130px !important;
        max-width: 130px !important;
        justify-content: flex-start !important;
      }
      .bjwt-card-col-right,
      .bjwt-card-row-bottom-right,
      .bjwt-history-card-right {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-end !important;
        gap: 8px !important;
        flex: 0 0 auto !important;
        min-width: 196px !important;
        margin-left: auto !important;
        box-sizing: border-box !important;
      }
      .bjwt-card-action-slot {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 28px !important;
        min-width: 28px !important;
        max-width: 28px !important;
        height: 24px !important;
        flex: 0 0 28px !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
      }
      .bjwt-history-priority-placeholder {
        display: inline-block !important;
        width: 16px !important;
        height: 16px !important;
        visibility: hidden !important;
        flex-shrink: 0 !important;
      }
      .bjwt-card-row-bottom-left {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 8px !important;
        flex: 1 1 auto !important;
        min-width: 0 !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
      .bjwt-history-status-badge {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        text-align: left !important;
        width: 88px !important;
        min-width: 88px !important;
        max-width: 88px !important;
        height: 22px !important;
        padding: 0 8px !important;
        border-radius: 4px !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
      }
      .bjwt-history-status-badge .bjwt-badge-text {
        display: inline-block !important;
        width: 100% !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        text-align: left !important;
      }
      #bjwt-history-issue-modal .bjwt-history-status-badge,
      .bjwt-detail-field-value .bjwt-history-status-badge {
        width: auto !important;
        min-width: 64px !important;
        max-width: 100% !important;
        justify-content: center !important;
        text-align: center !important;
      }
      .bjwt-history-parent-badge {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        height: 22px !important;
        padding: 0 8px !important;
        border-radius: 4px !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        border: 1px solid #9333ea !important;
        background: rgba(147, 51, 234, 0.12) !important;
        color: var(--ds-text, #e9d5ff) !important;
        max-width: 100% !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
      }
      .bjwt-history-parent-badge .bjwt-badge-text {
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
      .bjwt-history-duedate-badge {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        height: 22px !important;
        padding: 0 8px !important;
        border-radius: 4px !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        border: 1px solid var(--ds-border, #475569) !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        background: rgba(148, 163, 184, 0.1) !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
        max-width: 100% !important;
      }
      .bjwt-history-points-badge {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 26px !important;
        min-width: 26px !important;
        max-width: 26px !important;
        height: 20px !important;
        padding: 0 !important;
        border-radius: 4px !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        background: rgba(148, 163, 184, 0.2) !important;
        color: var(--ds-text, #cbd5e1) !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
        text-align: center !important;
      }
      .bjwt-history-assignee {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 24px !important;
        height: 24px !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
      }
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"],
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.backlog-content.issue-detail-wrapper"],
      html[data-betterjira-layout="two-column"] #ghx-detail-view,
      [data-bjwt-issue-modal="true"],
      #bjwt-history-issue-modal {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
        min-width: 100% !important;
        min-height: 100% !important;
        transform: none !important;
        margin: 0 !important;
        background: var(--ds-surface-overlay, #ffffff) !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        z-index: 350 !important;
        overflow: auto !important;
        border: none !important;
        box-sizing: border-box !important;
      }
      html[data-betterjira-layout="two-column"] #bjwt-history-issue-modal,
      #bjwt-history-issue-modal {
        overflow: hidden !important;
      }
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] > *,
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.backlog-content.issue-detail-wrapper"] > *,
      [data-bjwt-issue-modal="true"] > * {
        width: 100% !important;
        max-width: 100% !important;
      }
      /* Jira 原生面板頂部 Header 安全邊距 (避免靠右時與捲軸重疊) */
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] #jira-issue-header,
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] [data-testid*="issue-header"],
      [data-bjwt-issue-modal="true"] #jira-issue-header,
      [data-bjwt-issue-modal="true"] [data-testid*="issue-header"] {
        padding-right: 32px !important;
        box-sizing: border-box !important;
      }
      /* Jira 原生與歷史卡片 Modal 最右上角關閉按鈕安全邊距與位置調整 (避免太偏右或被滾動條遮住) */
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] [data-testid*="close-button"],
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] [data-testid*="dismiss"],
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] button[aria-label*="關閉"],
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] button[aria-label*="Close"],
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] button[aria-label*="close"],
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] .js-detail-close,
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] .ghx-Controls,
      html[data-betterjira-layout="two-column"] [data-bjwt-issue-modal="true"] .ghx-detail-close,
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.backlog-content.issue-detail-wrapper"] [data-testid*="close-button"],
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.backlog-content.issue-detail-wrapper"] button[aria-label*="關閉"],
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.backlog-content.issue-detail-wrapper"] button[aria-label*="Close"],
      html[data-betterjira-layout="two-column"] #ghx-detail-view .ghx-Controls,
      html[data-betterjira-layout="two-column"] #ghx-detail-view .js-detail-close,
      [data-bjwt-issue-modal="true"] [data-testid*="close-button"],
      [data-bjwt-issue-modal="true"] [data-testid*="dismiss"],
      [data-bjwt-issue-modal="true"] button[aria-label*="關閉"],
      [data-bjwt-issue-modal="true"] button[aria-label*="Close"],
      [data-bjwt-issue-modal="true"] button[aria-label*="close"],
      [data-bjwt-issue-modal="true"] .js-detail-close,
      [data-bjwt-issue-modal="true"] .ghx-Controls,
      [data-bjwt-issue-modal="true"] .ghx-detail-close,
      .bjwt-history-modal-close-btn {
        margin-right: 32px !important;
        right: 32px !important;
        position: relative;
        z-index: 50 !important;
      }
      [data-bjwt-issue-modal="true"] [data-testid*="close-button"] button,
      [data-bjwt-issue-modal="true"] .ghx-Controls button {
        margin-right: 0 !important;
        right: auto !important;
      }
      html[data-betterjira-layout="two-column"] #bjwt-history-issue-modal,
      #bjwt-history-issue-modal {
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        background: var(--ds-surface-overlay, #1d2125) !important;
        border: none !important;
      }
      .bjwt-history-issue-modal-header {
        flex: 0 0 auto !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 12px !important;
        padding: 10px 28px 10px 20px !important;
        background: var(--ds-surface-raised, #22272b) !important;
        border-bottom: 1px solid var(--ds-border, #38414a) !important;
      }
      .bjwt-history-issue-modal-title {
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
        min-width: 0 !important;
      }
      .bjwt-history-modal-key-badge {
        padding: 3px 8px !important;
        border-radius: 4px !important;
        background: rgba(12, 102, 228, 0.2) !important;
        color: #579dff !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        flex-shrink: 0 !important;
      }
      .bjwt-history-modal-summary-text {
        font-size: 14px !important;
        font-weight: 600 !important;
        color: var(--ds-text, #dee4ea) !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      .bjwt-history-issue-modal-actions {
        display: flex !important;
        align-items: center !important;
        gap: 12px !important;
        flex-shrink: 0 !important;
        margin-right: 20px !important;
      }
      .bjwt-history-modal-open-tab {
        padding: 4px 10px !important;
        border-radius: 4px !important;
        background: rgba(12, 102, 228, 0.2) !important;
        color: #579dff !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        text-decoration: none !important;
        margin-right: 30px !important;
      }
      .bjwt-history-modal-open-tab:hover {
        background: rgba(12, 102, 228, 0.35) !important;
      }
      #bjwt-history-issue-modal:not([data-bjwt-edit-mode="true"]) .bjwt-edit-only {
        display: none !important;
      }
      #bjwt-history-issue-modal[data-bjwt-edit-mode="true"] .bjwt-view-only {
        display: none !important;
      }
      .bjwt-history-modal-edit-btn {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        height: 28px !important;
        padding: 0 12px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        border-radius: 5px !important;
        background: var(--ds-surface, #22272b) !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-history-modal-edit-btn:hover {
        background: #0c66e4 !important;
        border-color: #0c66e4 !important;
        color: #ffffff !important;
      }
      .bjwt-history-modal-save-btn {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        height: 28px !important;
        padding: 0 14px !important;
        border: 1px solid #1f883d !important;
        border-radius: 5px !important;
        background: #1f883d !important;
        color: #ffffff !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-history-modal-save-btn:hover {
        background: #1a7f37 !important;
        border-color: #1a7f37 !important;
        box-shadow: 0 1px 3px rgba(31, 136, 61, 0.4) !important;
      }
      .bjwt-history-modal-save-btn:disabled {
        opacity: 0.6 !important;
        cursor: not-allowed !important;
      }
      .bjwt-history-modal-cancel-btn {
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        height: 28px !important;
        padding: 0 12px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        border-radius: 5px !important;
        background: transparent !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-history-modal-cancel-btn:hover {
        background: var(--ds-surface-hovered, rgba(255, 255, 255, 0.08)) !important;
        color: var(--ds-text, #ffffff) !important;
      }
      .bjwt-edit-actions {
        display: inline-flex !important;
        align-items: center !important;
        gap: 8px !important;
      }
      .bjwt-edit-field-group {
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
        margin-bottom: 16px !important;
      }
      .bjwt-edit-label {
        font-size: 12px !important;
        font-weight: 600 !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
      }
      .bjwt-edit-tip {
        font-size: 11px !important;
        font-weight: 400 !important;
        color: var(--ds-text-subtlest, #8590a2) !important;
      }
      .bjwt-edit-summary-input {
        width: 100% !important;
        padding: 8px 12px !important;
        font-size: 18px !important;
        font-weight: 600 !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        border-radius: 6px !important;
        background: var(--ds-surface, #1d2125) !important;
        color: var(--ds-text, #ffffff) !important;
        box-sizing: border-box !important;
        outline: none !important;
        transition: border-color 0.15s ease !important;
      }
      .bjwt-edit-summary-input:focus {
        border-color: #579dff !important;
        box-shadow: 0 0 0 2px rgba(87, 157, 255, 0.25) !important;
      }
      .bjwt-edit-desc-textarea,
      .bjwt-edit-desc-rich {
        width: 100% !important;
        min-height: 220px !important;
        padding: 10px 12px !important;
        font-size: 14px !important;
        font-family: inherit !important;
        line-height: 1.6 !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        border-radius: 6px !important;
        background: var(--ds-surface, #1d2125) !important;
        color: var(--ds-text, #ffffff) !important;
        box-sizing: border-box !important;
        resize: vertical !important;
        outline: none !important;
        transition: border-color 0.15s ease !important;
      }
      .bjwt-edit-desc-rich {
        max-height: 520px !important;
        overflow-y: auto !important;
      }
      .bjwt-edit-desc-rich:empty::before {
        content: attr(data-placeholder);
        color: var(--ds-text-subtle, #8c9bab);
        pointer-events: none;
      }
      .bjwt-edit-desc-textarea:focus,
      .bjwt-edit-desc-rich:focus {
        border-color: #579dff !important;
        box-shadow: 0 0 0 2px rgba(87, 157, 255, 0.25) !important;
      }
      .bjwt-md-source-toggle {
        margin-left: auto !important;
        background: transparent !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        border-radius: 4px !important;
        padding: 2px 8px !important;
        font-size: 12px !important;
        cursor: pointer !important;
      }
      .bjwt-md-source-toggle.is-active {
        background: rgba(87, 157, 255, 0.18) !important;
        color: #579dff !important;
        border-color: #579dff !important;
      }
      .bjwt-edit-points-input {
        width: 80px !important;
        height: 28px !important;
        padding: 0 8px !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        text-align: center !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        border-radius: 5px !important;
        background: var(--ds-surface, #1d2125) !important;
        color: var(--ds-text, #ffffff) !important;
        box-sizing: border-box !important;
        outline: none !important;
      }
      .bjwt-edit-points-input:focus {
        border-color: #579dff !important;
      }
      .bjwt-edit-status-select {
        height: 28px !important;
        padding: 0 8px !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        border-radius: 5px !important;
        background: var(--ds-surface, #1d2125) !important;
        color: var(--ds-text, #ffffff) !important;
        box-sizing: border-box !important;
        outline: none !important;
        cursor: pointer !important;
      }
      .bjwt-edit-status-select:focus {
        border-color: #579dff !important;
      }
      .bjwt-edit-error-banner {
        padding: 8px 12px !important;
        margin-bottom: 12px !important;
        border-radius: 6px !important;
        background: rgba(239, 68, 68, 0.15) !important;
        border: 1px solid #ef4444 !important;
        color: #fca5a5 !important;
        font-size: 12px !important;
        line-height: 1.4 !important;
      }
      .bjwt-edit-success-banner {
        padding: 8px 12px !important;
        margin-bottom: 12px !important;
        border-radius: 6px !important;
        background: rgba(34, 197, 94, 0.15) !important;
        border: 1px solid #22c55e !important;
        color: #86efac !important;
        font-size: 12px !important;
        line-height: 1.4 !important;
      }
      .bjwt-edit-warning-banner {
        padding: 8px 12px !important;
        margin-bottom: 12px !important;
        border-radius: 6px !important;
        background: rgba(245, 158, 11, 0.18) !important;
        border: 1px solid #f59e0b !important;
        color: #fde68a !important;
        font-size: 12px !important;
        line-height: 1.4 !important;
      }
      .bjwt-edit-native-box {
        margin-top: 24px !important;
        padding: 12px !important;
        border: 1px dashed var(--ds-border, #38414a) !important;
        border-radius: 6px !important;
        background: rgba(255, 255, 255, 0.02) !important;
        text-align: center !important;
      }
      .bjwt-edit-native-tip {
        font-size: 11px !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        margin-bottom: 6px !important;
      }
      .bjwt-edit-native-link {
        font-size: 12px !important;
        font-weight: 600 !important;
        color: #579dff !important;
        text-decoration: none !important;
      }
      .bjwt-edit-native-link:hover {
        text-decoration: underline !important;
      }
      .bjwt-comment-body p {
        margin: 0 0 6px 0 !important;
      }
      .bjwt-comment-body p:last-child {
        margin-bottom: 0 !important;
      }
      .bjwt-history-modal-close-btn {
        width: 32px !important;
        height: 32px !important;
        border-radius: 6px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        background: var(--ds-surface, #1d2125) !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 16px !important;
        cursor: pointer !important;
        margin-right: 12px !important;
      }
      .bjwt-history-modal-close-btn:hover {
        background: rgba(255, 255, 255, 0.1) !important;
      }
      .bjwt-rich-detail-body {
        display: flex !important;
        flex-direction: row !important;
        width: 100% !important;
        height: calc(100% - 50px) !important;
        overflow: hidden !important;
        background: var(--ds-surface, #1d2125) !important;
        color: var(--ds-text, #dee4ea) !important;
      }
      .bjwt-detail-main-col {
        flex: 1 1 68% !important;
        min-width: 0 !important;
        height: 100% !important;
        overflow-y: auto !important;
        padding: 24px 28px !important;
        box-sizing: border-box !important;
      }
      .bjwt-detail-side-col {
        flex: 0 0 320px !important;
        width: 320px !important;
        height: 100% !important;
        overflow-y: auto !important;
        padding: 24px 20px !important;
        background: var(--ds-surface-sunken, rgba(0, 0, 0, 0.2)) !important;
        border-left: 1px solid var(--ds-border, #2c333a) !important;
        box-sizing: border-box !important;
      }
      .bjwt-detail-summary {
        font-size: 20px !important;
        font-weight: 700 !important;
        line-height: 1.35 !important;
        margin: 0 0 20px 0 !important;
        color: var(--ds-text, #ffffff) !important;
        word-break: break-word !important;
      }
      .bjwt-detail-section {
        margin-bottom: 24px !important;
      }
      .bjwt-detail-section-title {
        font-size: 13px !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.5px !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        margin: 0 0 10px 0 !important;
        border-bottom: 1px solid var(--ds-border, rgba(255, 255, 255, 0.1)) !important;
        padding-bottom: 6px !important;
      }
      .bjwt-detail-description-content {
        font-size: 14px !important;
        line-height: 1.6 !important;
        color: var(--ds-text, #dee4ea) !important;
        word-break: break-word !important;
      }
      .bjwt-detail-description-content p {
        margin: 0 0 10px 0 !important;
      }
      .bjwt-detail-description-content pre {
        background: rgba(0, 0, 0, 0.3) !important;
        padding: 10px 14px !important;
        border-radius: 6px !important;
        overflow-x: auto !important;
        font-family: monospace !important;
      }
      .bjwt-detail-description-content a {
        color: #579dff !important;
        text-decoration: underline !important;
      }
      .bjwt-detail-description-content img {
        max-width: 100% !important;
        height: auto !important;
        border-radius: 6px !important;
        margin: 6px 0 !important;
        display: inline-block !important;
      }
      .bjwt-detail-empty-desc {
        font-size: 13px !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
        font-style: italic !important;
        padding: 8px 0 !important;
      }
      .bjwt-detail-loading-spinner {
        display: inline-block !important;
        width: 14px !important;
        height: 14px !important;
        border: 2px solid rgba(255, 255, 255, 0.2) !important;
        border-top-color: #579dff !important;
        border-radius: 50% !important;
        animation: bjwt-spin 0.8s linear infinite !important;
        vertical-align: middle !important;
        margin-right: 6px !important;
      }
      @keyframes bjwt-spin {
        to { transform: rotate(360deg); }
      }
      .bjwt-detail-field-group {
        display: flex !important;
        flex-direction: column !important;
        gap: 16px !important;
      }
      .bjwt-detail-field {
        display: flex !important;
        flex-direction: column !important;
        gap: 5px !important;
      }
      .bjwt-detail-field-label {
        font-size: 11px !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
      }
      .bjwt-detail-field-value {
        font-size: 13px !important;
        color: var(--ds-text, #dee4ea) !important;
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
      }
      .bjwt-user-cell {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
      }
      .bjwt-user-cell img {
        width: 22px !important;
        height: 22px !important;
        border-radius: 50% !important;
      }
      .bjwt-user-avatar-placeholder {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 22px !important;
        height: 22px !important;
        border-radius: 50% !important;
        background: rgba(255, 255, 255, 0.1) !important;
        font-size: 12px !important;
      }
      .bjwt-detail-label-tag {
        display: inline-block !important;
        padding: 2px 7px !important;
        border-radius: 4px !important;
        background: var(--ds-surface-sunken, rgba(255, 255, 255, 0.08)) !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        font-size: 11px !important;
        color: var(--ds-text, #dee4ea) !important;
        margin: 2px 4px 2px 0 !important;
      }
      .bjwt-detail-labels-container {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 4px !important;
      }
      .bjwt-mention {
        padding: 1px 5px !important;
        border-radius: 3px !important;
        background: rgba(87, 157, 255, 0.18) !important;
        color: #579dff !important;
        font-weight: 600 !important;
      }
      .bjwt-table-wrap {
        max-width: 100% !important;
        overflow-x: auto !important;
        margin: 12px 0 !important;
      }
      .bjwt-table-wrap table {
        width: 100% !important;
        border-collapse: collapse !important;
      }
      .bjwt-table-wrap th,
      .bjwt-table-wrap td {
        border: 1px solid var(--ds-border, #38414a) !important;
        padding: 6px 10px !important;
        font-size: 13px !important;
      }
      .bjwt-table-wrap th {
        background: var(--ds-surface-raised, rgba(255, 255, 255, 0.06)) !important;
        font-weight: 600 !important;
      }
      .bjwt-comment-list {
        display: flex !important;
        flex-direction: column !important;
        gap: 14px !important;
      }
      .bjwt-comment-item {
        padding: 12px 14px !important;
        border-radius: 8px !important;
        background: var(--ds-surface-raised, rgba(255, 255, 255, 0.04)) !important;
        border: 1px solid var(--ds-border, #2c333a) !important;
      }
      .bjwt-comment-header {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        margin-bottom: 8px !important;
      }
      .bjwt-comment-author {
        font-size: 13px !important;
        font-weight: 600 !important;
        color: var(--ds-text, #dee4ea) !important;
      }
      .bjwt-comment-date {
        font-size: 11px !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
      }
      .bjwt-comment-body {
        font-size: 13px !important;
        line-height: 1.5 !important;
        color: var(--ds-text, #cbd5e1) !important;
      }
      #bjwt-history-issue-modal[data-bjwt-edit-mode="true"] #bjwt-detail-comments-container {
        display: block !important;
      }
      .bjwt-comment-add-box {
        margin-top: 14px !important;
        padding: 12px !important;
        border-radius: 8px !important;
        background: var(--ds-surface-raised, rgba(255, 255, 255, 0.04)) !important;
        border: 1px solid var(--ds-border, #2c333a) !important;
      }
      .bjwt-comment-edit-box {
        margin-top: 8px !important;
      }
      .bjwt-comment-textarea {
        width: 100% !important;
        box-sizing: border-box !important;
        padding: 8px 10px !important;
        border-radius: 6px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        background: var(--ds-surface-sunken, rgba(0, 0, 0, 0.25)) !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 13px !important;
        line-height: 1.5 !important;
        font-family: inherit !important;
        resize: vertical !important;
      }
      .bjwt-comment-textarea:focus {
        outline: none !important;
        border-color: #388bfd !important;
      }
      .bjwt-comment-actions {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        margin-top: 8px !important;
      }
      .bjwt-comment-submit-btn {
        padding: 5px 12px !important;
        border-radius: 5px !important;
        border: 1px solid #0c66e4 !important;
        background: #0c66e4 !important;
        color: #ffffff !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
      }
      .bjwt-comment-submit-btn:hover {
        background: #0055cc !important;
      }
      .bjwt-comment-submit-btn:disabled {
        opacity: 0.6 !important;
        cursor: not-allowed !important;
      }
      .bjwt-comment-cancel-btn {
        padding: 5px 10px !important;
        border-radius: 5px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        background: transparent !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        font-size: 12px !important;
        cursor: pointer !important;
      }
      .bjwt-comment-cancel-btn:hover {
        background: rgba(255, 255, 255, 0.08) !important;
        color: var(--ds-text, #ffffff) !important;
      }
      .bjwt-comment-header-actions {
        margin-left: auto !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
      }
      .bjwt-comment-edit-btn {
        padding: 2px 8px !important;
        border-radius: 4px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        background: transparent !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        font-size: 11px !important;
        cursor: pointer !important;
      }
      .bjwt-comment-edit-btn:hover {
        background: rgba(255, 255, 255, 0.08) !important;
        color: var(--ds-text, #ffffff) !important;
      }
      .bjwt-comment-delete-btn {
        padding: 2px 8px !important;
        border-radius: 4px !important;
        border: 1px solid rgba(248, 81, 73, 0.45) !important;
        background: transparent !important;
        color: #f87171 !important;
        font-size: 11px !important;
        cursor: pointer !important;
      }
      .bjwt-comment-delete-btn:hover {
        background: rgba(248, 81, 73, 0.16) !important;
        color: #fca5a5 !important;
      }
      .bjwt-comment-delete-btn:disabled {
        opacity: 0.5 !important;
        cursor: not-allowed !important;
      }
      .bjwt-comment-empty {
        font-size: 12px !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
        padding: 6px 2px !important;
      }
      .bjwt-md-toolbar {
        display: flex !important;
        align-items: center !important;
        flex-wrap: wrap !important;
        gap: 4px !important;
        margin-bottom: 6px !important;
        padding: 4px 6px !important;
        border-radius: 6px !important;
        background: var(--ds-surface-raised, rgba(255, 255, 255, 0.05)) !important;
        border: 1px solid var(--ds-border, #38414a) !important;
      }
      .bjwt-md-tool-btn,
      .bjwt-md-preview-toggle {
        padding: 2px 8px !important;
        border-radius: 4px !important;
        border: 1px solid transparent !important;
        background: transparent !important;
        color: var(--ds-text-subtle, #b6c2cf) !important;
        font-size: 11px !important;
        cursor: pointer !important;
      }
      .bjwt-md-tool-btn:hover,
      .bjwt-md-preview-toggle:hover {
        background: rgba(255, 255, 255, 0.1) !important;
        color: var(--ds-text, #ffffff) !important;
      }
      .bjwt-md-preview-toggle {
        margin-left: auto !important;
        border-color: var(--ds-border, #38414a) !important;
      }
      .bjwt-md-preview-toggle.is-active {
        background: rgba(56, 139, 253, 0.2) !important;
        border-color: #388bfd !important;
        color: #79c0ff !important;
      }
      .bjwt-md-preview-box {
        padding: 10px 12px !important;
        border-radius: 6px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        background: var(--ds-surface-sunken, rgba(0, 0, 0, 0.2)) !important;
        min-height: 72px !important;
      }
      .bjwt-md-image {
        max-width: 100% !important;
        border-radius: 6px !important;
        margin: 4px 0 !important;
      }
      #bjwt-history-issue-modal[data-bjwt-edit-mode="true"] #bjwt-detail-attachments-container {
        display: block !important;
      }
      .bjwt-attachment-upload-btn {
        margin-left: auto !important;
        display: inline-flex !important;
        align-items: center !important;
        padding: 2px 10px !important;
        border-radius: 5px !important;
        border: 1px solid #0c66e4 !important;
        background: rgba(12, 102, 228, 0.15) !important;
        color: #579dff !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
      }
      .bjwt-attachment-upload-btn:hover {
        background: rgba(12, 102, 228, 0.28) !important;
      }
      .bjwt-attachment-list {
        display: grid !important;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)) !important;
        gap: 10px !important;
      }
      .bjwt-attachment-item {
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
        padding: 8px 10px !important;
        border-radius: 8px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        background: var(--ds-surface-raised, rgba(255, 255, 255, 0.04)) !important;
        text-decoration: none !important;
        color: var(--ds-text, #dee4ea) !important;
        transition: background 0.15s ease, border-color 0.15s ease !important;
      }
      .bjwt-attachment-item:hover {
        background: var(--ds-surface-hovered, rgba(255, 255, 255, 0.09)) !important;
        border-color: #388bfd !important;
      }
      .bjwt-attachment-preview {
        width: 38px !important;
        height: 38px !important;
        border-radius: 6px !important;
        overflow: hidden !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: rgba(255, 255, 255, 0.06) !important;
        flex-shrink: 0 !important;
      }
      .bjwt-attachment-thumb {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
      }
      .bjwt-attachment-badge {
        font-size: 10px !important;
        font-weight: 700 !important;
        color: #79c0ff !important;
        letter-spacing: 0.4px !important;
      }
      .bjwt-attachment-info {
        flex: 1 1 auto !important;
        min-width: 0 !important;
      }
      .bjwt-attachment-name {
        font-size: 12px !important;
        font-weight: 600 !important;
        color: var(--ds-text, #dee4ea) !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      .bjwt-attachment-meta {
        font-size: 11px !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
        margin-top: 2px !important;
      }
      .bjwt-attachment-download-label {
        font-size: 11px !important;
        font-weight: 600 !important;
        color: #579dff !important;
        flex-shrink: 0 !important;
      }
      .bjwt-subtask-list {
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
      }
      .bjwt-subtask-item {
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
        padding: 8px 12px !important;
        border-radius: 6px !important;
        background: var(--ds-surface-raised, rgba(255, 255, 255, 0.03)) !important;
        border: 1px solid var(--ds-border, #2c333a) !important;
        font-size: 13px !important;
        cursor: pointer !important;
        transition: background 0.15s ease !important;
      }
      .bjwt-subtask-item:hover {
        background: var(--ds-surface-hovered, rgba(255, 255, 255, 0.08)) !important;
      }
      .bjwt-subtask-key {
        font-weight: 600 !important;
        color: #579dff !important;
        text-decoration: none !important;
      }
      .bjwt-subtask-summary {
        flex: 1 1 auto !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
      .bjwt-history-avatar-unassigned {
        width: 24px !important;
        height: 24px !important;
        border-radius: 50% !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: var(--ds-surface-sunken, rgba(255, 255, 255, 0.08)) !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        border: 1px dashed var(--ds-border, rgba(255, 255, 255, 0.25)) !important;
      }
      /* 雙欄模式隱藏原生篩選列與自製篩選工具列樣式 */
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.page-header"],
      html[data-betterjira-layout="two-column"] [data-testid*="filter-bar"],
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.filter-bar"],
      html[data-betterjira-layout="two-column"] [data-testid="software-board.header.filter-bar"],
      html[data-betterjira-layout="two-column"] [data-testid*="quick-filters"],
      html[data-betterjira-layout="two-column"] [data-testid*="filters.ui.filter-bar"],
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.header"] [data-testid*="filter"],
      html[data-betterjira-layout="two-column"] [data-testid="software-backlog.header"] [role="search"],
      html[data-betterjira-layout="two-column"] .ghx-controls-filters,
      html[data-betterjira-layout="two-column"] #ghx-quick-filters,
      html[data-betterjira-layout="two-column"] [data-bjwt-native-filter-hidden="true"] {
        display: none !important;
      }
      #bjwt-global-filter-toolbar,
      .bjwt-global-toolbar-container {
        display: block !important;
        flex: 0 0 100% !important;
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        box-sizing: border-box !important;
        position: relative !important;
        z-index: 1000 !important;
        overflow: visible !important;
        visibility: visible !important;
        opacity: 1 !important;
      }
      #bjwt-global-filter-toolbar .bjwt-filter-toolbar,
      .bjwt-global-toolbar-container .bjwt-filter-toolbar {
        margin: 0 !important;
        width: 100% !important;
        box-sizing: border-box !important;
        overflow: visible !important;
      }
      .bjwt-filter-toolbar {
        display: flex !important;
        flex-direction: column !important;
        gap: 8px !important;
        margin: 8px 0 8px 0 !important;
        padding: 10px 14px !important;
        background: var(--ds-surface-sunken, rgba(255, 255, 255, 0.04)) !important;
        border: 1px solid var(--ds-border, rgba(255, 255, 255, 0.1)) !important;
        border-radius: 8px !important;
        box-sizing: border-box !important;
        position: relative !important;
        z-index: 1000 !important;
        overflow: visible !important;
      }
      .bjwt-filter-toolbar-main {
        display: flex !important;
        align-items: center !important;
        flex-wrap: wrap !important;
        gap: 10px !important;
      }
      .bjwt-filter-search-box {
        display: inline-flex !important;
        align-items: center !important;
        position: relative !important;
        flex: 1 1 240px !important;
        max-width: 380px !important;
        min-width: 200px !important;
      }
      .bjwt-filter-search-icon {
        position: absolute !important;
        left: 10px !important;
        color: var(--ds-text-subtlest, #8c9bab) !important;
        pointer-events: none !important;
      }
      .bjwt-filter-search-input {
        width: 100% !important;
        height: 32px !important;
        padding: 0 28px 0 30px !important;
        background: var(--ds-surface, rgba(0, 0, 0, 0.25)) !important;
        border: 1px solid var(--ds-border, #455260) !important;
        border-radius: 6px !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 13px !important;
        outline: none !important;
        box-sizing: border-box !important;
      }
      .bjwt-filter-search-input:focus {
        border-color: #579dff !important;
        box-shadow: 0 0 0 2px rgba(87, 157, 255, 0.25) !important;
      }
      .bjwt-filter-clear-kw-btn {
        position: absolute !important;
        right: 6px !important;
        background: transparent !important;
        border: none !important;
        color: var(--ds-text-subtlest, #8c9bab) !important;
        font-size: 12px !important;
        cursor: pointer !important;
        padding: 2px 4px !important;
        border-radius: 4px !important;
      }
      .bjwt-filter-chips-group {
        display: inline-flex !important;
        align-items: center !important;
        flex-wrap: wrap !important;
        gap: 8px !important;
      }
      .bjwt-filter-chip {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        height: 30px !important;
        padding: 0 10px !important;
        background: var(--ds-surface-raised, rgba(255, 255, 255, 0.06)) !important;
        border: 1px solid var(--ds-border, rgba(255, 255, 255, 0.12)) !important;
        border-radius: 6px !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        cursor: pointer !important;
        user-select: none !important;
      }
      .bjwt-filter-chip:hover {
        background: var(--ds-surface-raised-hovered, rgba(255, 255, 255, 0.12)) !important;
      }
      .bjwt-filter-chip.is-active,
      .bjwt-filter-chip.is-open {
        background: rgba(87, 157, 255, 0.2) !important;
        border-color: #579dff !important;
        color: #579dff !important;
        font-weight: 600 !important;
      }
      .bjwt-chip-badge {
        display: inline-block !important;
        padding: 1px 5px !important;
        background: rgba(87, 157, 255, 0.3) !important;
        border-radius: 10px !important;
        font-size: 11px !important;
        font-weight: 700 !important;
      }
      .bjwt-chip-arrow {
        font-size: 10px !important;
        margin-left: 2px !important;
      }
      .bjwt-filter-chip-reset {
        background: rgba(239, 68, 68, 0.12) !important;
        border-color: rgba(239, 68, 68, 0.3) !important;
        color: #f87171 !important;
        font-weight: 600 !important;
      }
      .bjwt-filter-dropdown {
        position: relative !important;
        overflow: visible !important;
      }
      .bjwt-filter-dropdown.is-open {
        z-index: 1500 !important;
      }
      .bjwt-filter-dropdown-menu {
        position: absolute !important;
        top: calc(100% + 4px) !important;
        left: 0 !important;
        min-width: 220px !important;
        max-width: 320px !important;
        max-height: 320px !important;
        background: var(--ds-surface-overlay, #1f262d) !important;
        border: 1px solid var(--ds-border, #455260) !important;
        border-radius: 8px !important;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1) !important;
        z-index: 2000 !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
      }
      .bjwt-filter-dropdown-menu.hidden {
        display: none !important;
      }
      .bjwt-dropdown-header {
        padding: 8px 12px !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
        border-bottom: 1px solid var(--ds-border, rgba(255, 255, 255, 0.08)) !important;
      }
      .bjwt-dropdown-list {
        padding: 4px 0 !important;
        overflow-y: auto !important;
        max-height: 270px !important;
      }
      .bjwt-dropdown-item {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        padding: 6px 12px !important;
        font-size: 13px !important;
        color: var(--ds-text, #dee4ea) !important;
        cursor: pointer !important;
      }
      .bjwt-dropdown-item:hover {
        background: rgba(255, 255, 255, 0.08) !important;
      }
      .bjwt-filter-cb {
        cursor: pointer !important;
        width: 14px !important;
        height: 14px !important;
        accent-color: #579dff !important;
      }
      .bjwt-dropdown-avatar {
        width: 18px !important;
        height: 18px !important;
        border-radius: 50% !important;
        object-fit: cover !important;
      }
      .bjwt-avatar-placeholder {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 18px !important;
        height: 18px !important;
        border-radius: 50% !important;
        background: #3b82f6 !important;
        color: #fff !important;
        font-size: 9px !important;
        font-weight: 700 !important;
      }
      .bjwt-avatar-placeholder.unassigned {
        background: #64748b !important;
      }
      .bjwt-status-dot {
        width: 8px !important;
        height: 8px !important;
        border-radius: 50% !important;
      }
      .bjwt-status-new, .bjwt-status-todo { background: #64748b !important; }
      .bjwt-status-indeterminate, .bjwt-status-inprogress { background: #3b82f6 !important; }
      .bjwt-status-done, .bjwt-status-success { background: #22c55e !important; }
      .bjwt-dropdown-item-name {
        flex: 1 1 auto !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
      .bjwt-dropdown-item-count {
        font-size: 11px !important;
        color: var(--ds-text-subtlest, #8c9bab) !important;
        padding: 1px 6px !important;
        background: rgba(255, 255, 255, 0.06) !important;
        border-radius: 10px !important;
      }
      .bjwt-filter-stats-bar {
        font-size: 12px !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
      }
      .bjwt-filter-stats-bar.is-filtered {
        color: #579dff !important;
      }
      .bjwt-filter-stats-bar strong {
        color: var(--ds-text, #dee4ea) !important;
      }
      .bjwt-card-issuetype-slot {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex-shrink: 0 !important;
        cursor: pointer !important;
        padding: 2px !important;
        border-radius: 4px !important;
      }
      .bjwt-quick-editable {
        cursor: pointer !important;
        transition: transform 0.15s ease, filter 0.15s ease, box-shadow 0.15s ease !important;
      }
      .bjwt-quick-editable:hover {
        filter: brightness(1.15) !important;
        transform: translateY(-1px) scale(1.05) !important;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2) !important;
      }
      .bjwt-quick-edit-popover {
        position: fixed !important;
        z-index: 99999 !important;
        width: 270px !important;
        max-width: 90vw !important;
        max-height: 400px !important;
        background: var(--ds-surface-overlay, #22272b) !important;
        border: 1px solid var(--ds-border, #3b444c) !important;
        border-radius: 8px !important;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), 0 2px 6px rgba(0, 0, 0, 0.2) !important;
        display: flex !important;
        flex-direction: column !important;
        color: var(--ds-text, #dee4ea) !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
      }
      .bjwt-popover-header {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        padding: 8px 12px !important;
        background: var(--ds-surface, #1d2125) !important;
        border-bottom: 1px solid var(--ds-border, #3b444c) !important;
      }
      .bjwt-popover-title {
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        font-size: 12px !important;
        font-weight: 600 !important;
      }
      .bjwt-popover-key {
        font-size: 11px !important;
        color: #579dff !important;
        background: rgba(87, 157, 255, 0.12) !important;
        padding: 1px 5px !important;
        border-radius: 4px !important;
      }
      .bjwt-popover-close-btn {
        background: none !important;
        border: none !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        font-size: 13px !important;
        cursor: pointer !important;
        padding: 2px 6px !important;
      }
      .bjwt-popover-body {
        padding: 10px 12px !important;
        overflow-y: auto !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 8px !important;
        max-height: 320px !important;
      }
      .bjwt-popover-list {
        display: flex !important;
        flex-direction: column !important;
        gap: 4px !important;
        max-height: 220px !important;
        overflow-y: auto !important;
      }
      .bjwt-popover-item {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        width: 100% !important;
        padding: 6px 10px !important;
        background: rgba(255, 255, 255, 0.03) !important;
        border: 1px solid transparent !important;
        border-radius: 5px !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 12px !important;
        cursor: pointer !important;
        text-align: left !important;
      }
      .bjwt-popover-item:hover {
        background: rgba(87, 157, 255, 0.12) !important;
      }
      .bjwt-popover-item.is-selected {
        background: rgba(87, 157, 255, 0.18) !important;
        border-color: #579dff !important;
      }
      .bjwt-popover-item-text {
        flex: 1 1 auto !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
      .bjwt-popover-quick-chips {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 5px !important;
      }
      .bjwt-popover-chip {
        padding: 2px 7px !important;
        font-size: 11px !important;
        background: rgba(255, 255, 255, 0.06) !important;
        border: 1px solid var(--ds-border, #3b444c) !important;
        border-radius: 4px !important;
        color: var(--ds-text, #dee4ea) !important;
        cursor: pointer !important;
      }
      .bjwt-popover-chip:hover {
        background: #0c66e4 !important;
        color: #ffffff !important;
      }
      #bjwt-history-issue-modal[data-bjwt-edit-mode="true"] .bjwt-detail-field--editable {
        display: flex !important;
      }
      #bjwt-history-issue-modal[data-bjwt-edit-mode="true"] [data-bjwt-detail-edit] {
        cursor: pointer !important;
        padding: 4px 8px !important;
        margin: -4px -8px !important;
        border-radius: 6px !important;
        border: 1px dashed rgba(87, 157, 255, 0.35) !important;
        background: rgba(87, 157, 255, 0.05) !important;
        transition: background 0.15s ease, border-color 0.15s ease !important;
      }
      #bjwt-history-issue-modal[data-bjwt-edit-mode="true"] [data-bjwt-detail-edit]:hover {
        background: rgba(87, 157, 255, 0.14) !important;
        border-color: rgba(87, 157, 255, 0.75) !important;
      }
      #bjwt-history-issue-modal[data-bjwt-edit-mode="true"] .bjwt-detail-type-trigger {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 3px !important;
        margin: -3px !important;
      }
      .bjwt-detail-type-trigger {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      .bjwt-detail-placeholder-text {
        font-size: 12px !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
        font-style: italic !important;
      }
      .bjwt-popover-label-chips {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 6px !important;
        margin-bottom: 8px !important;
      }
      .bjwt-popover-label-chip {
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        padding: 2px 6px 2px 8px !important;
        font-size: 12px !important;
        background: rgba(87, 157, 255, 0.16) !important;
        border: 1px solid rgba(87, 157, 255, 0.4) !important;
        border-radius: 4px !important;
        color: var(--ds-text, #dee4ea) !important;
      }
      .bjwt-popover-label-remove {
        background: transparent !important;
        border: none !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        cursor: pointer !important;
        font-size: 14px !important;
        line-height: 1 !important;
        padding: 0 2px !important;
      }
      .bjwt-popover-label-remove:hover {
        color: #f87171 !important;
      }
      .bjwt-popover-label-empty {
        font-size: 12px !important;
        color: var(--ds-text-subtle, #8c9bab) !important;
      }
      .bjwt-popover-label-add-row {
        display: flex !important;
        gap: 6px !important;
        align-items: center !important;
      }
      .bjwt-popover-label-add-row .bjwt-popover-input {
        flex: 1 !important;
        min-width: 0 !important;
      }
      .bjwt-popover-add-label-btn {
        background: rgba(255, 255, 255, 0.08) !important;
        border: 1px solid var(--ds-border, #3b444c) !important;
        color: var(--ds-text, #dee4ea) !important;
        white-space: nowrap !important;
      }
      .bjwt-popover-add-label-btn:hover {
        background: rgba(255, 255, 255, 0.16) !important;
      }
      .bjwt-popover-actions {
        display: flex !important;
        justify-content: flex-end !important;
        gap: 8px !important;
        margin-top: 4px !important;
      }
      .bjwt-popover-btn {
        height: 28px !important;
        padding: 0 12px !important;
        border-radius: 4px !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
      }
      .bjwt-popover-cancel-btn {
        background: none !important;
        border: 1px solid var(--ds-border, #3b444c) !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
      }
      .bjwt-popover-save-btn {
        background: #0c66e4 !important;
        border: 1px solid #0c66e4 !important;
        color: #ffffff !important;
      }
      .bjwt-card-context-menu {
        position: fixed !important;
        z-index: 99999 !important;
        width: 180px !important;
        background: var(--ds-surface-overlay, #22272b) !important;
        border: 1px solid var(--ds-border, #3b444c) !important;
        border-radius: 6px !important;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4), 0 2px 6px rgba(0, 0, 0, 0.2) !important;
        padding: 4px !important;
        user-select: none !important;
        box-sizing: border-box !important;
      }
      .bjwt-context-menu-header {
        padding: 4px 8px 6px 8px !important;
        border-bottom: 1px solid var(--ds-border, #3b444c) !important;
        margin-bottom: 4px !important;
      }
      .bjwt-context-menu-badge {
        font-size: 11px !important;
        font-weight: 700 !important;
        color: #579dff !important;
        background: rgba(87, 157, 255, 0.12) !important;
        padding: 2px 6px !important;
        border-radius: 4px !important;
        display: inline-block !important;
      }
      .bjwt-context-menu-list {
        display: flex !important;
        flex-direction: column !important;
        gap: 2px !important;
      }
      .bjwt-context-menu-item {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        width: 100% !important;
        height: 28px !important;
        padding: 0 8px !important;
        background: none !important;
        border: none !important;
        border-radius: 4px !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        cursor: pointer !important;
        text-align: left !important;
      }
      .bjwt-context-menu-item:hover {
        background: rgba(87, 157, 255, 0.14) !important;
        color: #579dff !important;
      }
      .bjwt-context-menu-item-danger {
        color: #f87171 !important;
      }
      .bjwt-context-menu-item-danger .bjwt-context-icon {
        stroke: #f87171 !important;
      }
      .bjwt-context-menu-item-danger:hover {
        background: rgba(239, 68, 68, 0.16) !important;
        color: #ef4444 !important;
      }
      .bjwt-context-menu-item-danger:hover .bjwt-context-icon {
        stroke: #ef4444 !important;
      }
      .bjwt-context-sub-icon {
        font-size: 11px !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        margin-left: auto !important;
        opacity: 0.8 !important;
      }
      .bjwt-context-menu-item:hover .bjwt-context-sub-icon {
        color: #579dff !important;
        opacity: 1 !important;
      }
      .bjwt-context-icon {
        width: 14px !important;
        height: 14px !important;
        flex-shrink: 0 !important;
      }
      .bjwt-context-divider {
        height: 1px !important;
        background: var(--ds-border, #3b444c) !important;
        margin: 3px 0 !important;
      }
      .bjwt-copy-toast {
        position: fixed !important;
        bottom: 24px !important;
        left: 50% !important;
        transform: translateX(-50%) translateY(20px) !important;
        z-index: 100000 !important;
        background: #1f883d !important;
        color: #ffffff !important;
        padding: 7px 16px !important;
        border-radius: 20px !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35) !important;
        opacity: 0 !important;
        pointer-events: none !important;
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1) !important;
      }
      .bjwt-copy-toast.is-visible {
        opacity: 1 !important;
        transform: translateX(-50%) translateY(0) !important;
      }
      .bjwt-move-sprint-overlay {
        position: fixed !important;
        inset: 0 !important;
        background: rgba(9, 30, 66, 0.54) !important;
        backdrop-filter: blur(2px) !important;
        z-index: 100002 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 16px !important;
      }
      .bjwt-move-sprint-dialog {
        width: min(94vw, 480px) !important;
        background: var(--ds-surface-overlay, #22272b) !important;
        border-radius: 12px !important;
        box-shadow: 0 20px 56px rgba(0, 0, 0, 0.5) !important;
        border: 1px solid var(--ds-border, #38414a) !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        color: var(--ds-text, #dee4ea) !important;
      }
      .bjwt-move-sprint-header {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        padding: 14px 18px !important;
        background: rgba(87, 157, 255, 0.12) !important;
        border-bottom: 1px solid rgba(87, 157, 255, 0.28) !important;
        color: #579dff !important;
      }
      .bjwt-move-sprint-title-group {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
      }
      .bjwt-move-sprint-title-group h3 {
        margin: 0 !important;
        font-size: 15px !important;
        font-weight: 700 !important;
        color: #579dff !important;
      }
      .bjwt-move-sprint-close {
        border: none !important;
        background: transparent !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        font-size: 16px !important;
        cursor: pointer !important;
        width: 28px !important;
        height: 28px !important;
        border-radius: 6px !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-move-sprint-close:hover {
        background: rgba(255, 255, 255, 0.1) !important;
        color: #ffffff !important;
      }
      .bjwt-move-sprint-body {
        padding: 18px !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 14px !important;
      }
      .bjwt-move-sprint-issue-preview {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        padding: 10px 12px !important;
        background: rgba(255, 255, 255, 0.04) !important;
        border-radius: 6px !important;
        border: 1px solid var(--ds-border, #38414a) !important;
      }
      .bjwt-move-sprint-badge {
        background: rgba(87, 157, 255, 0.15) !important;
        color: #579dff !important;
        padding: 2px 6px !important;
        border-radius: 4px !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        white-space: nowrap !important;
      }
      .bjwt-move-sprint-summary {
        font-size: 13px !important;
        color: var(--ds-text, #dee4ea) !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        flex: 1 1 auto !important;
      }
      .bjwt-move-sprint-current {
        font-size: 12px !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
      }
      .bjwt-move-sprint-field {
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
      }
      .bjwt-move-sprint-label {
        font-size: 12px !important;
        font-weight: 600 !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
      }
      .bjwt-move-sprint-select-wrap {
        position: relative !important;
        width: 100% !important;
      }
      .bjwt-move-sprint-select {
        width: 100% !important;
        height: 38px !important;
        padding: 0 12px !important;
        border: 1.5px solid var(--ds-border-bold, #738496) !important;
        border-radius: 6px !important;
        font-size: 13px !important;
        color: var(--ds-text, #dee4ea) !important;
        background: var(--ds-background-input, #1d2125) !important;
        outline: none !important;
        cursor: pointer !important;
        box-sizing: border-box !important;
      }
      .bjwt-move-sprint-select:focus {
        border-color: #579dff !important;
        box-shadow: 0 0 0 3px rgba(87, 157, 255, 0.25) !important;
      }
      .bjwt-move-sprint-select optgroup {
        color: var(--ds-text-subtle, #9fadbc) !important;
        background: #1d2125 !important;
        font-weight: 700 !important;
      }
      .bjwt-move-sprint-select option {
        color: var(--ds-text, #dee4ea) !important;
        background: #1d2125 !important;
        padding: 6px 10px !important;
      }
      .bjwt-move-sprint-status {
        font-size: 12px !important;
        min-height: 18px !important;
      }
      .bjwt-move-sprint-status.loading {
        color: #579dff !important;
        font-weight: 600 !important;
      }
      .bjwt-move-sprint-status.error {
        color: #f87171 !important;
        font-weight: 600 !important;
      }
      .bjwt-move-sprint-status.success {
        color: #34d399 !important;
        font-weight: 600 !important;
      }
      .bjwt-move-sprint-footer {
        display: flex !important;
        align-items: center !important;
        justify-content: flex-end !important;
        gap: 10px !important;
        padding: 12px 18px !important;
        border-top: 1px solid var(--ds-border, #38414a) !important;
        background: rgba(0, 0, 0, 0.15) !important;
      }
      .bjwt-move-sprint-cancel-btn {
        border: 1px solid var(--ds-border, #38414a) !important;
        background: transparent !important;
        color: var(--ds-text-subtle, #9fadbc) !important;
        padding: 6px 14px !important;
        border-radius: 6px !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
      }
      .bjwt-move-sprint-cancel-btn:hover {
        background: rgba(255, 255, 255, 0.08) !important;
        color: #ffffff !important;
      }
      .bjwt-move-sprint-submit-btn {
        border: none !important;
        background: #0052cc !important;
        color: #ffffff !important;
        padding: 6px 18px !important;
        border-radius: 6px !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: background 0.15s ease !important;
      }
      .bjwt-move-sprint-submit-btn:hover:not(:disabled) {
        background: #0065ff !important;
      }
      .bjwt-move-sprint-submit-btn:disabled {
        opacity: 0.5 !important;
        cursor: not-allowed !important;
      }
      .bjwt-delete-issue-header {
        background: rgba(239, 68, 68, 0.12) !important;
        border-bottom: 1px solid rgba(239, 68, 68, 0.3) !important;
        color: #f87171 !important;
      }
      .bjwt-delete-issue-header .bjwt-move-sprint-title-group h3 {
        color: #f87171 !important;
      }
      .bjwt-delete-issue-badge {
        background: rgba(239, 68, 68, 0.16) !important;
        color: #f87171 !important;
      }
      .bjwt-delete-issue-warning {
        padding: 10px 12px !important;
        border-radius: 6px !important;
        background: rgba(239, 68, 68, 0.08) !important;
        border: 1px solid rgba(239, 68, 68, 0.28) !important;
        color: var(--ds-text, #dee4ea) !important;
        font-size: 13px !important;
        line-height: 1.5 !important;
      }
      .bjwt-delete-issue-confirm-btn {
        border: none !important;
        background: #dc2626 !important;
        color: #ffffff !important;
        padding: 6px 18px !important;
        border-radius: 6px !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
        transition: background 0.15s ease !important;
      }
      .bjwt-delete-issue-confirm-btn:hover:not(:disabled) {
        background: #b91c1c !important;
      }
      .bjwt-delete-issue-confirm-btn:disabled {
        opacity: 0.5 !important;
        cursor: not-allowed !important;
      }

      /* Jira 原生建立視窗增強：Workspace 固定與 Epic 選取器 */
      [data-bjwt-workspace-locked="true"] {
        cursor: not-allowed !important;
      }
      [data-bjwt-workspace-locked="true"] [class*="control"],
      [data-bjwt-workspace-locked="true"] [role="combobox"],
      [data-bjwt-workspace-locked="true"] input,
      [data-bjwt-workspace-locked="true"] select,
      [data-bjwt-workspace-locked="true"] button {
        pointer-events: none !important;
        opacity: 0.72 !important;
        cursor: not-allowed !important;
      }
      .bjwt-native-workspace-lock-badge {
        display: inline-flex !important;
        align-items: center !important;
        margin-left: 6px !important;
        padding: 1px 6px !important;
        border-radius: 4px !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        background: var(--ds-background-neutral, #ebecf0) !important;
        color: var(--ds-text-subtle, #42526e) !important;
        vertical-align: middle !important;
      }
      .bjwt-native-epic-field {
        margin: 12px 0 14px 0 !important;
        padding: 10px 12px !important;
        border-radius: 6px !important;
        border: 1px solid var(--ds-border, #dfe1e6) !important;
        background: var(--ds-surface-sunken, #f4f5f7) !important;
        box-sizing: border-box !important;
      }
      .bjwt-native-epic-header {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
        margin-bottom: 6px !important;
      }
      .bjwt-native-epic-label {
        font-size: 12px !important;
        font-weight: 600 !important;
        color: var(--ds-text-subtle, #44546f) !important;
      }
      .bjwt-native-epic-hint {
        font-size: 11px !important;
        color: var(--ds-text-subtlest, #626f86) !important;
      }
      .bjwt-native-epic-controls {
        display: grid !important;
        grid-template-columns: 1fr 1.6fr !important;
        gap: 8px !important;
      }
      .bjwt-native-epic-filter,
      .bjwt-native-epic-select {
        width: 100% !important;
        box-sizing: border-box !important;
        padding: 7px 10px !important;
        border: 1px solid var(--ds-border-input, #8590a2) !important;
        border-radius: 4px !important;
        font-size: 13px !important;
        color: var(--ds-text, #172b4d) !important;
        background: var(--ds-background-input, #ffffff) !important;
        font-family: inherit !important;
      }
      .bjwt-native-epic-filter:focus,
      .bjwt-native-epic-select:focus {
        outline: none !important;
        border-color: var(--ds-border-focused, #388bff) !important;
        box-shadow: 0 0 0 1px var(--ds-border-focused, #388bff) !important;
      }
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] [data-bjwt-backlog-pane="true"],
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] [data-testid="software-backlog.backlog-content.scrollable-container"],
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] [data-bjwt-layout-host="true"],
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] #bjwt-sprint-sidebar,
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] [data-bjwt-sprint-branch="true"],
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] #bjwt-global-filter-toolbar,
      html[data-bjwt-bg-active="true"] .bjwt-filter-toolbar,
      html[data-bjwt-bg-active="true"] .bjwt-history-sprint-container,
      html[data-bjwt-bg-active="true"] .bjwt-active-sprint-custom-view,
      html[data-bjwt-bg-active="true"] #bjwt-history-issue-modal,
      html[data-bjwt-bg-active="true"] [data-bjwt-issue-modal="true"],
      html[data-bjwt-bg-active="true"] .bjwt-history-picker-dialog,
      html[data-bjwt-bg-active="true"] .bjwt-move-sprint-dialog,
      html[data-bjwt-bg-active="true"] .bjwt-quick-edit-popover,
      html[data-bjwt-bg-active="true"] .bjwt-card-context-menu {
        --ds-surface: var(--bjwt-bg-surface);
        --ds-surface-raised: var(--bjwt-bg-raised);
        --ds-surface-raised-hovered: var(--bjwt-bg-hovered);
        --ds-surface-sunken: var(--bjwt-bg-sunken);
        --ds-surface-overlay: var(--bjwt-bg-overlay);
        --ds-surface-overlay-hovered: var(--bjwt-bg-hovered);
        --ds-surface-hovered: var(--bjwt-bg-hovered);
        --ds-background-input: var(--bjwt-bg-input);
        --ds-background-neutral: var(--bjwt-bg-neutral);
        --ds-background-neutral-subtle-hovered: var(--bjwt-bg-hovered);
        --ds-background-selected: var(--bjwt-bg-selected);
        --ds-border: var(--bjwt-bg-border);
        --ds-border-bold: var(--bjwt-bg-border-bold);
        --ds-text: var(--bjwt-bg-text);
        --ds-text-subtle: var(--bjwt-bg-text-subtle);
        --ds-text-subtlest: var(--bjwt-bg-text-subtlest);
      }
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] [data-bjwt-backlog-pane="true"],
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] [data-testid="software-backlog.backlog-content.scrollable-container"],
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] [data-bjwt-layout-host="true"] {
        background: var(--bjwt-bg-sunken) !important;
        color: var(--bjwt-bg-text) !important;
      }
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] #bjwt-sprint-sidebar {
        background: var(--bjwt-bg-surface) !important;
        border-color: var(--bjwt-bg-border) !important;
        color: var(--bjwt-bg-text) !important;
      }
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] #bjwt-sprint-sidebar .bjwt-sidebar-header {
        background: var(--bjwt-bg-sunken) !important;
        border-bottom-color: var(--bjwt-bg-border) !important;
      }
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] #bjwt-sprint-sidebar .bjwt-sprint-tab:hover {
        background: var(--bjwt-bg-hovered) !important;
      }
      html[data-betterjira-layout="two-column"][data-bjwt-bg-active="true"] #bjwt-sprint-sidebar .bjwt-sprint-tab.active {
        background: var(--bjwt-bg-selected) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-filter-toolbar {
        background: var(--bjwt-bg-raised) !important;
        border-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-filter-search-input {
        background: var(--bjwt-bg-input) !important;
        border-color: var(--bjwt-bg-border) !important;
        color: var(--bjwt-bg-text) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-filter-chip {
        background: var(--bjwt-bg-surface) !important;
        border-color: var(--bjwt-bg-border) !important;
        color: var(--bjwt-bg-text) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-filter-dropdown-menu {
        background: var(--bjwt-bg-overlay) !important;
        border-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-history-sprint-container {
        background: var(--bjwt-bg-sunken) !important;
        border-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-history-sprint-banner {
        background: var(--bjwt-bg-raised) !important;
        border-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-history-card {
        background: var(--bjwt-bg-surface) !important;
        border-bottom-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-history-card:hover {
        background: var(--bjwt-bg-hovered) !important;
      }
      html[data-bjwt-bg-active="true"] #bjwt-history-issue-modal,
      html[data-bjwt-bg-active="true"] [data-bjwt-issue-modal="true"],
      html[data-bjwt-bg-active="true"] .bjwt-history-issue-modal-body,
      html[data-bjwt-bg-active="true"] .bjwt-rich-detail-body {
        background: var(--bjwt-bg-surface) !important;
        color: var(--bjwt-bg-text) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-history-issue-modal-header {
        background: var(--bjwt-bg-raised) !important;
        border-bottom-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-detail-side-col {
        background: var(--bjwt-bg-sunken) !important;
        border-left-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-edit-summary-input,
      html[data-bjwt-bg-active="true"] .bjwt-edit-desc-textarea,
      html[data-bjwt-bg-active="true"] .bjwt-edit-desc-rich,
      html[data-bjwt-bg-active="true"] .bjwt-edit-points-input,
      html[data-bjwt-bg-active="true"] .bjwt-edit-status-select,
      html[data-bjwt-bg-active="true"] .bjwt-comment-textarea {
        background: var(--bjwt-bg-input) !important;
        border-color: var(--bjwt-bg-border) !important;
        color: var(--bjwt-bg-text) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-comment-item,
      html[data-bjwt-bg-active="true"] .bjwt-comment-add-box,
      html[data-bjwt-bg-active="true"] .bjwt-attachment-item,
      html[data-bjwt-bg-active="true"] .bjwt-subtask-item,
      html[data-bjwt-bg-active="true"] .bjwt-md-toolbar {
        background: var(--bjwt-bg-raised) !important;
        border-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"] .bjwt-md-preview-box {
        background: var(--bjwt-bg-sunken) !important;
        border-color: var(--bjwt-bg-border) !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-sprint-section-header.live-section {
        background: rgba(22, 163, 74, 0.1) !important;
        color: #14532d !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-sprint-section-header.future-section {
        background: rgba(37, 99, 235, 0.09) !important;
        color: #1e40af !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-sprint-section-header.history-section {
        background: rgba(245, 158, 11, 0.14) !important;
        color: #854d0e !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-sprint-tab.bjwt-sprint-tab-history {
        background: rgba(245, 158, 11, 0.08) !important;
        color: #78350f !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-sprint-tab.bjwt-sprint-tab-history.active {
        background: rgba(245, 158, 11, 0.22) !important;
        color: #78350f !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-history-status-badge.status-done {
        background: rgba(22, 163, 74, 0.14) !important;
        border-color: #16a34a !important;
        color: #15803d !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-history-status-badge.status-inprogress {
        background: rgba(37, 99, 235, 0.12) !important;
        border-color: #2563eb !important;
        color: #1d4ed8 !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-history-status-badge.status-todo {
        background: rgba(100, 116, 139, 0.12) !important;
        border-color: #64748b !important;
        color: var(--bjwt-bg-text-subtle) !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-history-modal-key-badge,
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-history-modal-open-tab,
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-edit-native-link,
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-subtask-key,
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-mention,
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-attachment-download-label,
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-detail-description-content a {
        color: #0c66e4 !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-detail-description-content pre {
        background: rgba(15, 23, 42, 0.06) !important;
        color: var(--bjwt-bg-text) !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-edit-error-banner {
        background: rgba(239, 68, 68, 0.12) !important;
        color: #b91c1c !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-edit-success-banner {
        background: rgba(34, 197, 94, 0.14) !important;
        color: #15803d !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-edit-warning-banner {
        background: rgba(245, 158, 11, 0.16) !important;
        color: #92400e !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-filter-chip.is-active,
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-filter-chip.is-open {
        background: rgba(12, 102, 228, 0.14) !important;
        border-color: #0c66e4 !important;
        color: #0c66e4 !important;
      }
      html[data-bjwt-bg-active="true"][data-bjwt-bg-tone="light"] .bjwt-filter-stats-bar.is-filtered {
        color: #0c66e4 !important;
      }
    `;
    (document.head || document.documentElement).appendChild(styleEl);
  }

  BetterJira.RuntimeStyles = {
    ensureRuntimeCriticalStyles
  };
})();
